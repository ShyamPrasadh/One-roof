/**
 * Supabase adapter: Postgres tables + Auth + Storage + Realtime.
 *
 * Who can do what is decided by Row Level Security in the database (supabase/migrations/0002_rls.sql), not here:
 *   - everyone can read products, services, rates and shop settings
 *   - every visitor gets a silent anonymous account (so orders and bookings belong to a device) and can create
 *     their own orders / bookings and read them back
 *   - only users listed in admin_users (signed in with email + password) can change the catalogue, see every
 *     order and booking, and update statuses
 * Placing an order and cancelling one go through database functions (place_order, set_order_status) so stock
 * can never go wrong when two customers order at the same moment.
 *
 * Setup steps are in supabase/README.md. Switch it on in js/config.js (backend: 'supabase').
 */
import { PRODUCT_PHOTOS } from '../../assets.js';

const SDK_URL = 'https://esm.sh/@supabase/supabase-js@2';

// ---- row <-> app object mapping --------------------------------------------------------------------------------
const productFromRow = (r) => ({
  id: r.id,
  name: r.name,
  cat: r.category,
  price: +r.price,
  mrp: +r.mrp,
  bulk: +r.bulk_price || 0,
  bq: r.bulk_qty || 0,
  stock: r.stock,
  tag: r.tag || '',
  img: r.image_url || '',
  hide: !!r.hidden,
});

const productToRow = (p, image) => ({
  id: p.id,
  name: p.name,
  category: p.cat,
  price: p.price,
  mrp: p.mrp,
  bulk_price: p.bulk || 0,
  bulk_qty: p.bq || 0,
  stock: p.stock,
  tag: p.tag || '',
  image_url: image,
  hidden: !!p.hide,
});

const serviceFromRow = (r) => ({
  id: r.id,
  kind: r.kind,
  en: r.name_en,
  ta: r.name_ta,
  den: r.desc_en || '',
  dta: r.desc_ta || '',
  rate: +r.rate,
  ic: r.icon,
  img: r.image_url || '',
  on: !!r.available,
});

const serviceToRow = (s, image) => ({
  id: s.id,
  kind: s.kind,
  name_en: s.en,
  name_ta: s.ta,
  desc_en: s.den || '',
  desc_ta: s.dta || '',
  rate: s.rate || 0,
  icon: s.ic,
  image_url: image,
  available: !!s.on,
});

const orderFromRow = (r) => ({
  id: r.id,
  t: Date.parse(r.created_at),
  name: r.customer_name,
  phone: r.phone,
  addr: r.address,
  pin: r.pincode,
  pay: r.payment,
  items: (r.order_items || [])
    .slice()
    .sort((a, b) => a.id - b.id)
    .map((i) => ({ id: i.product_id, name: i.name, cat: i.category, q: i.qty, p: +i.unit_price })),
  sub: +r.subtotal,
  fee: +r.delivery_fee,
  total: +r.total,
  st: r.status,
});

const bookingFromRow = (r) => ({
  id: r.id,
  t: Date.parse(r.created_at),
  sid: r.service_id,
  kind: r.kind,
  en: r.service_en,
  ta: r.service_ta,
  rate: +r.rate,
  q: r.qty,
  d: r.days,
  sl: r.slot,
  date: Date.parse(r.visit_at),
  name: r.customer_name,
  phone: r.phone,
  addr: r.address,
  notes: r.notes || '',
  est: +r.estimate || 0,
  st: r.status,
});

const bookingToRow = (b) => ({
  id: b.id,
  created_at: new Date(b.t).toISOString(),
  service_id: b.sid,
  kind: b.kind,
  service_en: b.en,
  service_ta: b.ta,
  rate: b.rate,
  qty: b.q,
  days: b.d,
  slot: b.sl,
  visit_at: new Date(b.date).toISOString(),
  customer_name: b.name,
  phone: b.phone,
  address: b.addr,
  notes: b.notes || '',
  estimate: b.est || 0,
  status: b.st,
});

const settingsFromRows = (s, rates) => ({
  wa: s?.whatsapp || '',
  nm: s?.shop_name || 'ONE ROOF',
  ad: s?.address || '',
  map: s?.map_url || '',
  ph: s?.phone || '',
  o1: s?.opens || '08:00',
  o2: s?.closes || '20:00',
  off: s?.off_days || '',
  rd: s?.rates_date || '',
  rt: rates.map((r) => ({ id: r.id, en: r.name_en, ta: r.name_ta, ue: r.unit_en, ut: r.unit_ta, p: +r.price, pv: +r.prev_price })),
});

const pad = (n) => String(n).padStart(2, '0');
const readableId = (prefix) => {
  const d = new Date();
  const day = String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate());
  const rnd = Math.random().toString(36).slice(2, 5).toUpperCase().padEnd(3, '0');
  return `${prefix}${day}-${rnd}`;
};

function must({ data, error }) {
  if (error) throw error;
  return data;
}

