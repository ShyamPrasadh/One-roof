-- ONE ROOF: Row Level Security. This is what keeps customers out of each other's data and out of the admin panel.
-- Every visitor is a signed-in (anonymous) user; admins are users listed in admin_users.

alter table public.admin_users   enable row level security;  -- no policies: nobody can read it directly
alter table public.products      enable row level security;
alter table public.services      enable row level security;
alter table public.shop_settings enable row level security;
alter table public.daily_rates   enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.bookings      enable row level security;

-- ---- public catalogue: everyone reads, only admins write; hidden products are admin-only ------------------------
create policy products_read  on public.products for select to anon, authenticated
  using (not hidden or public.is_admin());
create policy products_admin on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy services_read  on public.services for select to anon, authenticated using (true);
create policy services_admin on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy settings_read  on public.shop_settings for select to anon, authenticated using (true);
create policy settings_admin on public.shop_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy rates_read  on public.daily_rates for select to anon, authenticated using (true);
create policy rates_admin on public.daily_rates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---- orders: created only through place_order(); read by their owner or an admin; changed only through set_order_status()
create policy orders_read on public.orders for select to authenticated
  using (owner = auth.uid() or public.is_admin());

create policy order_items_read on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.owner = auth.uid() or public.is_admin())));

-- ---- bookings: a visitor creates and reads their own; an admin reads all and changes status -------------------------
create policy bookings_insert on public.bookings for insert to authenticated
  with check (owner = auth.uid());
create policy bookings_read on public.bookings for select to authenticated
  using (owner = auth.uid() or public.is_admin());
create policy bookings_admin_update on public.bookings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy bookings_admin_delete on public.bookings for delete to authenticated
  using (public.is_admin());
