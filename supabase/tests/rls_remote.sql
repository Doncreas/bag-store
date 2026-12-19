begin;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at
) values
  ('00000000-0000-0000-0000-000000000000','00000000-0000-4000-8000-000000000101','authenticated','authenticated','rls-test-one@example.invalid','',now(),now(),now()),
  ('00000000-0000-0000-0000-000000000000','00000000-0000-4000-8000-000000000102','authenticated','authenticated','rls-test-two@example.invalid','',now(),now(),now());

insert into public.addresses (
  user_id,label,recipient_name,phone,region,district,street
) values (
  '00000000-0000-4000-8000-000000000102','test','RLS Test','+255000000000','Dar es Salaam','Ilala','Test Street'
);

insert into public.orders (
  user_id,status,subtotal_tzs,discount_tzs,delivery_fee_tzs,total_tzs,shipping_address
) values (
  '00000000-0000-4000-8000-000000000102','pending',0,0,0,0,'{}'::jsonb
);

insert into public.wishlists (user_id,product_id)
select '00000000-0000-4000-8000-000000000102',id
from public.products
where status='active'
limit 1;
insert into public.carts (user_id) values ('00000000-0000-4000-8000-000000000102');
insert into public.carts (guest_session_id) values ('rls-guest-one'),('rls-guest-two');

set local role anon;
select set_config('request.headers','{"x-guest-session":"rls-guest-one"}',true);
do $$
begin
  if exists (select 1 from public.products where status = 'draft') then
    raise exception 'RLS failed: anon can read draft products';
  end if;
  if exists (select 1 from public.carts where guest_session_id = 'rls-guest-two') then
    raise exception 'RLS failed: guest can read another guest cart';
  end if;
  if not exists (select 1 from public.carts where guest_session_id = 'rls-guest-one') then
    raise exception 'RLS failed: guest cannot read its own cart';
  end if;
  insert into public.cart_items (cart_id,variant_id,quantity)
  select c.id,v.id,1
  from public.carts c
  cross join public.product_variants v
  where c.guest_session_id='rls-guest-one' and v.stock_quantity > 0
  limit 1;
  if not exists (
    select 1 from public.cart_items i
    join public.carts c on c.id=i.cart_id
    where c.guest_session_id='rls-guest-one'
  ) then
    raise exception 'RLS failed: guest cannot insert into its own cart';
  end if;
end;
$$;

reset role;
select set_config('request.headers','{}',true);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000101',true);
set local role authenticated;
do $$
begin
  if exists (select 1 from public.addresses where user_id <> auth.uid()) then
    raise exception 'RLS failed: authenticated user can read another user addresses';
  end if;
  if exists (select 1 from public.orders where user_id <> auth.uid()) then
    raise exception 'RLS failed: authenticated user can read another user orders';
  end if;
  if exists (select 1 from public.wishlists where user_id <> auth.uid()) then
    raise exception 'RLS failed: authenticated user can read another user wishlist';
  end if;
  if exists (select 1 from public.carts where user_id <> auth.uid()) then
    raise exception 'RLS failed: authenticated user can read another user cart';
  end if;
end;
$$;

rollback;