// ---- the adapter -----------------------------------------------------------------------------------------------
export async function createSupabaseAdapter(cfg) {
  if (!cfg || !cfg.url || !cfg.anonKey) throw new Error('Supabase url / anonKey are missing in js/config.js');
  const { createClient } = await import(SDK_URL);
  const db = createClient(cfg.url, cfg.anonKey);
  const bucket = cfg.photoBucket || 'photos';

  /** Photos picked in the admin sheet arrive as data: URIs. Upload them and keep only the public URL. */
  async function storeImage(value, folder, id, builtIn) {
    if (!value || value === builtIn) return '';
    if (!value.startsWith('data:')) return value;
    const blob = await (await fetch(value)).blob();
    const path = `${folder}/${id}-${Date.now()}.jpg`;
    must(await db.storage.from(bucket).upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: true }));
    return db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  /** Update first; if nothing matched, insert (so edits keep their list position and new rows get one). */
  async function saveRow(table, row, sortValue) {
    const updated = must(await db.from(table).update(row).eq('id', row.id).select('id'));
    if (!updated.length) must(await db.from(table).insert({ ...row, sort: sortValue }));
  }

  return {
    kind: 'supabase',

    async init() {
      const { data } = await db.auth.getSession();
      if (!data.session) {
        const { error } = await db.auth.signInAnonymously();
        if (error) console.warn('Anonymous sign-in failed (enable it in Auth settings); orders will not work.', error.message);
      }
    },

    async loadAll() {
      const [p, s, o, b, st, r] = await Promise.all([
        db.from('products').select('*').order('sort'),
        db.from('services').select('*').order('sort'),
        db.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
        db.from('bookings').select('*').order('created_at', { ascending: false }),
        db.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
        db.from('daily_rates').select('*').order('sort'),
      ]);
      return {
        products: must(p).map(productFromRow),
        services: must(s).map(serviceFromRow),
        orders: must(o).map(orderFromRow),
        bookings: must(b).map(bookingFromRow),
        settings: settingsFromRows(must(st), must(r)),
      };
    },

    products: {
      async save(p) {
        const builtIn = PRODUCT_PHOTOS[+String(p.id).slice(1)];
        const url = await storeImage(p.img, 'products', p.id, builtIn);
        if (url && url !== p.img) p.img = url; // keep the stored URL, not the big data: URI, in memory too
        await saveRow('products', productToRow(p, url), -Date.now());
      },
      async remove(id) {
        must(await db.from('products').delete().eq('id', id));
      },
    },

    services: {
      async save(s) {
        const url = await storeImage(s.img, 'services', s.id, '');
        if (url && url !== s.img) s.img = url;
        await saveRow('services', serviceToRow(s, url), Date.now());
      },
      async remove(id) {
        must(await db.from('services').delete().eq('id', id));
      },
    },

    orders: {
      // The database recomputes prices and totals from its own product table and lowers stock atomically.
      async create(o) {
        must(
          await db.rpc('place_order', {
            p_order: {
              id: o.id,
              name: o.name,
              phone: o.phone,
              addr: o.addr,
              pin: o.pin,
              pay: o.pay,
              items: o.items.map((i) => ({ id: i.id, q: i.q })),
            },
          }),
        );
      },
      async setStatus(o) {
        must(await db.rpc('set_order_status', { p_id: o.id, p_status: o.st }));
      },
    },

    bookings: {
      async create(b) {
        must(await db.from('bookings').insert(bookingToRow(b)));
      },
      async setStatus(b) {
        must(await db.from('bookings').update({ status: b.st }).eq('id', b.id));
      },
    },

    settings: {
      async save(s) {
        must(
          await db.from('shop_settings').upsert({
            id: 1,
            whatsapp: s.wa || '',
            shop_name: s.nm || '',
            address: s.ad || '',
            map_url: s.map || '',
            phone: s.ph || '',
            opens: s.o1 || '08:00',
            closes: s.o2 || '20:00',
            off_days: s.off || '',
            rates_date: s.rd || null,
          }),
        );
        const rates = (s.rt || []).map((r, i) => ({
          id: r.id,
          name_en: r.en,
          name_ta: r.ta,
          unit_en: r.ue,
          unit_ta: r.ut,
          price: r.p,
          prev_price: r.pv,
          sort: i,
        }));
        if (rates.length) must(await db.from('daily_rates').upsert(rates));
        const keep = rates.map((r) => '"' + String(r.id).replace(/"/g, '') + '"').join(',');
        must(await db.from('daily_rates').delete().not('id', 'in', `(${keep})`));
      },
    },

    // Readable and collision-proof across phones, e.g. OR261212-4KZ
    ids: {
      order: () => readableId('OR'),
      booking: () => readableId('BK'),
    },

    auth: {
      required: true,
      async isAdmin() {
        const { data, error } = await db.rpc('is_admin');
        return !error && data === true;
      },
      async signIn(email, password) {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      async signOut() {
        await db.auth.signOut();
        await db.auth.signInAnonymously();
      },
    },

    // Live updates: the admin sees new orders as they arrive, customers see stock change.
    subscribe(onChange) {
      let timer = 0;
      const fire = () => {
        clearTimeout(timer);
        timer = setTimeout(onChange, 400);
      };
      let channel = db.channel('shop-changes');
      for (const table of ['orders', 'bookings', 'products', 'services', 'shop_settings', 'daily_rates']) {
        channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, fire);
      }
      channel.subscribe();
      return () => db.removeChannel(channel);
    },
  };
}
