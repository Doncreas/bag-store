-- Table privileges complement RLS policies; grants alone do not bypass RLS.
grant usage on schema public to anon, authenticated;

grant select on
  public.categories,
  public.collections,
  public.products,
  public.product_collections,
  public.product_variants,
  public.product_images,
  public.delivery_zones,
  public.reviews
to anon, authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.categories,
  public.collections,
  public.products,
  public.product_collections,
  public.product_variants,
  public.product_images,
  public.addresses,
  public.delivery_zones,
  public.wishlists,
  public.carts,
  public.cart_items,
  public.orders,
  public.order_items,
  public.payments,
  public.shipments,
  public.coupons,
  public.reviews,
  public.notifications,
  public.audit_logs
to authenticated;
