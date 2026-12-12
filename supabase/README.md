# Supabase setup

The app can keep its data either in each phone's browser (`backend: 'local'`, the default) or in a Supabase project
(`backend: 'supabase'`) so every phone and the admin panel see the same shop. These files are everything the database needs.

## Files

| File | What it does |
| --- | --- |
| `migrations/0001_schema.sql` | Tables: products, services, shop_settings, daily_rates, orders, order_items, bookings, admin_users |
| `migrations/0002_rls.sql` | Row Level Security: who can read and write what |
| `migrations/0003_functions.sql` | `place_order()` and `set_order_status()`: stock-safe, prices come from the database |
| `migrations/0004_storage.sql` | Public `photos` bucket; only admins can upload |
| `migrations/0005_seed.sql` | The starter products, services and rates |

## Steps

1. Create a project at supabase.com.
2. **Authentication > Sign In / Providers**: turn on **Allow anonymous sign-ins**. Every visitor silently gets an anonymous
   account so their orders and bookings belong to their device. Email sign-in must also be on (it is by default).
3. **SQL editor**: paste and run `0001` to `0005` in order (or `supabase db push` with the CLI).
4. **Authentication > Users > Add user**: create the shop owner's account (email + password).
5. In the SQL editor, make that user an admin:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```
6. **Project settings > API**: copy the project URL and the `anon` (publishable) key into `js/config.js`:
   ```js
   export const config = {
     backend: 'supabase',
     supabase: { url: 'https://xxxx.supabase.co', anonKey: '...', photoBucket: 'photos' },
   };
   ```
   Never use the `service_role` key in the app.
7. Deploy. Open `/#admin` and sign in with the owner's email and password.

## How the pieces fit

- Visitors can read the catalogue, create their own bookings, and call `place_order()`. They cannot read other people's
  orders, change prices or stock, or see hidden products.
- `place_order()` re-prices every line from the products table, lowers stock inside one transaction and refuses the whole
  order if anything is out of stock. Delivery is free from 1000, same rule as the app.
- `set_order_status()` is admin-only; cancelling an order gives its stock back exactly once.
- Photos uploaded in the admin panel go to the `photos` bucket; the table stores only the public URL.

## What has been tested

- The SQL was run on a real PostgreSQL 16 with stand-ins for Supabase's `auth` and `storage` schemas: 42 checks covering
  visibility, ordering, stock, cancellation, bookings, admin rights and photo uploads all pass.
- The app's Supabase adapter was run in a browser against an in-memory imitation of the Supabase client: 31 checks
  (loading, ordering, booking, admin login, every admin edit, photo upload, failed save, sign-out) all pass.
- It has **not** been run against a live Supabase project, since that needs your project's URL and keys. Expect to spend a
  few minutes on step 2 (anonymous sign-ins) the first time; if orders fail with "Sign in first", that setting is off.

## Notes

- Orders and bookings made on the old browser-only version stay in that browser; they are not copied to Supabase.
- A customer who opens the shop on a new phone starts with an empty "My orders" list, because orders belong to the
  anonymous account created on the phone that placed them. Phone-number (OTP) sign-in is the natural next step if you want
  orders to follow the customer.
- `js/data/adapters/supabase.js` loads the Supabase library from `esm.sh` at runtime. For a production shop you may prefer to
  download that file into `js/vendor/` and change `SDK_URL`, so the app does not depend on a third-party CDN.
