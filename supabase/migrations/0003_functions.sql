-- ONE ROOF: the two operations that must be atomic.

-- place_order(p_order): validates, prices from the database (never trusts the phone), lowers stock, saves the order
-- and its lines in one transaction. If any line is out of stock the whole order is rolled back.
--   p_order = {"id":"OR261212-4KZ","name":"..","phone":"9876543210","addr":"..","pin":"636113","pay":"Cash on delivery",
--              "items":[{"id":"p0","q":2}, ...]}
create or replace function public.place_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id    text := trim(p_order ->> 'id');
  v_item  jsonb;
  v_prod  public.products%rowtype;
  v_qty   int;
  v_price numeric;
  v_sub   numeric := 0;
  v_fee   numeric;
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  if v_id is null or v_id = '' then
    raise exception 'Order id is required';
  end if;
  if coalesce(jsonb_array_length(p_order -> 'items'), 0) = 0 then
    raise exception 'The order has no items';
  end if;
  if coalesce(trim(p_order ->> 'name'), '') = '' or coalesce(trim(p_order ->> 'addr'), '') = '' then
    raise exception 'Name and address are required';
  end if;

  insert into public.orders (id, owner, customer_name, phone, address, pincode, payment, status)
  values (
    v_id,
    auth.uid(),
    trim(p_order ->> 'name'),
    p_order ->> 'phone',
    trim(p_order ->> 'addr'),
    p_order ->> 'pin',
    coalesce(nullif(p_order ->> 'pay', ''), 'Cash on delivery'),
    'Placed'
  );

  for v_item in select * from jsonb_array_elements(p_order -> 'items') loop
    v_qty := (v_item ->> 'q')::int;
    if v_qty is null or v_qty < 1 then
      raise exception 'Invalid quantity';
    end if;

    select * into v_prod from public.products where id = v_item ->> 'id' for update;
    if not found or v_prod.hidden then
      raise exception 'Product % is not available', v_item ->> 'id';
    end if;
    if v_prod.stock < v_qty then
      raise exception 'Only % left of %', v_prod.stock, v_prod.name;
    end if;

    v_price := case when v_prod.bulk_price > 0 and v_qty >= v_prod.bulk_qty then v_prod.bulk_price else v_prod.price end;

    update public.products set stock = stock - v_qty where id = v_prod.id;
    insert into public.order_items (order_id, product_id, name, category, qty, unit_price)
    values (v_id, v_prod.id, v_prod.name, v_prod.category, v_qty, v_price);

    v_sub := v_sub + v_price * v_qty;
  end loop;

  v_fee := case when v_sub >= 1000 then 0 else 60 end;   -- free delivery from 1000, same rule as the app
  update public.orders set subtotal = v_sub, delivery_fee = v_fee, total = v_sub + v_fee where id = v_id;

  return jsonb_build_object('id', v_id, 'subtotal', v_sub, 'delivery_fee', v_fee, 'total', v_sub + v_fee);
end;
$$;

-- set_order_status(p_id, p_status): admin only. Cancelling gives the stock back exactly once.
create or replace function public.set_order_status(p_id text, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old text;
begin
  if not public.is_admin() then
    raise exception 'Admins only';
  end if;
  if p_status not in ('Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled') then
    raise exception 'Unknown status %', p_status;
  end if;

  select status into v_old from public.orders where id = p_id for update;
  if not found then
    raise exception 'Order % not found', p_id;
  end if;
  if v_old = 'Cancelled' and p_status <> 'Cancelled' then
    raise exception 'A cancelled order cannot be reopened';
  end if;

  if p_status = 'Cancelled' and v_old <> 'Cancelled' then
    update public.products p set stock = p.stock + i.qty
    from public.order_items i
    where i.order_id = p_id and p.id = i.product_id;
  end if;

  update public.orders set status = p_status where id = p_id;
end;
$$;

revoke all on function public.place_order(jsonb)         from public, anon;
revoke all on function public.set_order_status(text, text) from public, anon;
grant execute on function public.place_order(jsonb)         to authenticated;
grant execute on function public.set_order_status(text, text) to authenticated;
grant execute on function public.is_admin()                 to anon, authenticated;
