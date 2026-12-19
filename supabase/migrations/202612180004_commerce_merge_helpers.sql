create or replace function public.merge_guest_cart(guest_session text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  authenticated_user uuid := auth.uid();
  guest_cart uuid;
  user_cart uuid;
  line record;
  available_stock integer;
  current_quantity integer;
begin
  if authenticated_user is null then
    raise exception 'Authentication required to merge a cart';
  end if;

  if guest_session is null or guest_session <>
    (nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-guest-session') then
    raise exception 'Guest cart session does not match request';
  end if;

  select id into guest_cart
  from public.carts
  where guest_session_id = guest_session and user_id is null
  for update;

  if guest_cart is null then
    return;
  end if;

  insert into public.carts (user_id)
  values (authenticated_user)
  on conflict (user_id) where user_id is not null do nothing;

  select id into user_cart
  from public.carts
  where user_id = authenticated_user;

  for line in
    select variant_id, quantity
    from public.cart_items
    where cart_id = guest_cart
  loop
    select v.stock_quantity
    into available_stock
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = line.variant_id and p.status = 'active';

    if available_stock is null or available_stock = 0 then
      continue;
    end if;

    select quantity into current_quantity
    from public.cart_items
    where cart_id = user_cart and variant_id = line.variant_id;

    if current_quantity is null then
      insert into public.cart_items (cart_id, variant_id, quantity)
      values (user_cart, line.variant_id, least(line.quantity, available_stock));
    else
      update public.cart_items
      set quantity = least(current_quantity + line.quantity, available_stock)
      where cart_id = user_cart and variant_id = line.variant_id;
    end if;
  end loop;

  delete from public.carts where id = guest_cart;
end;
$$;

revoke all on function public.merge_guest_cart(text) from public, anon;
grant execute on function public.merge_guest_cart(text) to authenticated;
