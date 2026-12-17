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
