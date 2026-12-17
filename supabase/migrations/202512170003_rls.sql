alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_collections enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.addresses enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.wishlists enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.coupons enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "Public reads active categories" on public.categories for select using (is_active);
create policy "Public reads active collections" on public.collections for select using (is_active);
create policy "Public reads active products" on public.products for select using (status = 'active');
create policy "Public reads collection links" on public.product_collections for select using (exists (select 1 from public.products p where p.id=product_id and p.status='active'));
create policy "Public reads variants" on public.product_variants for select using (exists (select 1 from public.products p where p.id=product_id and p.status='active'));
create policy "Public reads images" on public.product_images for select using (exists (select 1 from public.products p where p.id=product_id and p.status='active'));
create policy "Public reads delivery zones" on public.delivery_zones for select using (is_active);
create policy "Public reads reviews" on public.reviews for select using (true);

create policy "Elevated manages categories" on public.categories for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages collections" on public.collections for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages products" on public.products for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages variants" on public.product_variants for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages images" on public.product_images for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages delivery zones" on public.delivery_zones for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages wishlists" on public.wishlists for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages carts" on public.carts for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages cart items" on public.cart_items for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated reads payments" on public.payments for select using (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages payments" on public.payments for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "Elevated manages shipments" on public.shipments for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages coupons" on public.coupons for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages reviews" on public.reviews for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated reads notifications" on public.notifications for select using (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated reads audit logs" on public.audit_logs for select using (public.has_role('admin'));

create policy "Users read own profile" on public.profiles for select using (auth.uid()=id);
create policy "Users update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
create policy "Elevated read profiles" on public.profiles for select using (public.has_role('staff') or public.has_role('admin'));

create policy "Users manage addresses" on public.addresses for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage wishlists" on public.wishlists for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage carts" on public.carts for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Guest carts" on public.carts for all using (user_id is null and guest_session_id is not null) with check (user_id is null and guest_session_id is not null);
create policy "Cart item access" on public.cart_items for all using (
  exists (select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or c.user_id is null))
) with check (
  exists (select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or c.user_id is null))
);
create policy "Users read own orders" on public.orders for select using (auth.uid()=user_id);
create policy "Users read own order items" on public.order_items for select using (exists (select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()));
create policy "Elevated manages commerce" on public.orders for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Elevated manages order items" on public.order_items for all using (public.has_role('staff') or public.has_role('admin')) with check (public.has_role('staff') or public.has_role('admin'));
create policy "Users read own notifications" on public.notifications for select using (auth.uid()=user_id);
create policy "Users manage reviews" on public.reviews for insert with check (auth.uid()=user_id);
create policy "Users update own reviews" on public.reviews for update using (auth.uid()=user_id) with check (auth.uid()=user_id);
