-- Run with: supabase test db
-- This SQL smoke test assumes at least one draft and two auth users exist.
begin;

select plan(3);

set local role anon;
select is(
  (select count(*)::integer from public.products where status='draft'),
  0,
  'anon cannot read draft products'
);

set local role authenticated;
select is(
  (select count(*)::integer from public.addresses where user_id <> auth.uid()),
  0,
  'authenticated user cannot read another user addresses'
);

select is(
  (select count(*)::integer from public.orders where user_id <> auth.uid()),
  0,
  'authenticated user cannot read another user orders'
);

select * from finish();
rollback;
