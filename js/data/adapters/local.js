/**
 * Local adapter: keeps the shop's data in this browser's localStorage.
 *
 * It uses the same storage keys as the first version of the app (or2_p, or_o, ...), so data already saved on a
 * phone keeps working. localStorage can only store whole values, so the adapter holds a private copy of each
 * collection and writes the whole collection back after every change.
 *
 * It also reproduces what the database does for orders: placing an order lowers stock, cancelling gives it back.
 */
import { readStored, writeStored } from '../../core/storage.js';
import { PRODUCT_SEED, SERVICE_SEED } from '../seed.js';
import { StorageFullError } from '../repository.js';

const KEYS = {
  products: 'or2_p',
  services: 'or_sv',
  orders: 'or_o',
  bookings: 'or_bk',
  settings: 'or_set',
};

const clone = (v) => JSON.parse(JSON.stringify(v));

export function createLocalAdapter() {
  const cache = {};

  function commit(...names) {
    for (const n of names) {
      if (!writeStored(KEYS[n], cache[n])) throw new StorageFullError();
    }
  }

  function upsert(list, row, addAtStart) {
    const i = list.findIndex((x) => x.id == row.id);
    if (i >= 0) list[i] = clone(row);
    else if (addAtStart) list.unshift(clone(row));
    else list.push(clone(row));
  }

  return {
    kind: 'local',
    async init() {},

    async loadAll() {
      cache.products = clone(readStored(KEYS.products, PRODUCT_SEED));
      cache.services = clone(readStored(KEYS.services, SERVICE_SEED));
      cache.orders = clone(readStored(KEYS.orders, []));
      cache.bookings = clone(readStored(KEYS.bookings, []));
      cache.settings = clone(readStored(KEYS.settings, { wa: '' }));
      return clone(cache);
    },

    products: {
      async save(row) {
        upsert(cache.products, row, true);
        commit('products');
      },
      async remove(id) {
        cache.products = cache.products.filter((p) => p.id != id);
        commit('products');
      },
    },

    services: {
      async save(row) {
        upsert(cache.services, row, false);
        commit('services');
      },
      async remove(id) {
        cache.services = cache.services.filter((s) => s.id != id);
        commit('services');
      },
    },

    orders: {
      async create(order) {
        cache.orders.unshift(clone(order));
        for (const it of order.items) {
          const p = cache.products.find((x) => x.id == it.id);
          if (p) p.stock = Math.max(0, p.stock - it.q);
        }
        commit('orders', 'products');
      },
      async setStatus(order) {
        const o = cache.orders.find((x) => x.id == order.id);
        if (!o) return;
        const was = o.st;
        o.st = order.st;
        if (order.st === 'Cancelled' && was !== 'Cancelled') {
          for (const it of o.items) {
            const p = cache.products.find((x) => x.id == it.id);
            if (p) p.stock += it.q;
          }
        }
        commit('orders', 'products');
      },
    },

    bookings: {
      async create(booking) {
        cache.bookings.unshift(clone(booking));
        commit('bookings');
      },
      async setStatus(booking) {
        const b = cache.bookings.find((x) => x.id == booking.id);
        if (b) b.st = booking.st;
        commit('bookings');
      },
    },

    settings: {
      async save(settings) {
        cache.settings = clone(settings);
        commit('settings');
      },
    },

    // Sequential ids as before (OR1001, OR1002, ...). Safe because only this browser creates them.
    ids: {
      order: (count) => 'OR' + (1001 + count),
      booking: (count) => 'BK' + (1001 + count),
    },

    // The local backend has no accounts: the admin pages are open on this device, as in the first version.
    auth: {
      required: false,
      async isAdmin() {
        return true;
      },
      async signIn() {},
      async signOut() {},
    },

    subscribe() {
      return () => {};
    },
  };
}
