-- ONE ROOF: tables.
-- Run the files in this folder in order (0001 ... 0005) in the Supabase SQL editor, or with `supabase db push`.

-- Who is an admin. Add yourself after creating your user in Authentication > Users:
--   insert into public.admin_users (user_id) values ('<your user id>');
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Used by the row level security policies and by the app (supabase.rpc('is_admin')).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- catalogue
create table public.products (
  id          text primary key,
  name        text          not null,
  category    text          not null,
  price       numeric(12,2) not null check (price >= 0),
  mrp         numeric(12,2) not null check (mrp >= 0),
  bulk_price  numeric(12,2) not null default 0 check (bulk_price >= 0),
  bulk_qty    int           not null default 0 check (bulk_qty >= 0),
  stock       int           not null default 0 check (stock >= 0),
  tag         text          not null default '',
  image_url   text          not null default '',   -- empty = use the app's built-in photo
  hidden      boolean       not null default false,
  sort        bigint        not null default 0,    -- ascending; new products get a negative value so they list first
  created_at  timestamptz   not null default now()
);

create table public.services (
  id          text primary key,
  kind        text          not null check (kind in ('worker', 'rent', 'visit')),
  name_en     text          not null,
  name_ta     text          not null,
  desc_en     text          not null default '',
  desc_ta     text          not null default '',
  rate        numeric(12,2) not null default 0 check (rate >= 0),
  icon        text          not null default 'box',
  image_url   text          not null default '',
  available   boolean       not null default true,
  sort        bigint        not null default 0,
  created_at  timestamptz   not null default now()
);

-- ---------------------------------------------------------------- shop settings (exactly one row)
create table public.shop_settings (
  id          int primary key default 1 check (id = 1),
  whatsapp    text not null default '',            -- digits only, 10 digits or 91 + 10 digits
  shop_name   text not null default 'ONE ROOF',
  address     text not null default '',
  map_url     text not null default '',
  phone       text not null default '',
  opens       text not null default '08:00',
  closes      text not null default '20:00',
  off_days    text not null default '',            -- weekday number 0-6, empty = open every day
  rates_date  date
);

create table public.daily_rates (
  id          text primary key,
  name_en     text          not null,
  name_ta     text          not null default '',
  unit_en     text          not null default '',
  unit_ta     text          not null default '',
  price       numeric(12,2) not null default 0,
  prev_price  numeric(12,2) not null default 0,
  sort        int           not null default 0
);

-- ---------------------------------------------------------------- orders
create table public.orders (
  id            text primary key,
  owner         uuid          not null default auth.uid() references auth.users (id) on delete set null,
  created_at    timestamptz   not null default now(),
  customer_name text          not null,
  phone         text          not null check (phone ~ '^[0-9]{10}$'),
  address       text          not null,
  pincode       text          not null check (pincode ~ '^[0-9]{6}$'),
  payment       text          not null,
  subtotal      numeric(12,2) not null default 0,
  delivery_fee  numeric(12,2) not null default 0,
  total         numeric(12,2) not null default 0,
  status        text          not null default 'Placed'
                check (status in ('Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'))
);

create table public.order_items (
  id          bigint generated always as identity primary key,
  order_id    text          not null references public.orders (id) on delete cascade,
  product_id  text          not null,                -- no foreign key: deleting a product keeps order history
  name        text          not null,
  category    text          not null default '',
  qty         int           not null check (qty > 0),
  unit_price  numeric(12,2) not null
);

-- ---------------------------------------------------------------- bookings (workers, rentals, site visits)
create table public.bookings (
  id            text primary key,
  owner         uuid          not null default auth.uid() references auth.users (id) on delete set null,
  created_at    timestamptz   not null default now(),
  service_id    text          not null,
  kind          text          not null check (kind in ('worker', 'rent', 'visit')),
  service_en    text          not null,
  service_ta    text          not null default '',
  rate          numeric(12,2) not null default 0,
  qty           int           not null default 1 check (qty > 0),
  days          int           not null default 1 check (days > 0),
  slot          text          not null default 'f',
  visit_at      timestamptz   not null,
  customer_name text          not null,
  phone         text          not null check (phone ~ '^[0-9]{10}$'),
  address       text          not null,
  notes         text          not null default '',
  estimate      numeric(12,2) not null default 0,
  status        text          not null default 'Requested'
                check (status in ('Requested', 'Confirmed', 'Done', 'Cancelled'))
);

create index on public.products (sort);
create index on public.services (sort);
create index on public.orders (owner);
create index on public.orders (created_at desc);
create index on public.order_items (order_id);
create index on public.bookings (owner);
create index on public.bookings (created_at desc);
