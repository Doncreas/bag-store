create extension if not exists pg_trgm;

create index if not exists products_category_status_idx on public.products(category_id,status);
create index if not exists products_price_idx on public.products(base_price_tzs) where status='active';
create index if not exists products_created_status_idx on public.products(created_at desc) where status='active';
create index if not exists products_best_seller_idx on public.products(is_best_seller desc,created_at desc) where status='active';
create index if not exists products_material_trgm_idx on public.products using gin (material gin_trgm_ops);
create index if not exists products_name_trgm_idx on public.products using gin ((name || ' ' || coalesce(name_sw,'')) gin_trgm_ops);
create index if not exists products_search_fts_idx on public.products using gin (
  to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(name_sw,'') || ' ' || coalesce(description,'') || ' ' || coalesce(description_sw,''))
);
create index if not exists product_variants_color_size_idx on public.product_variants(color_name,size);
create index if not exists product_variants_stock_idx on public.product_variants(stock_quantity) where stock_quantity > 0;
create index if not exists product_images_variant_idx on public.product_images(variant_id,sort_order);
create unique index if not exists carts_user_unique_idx on public.carts(user_id) where user_id is not null;
create unique index if not exists carts_guest_unique_idx on public.carts(guest_session_id) where guest_session_id is not null;

create or replace function public.search_products(search_query text, result_limit integer default 8)
returns table (
  id uuid,
  slug text,
  name text,
  name_sw text,
  base_price_tzs integer,
  compare_at_price_tzs integer,
  is_new_arrival boolean,
  is_best_seller boolean,
  score real
)
language sql stable security invoker set search_path = public, extensions as $$
  with query_data as (
    select plainto_tsquery('simple', coalesce(search_query,'')) as tsq,
           lower(trim(coalesce(search_query,''))) as normalized
  )
  select p.id,p.slug,p.name,p.name_sw,p.base_price_tzs,p.compare_at_price_tzs,
         p.is_new_arrival,p.is_best_seller,
         greatest(
           ts_rank(to_tsvector('simple',coalesce(p.name,'') || ' ' || coalesce(p.name_sw,'') || ' ' || coalesce(p.description,'') || ' ' || coalesce(p.description_sw,'')),q.tsq),
           similarity(lower(p.name || ' ' || coalesce(p.name_sw,'')),q.normalized)
         ) as score
  from public.products p cross join query_data q
  where p.status='active' and q.normalized <> ''
    and (
      to_tsvector('simple',coalesce(p.name,'') || ' ' || coalesce(p.name_sw,'') || ' ' || coalesce(p.description,'') || ' ' || coalesce(p.description_sw,'')) @@ q.tsq
      or similarity(lower(p.name || ' ' || coalesce(p.name_sw,'')),q.normalized) > 0.12
    )
  order by score desc,p.created_at desc
  limit greatest(1,least(result_limit,40));
$$;

drop policy if exists "Guest carts" on public.carts;
create policy "Guest carts by session capability" on public.carts for all
using (
  auth.uid() is null and user_id is null and guest_session_id =
    (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-guest-session')
)
with check (
  auth.uid() is null and user_id is null and guest_session_id =
    (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-guest-session')
);

drop policy if exists "Cart item access" on public.cart_items;
create policy "Cart items by owner or guest capability" on public.cart_items for all
using (
  exists (
    select 1 from public.carts c where c.id=cart_id and (
      c.user_id=auth.uid() or (
        auth.uid() is null and c.user_id is null and c.guest_session_id =
          (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-guest-session')
      )
    )
  )
)
with check (
  exists (
    select 1 from public.carts c where c.id=cart_id and (
      c.user_id=auth.uid() or (
        auth.uid() is null and c.user_id is null and c.guest_session_id =
          (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-guest-session')
      )
    )
  )
);

grant execute on function public.search_products(text,integer) to anon,authenticated;
