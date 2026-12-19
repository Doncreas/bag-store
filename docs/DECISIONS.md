# Technical Decisions

## Phase 1

- Brand name defaults to **Blush Luxe** because the project brief did not supply a final brand name.
- Next.js 14 App Router is used for both web and the admin scaffold.
- Supabase is server-authoritative for catalog data and Row Level Security.
- English and Swahili are supported through `next-intl` and persisted via a `NEXT_LOCALE` cookie.
- Shared UI and utilities live in workspace packages for later admin/mobile reuse.
- Supabase queries degrade to empty storefront states without configured environment variables so the app can build locally.
- Unsplash is used for placeholder catalogue photography and can be replaced through product image URLs.
- Mobile bottom navigation, sticky desktop navigation, and 4:5 product cards follow a mobile-first luxury retail model.

## Phase 2

- Catalog filter, sort, and pagination state is shareable through URL parameters; each page requests at most 12 products.
- Guest cart sessions use a random browser UUID as a capability token. Anonymous DML is granted only for carts and cart items, with RLS requiring the matching `x-guest-session` header.
- Search checks English and Swahili name/description columns and uses trigram similarity for typos.
- The secondary desktop navigation link is “New arrivals” and opens `/shop?new=1`, rather than duplicating “Shop”.
- Keep the English fallback when a Swahili field is absent. In the verified live seed, 16 of 24 active products have `name_sw` identical to `name`; all 24 have `description_sw`.
- Do not infer or fabricate color-specific photography: the verified seed has 96 product images and none are linked to a variant (`variant_id` is null). Color-specific gallery switching requires variant-linked image records.
- Checkout, payments, order creation, and discount calculation remain outside Phase 2; the coupon UI is a placeholder for Phase 3.
