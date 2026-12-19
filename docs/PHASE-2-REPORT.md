# Phase 2 Report — Shopping Experience

## Summary

The Phase 2 shopping experience is implemented for `apps/web`: server-rendered catalog, category and collection listings; URL-backed filters, sorting and pagination; Postgres search with suggestions; product detail pages; guest/account wishlist and cart flows; shared translations; and a checkout placeholder. The existing app shell and design system were reused.

The navbar now distinguishes **Shop** from **New arrivals**. Browser testing found that anonymous requests were failing because `anon` lacked DML privileges on `carts` and `cart_items`; migration `202612180005_guest_cart_grants.sql` grants only the required operations, with the guest-session RLS policy still limiting row access. The mobile catalog toolbar was adjusted to prevent horizontal overflow.

## Live Supabase verification

The linked production project has migrations `202512170001`–`202512170003` and `202612180001`–`202612180005` applied. No further migration push is needed for this project.

Live data:

| Data | Count |
| --- | ---: |
| Active products | 24 |
| Active categories | 6 |
| Active collections | 3 |
| Product variants | 72 |
| Product images | 96 |
| Images linked to variants | 0 |

The remote RLS script passes, including own-cart read/write and cross-guest isolation assertions. Effective anonymous grants for cart tables were checked in `information_schema.role_table_grants`.

Search checks against the live RPC returned:

- English exact match: `Safia`
- English typo match: `Safai` → Safia Mini Bucket
- Swahili description match: `iliyoundwa`

Sixteen of 24 active products have `name_sw` identical to `name`. All 24 have a Swahili description; English fallback is retained where the product name is not translated.

## Verification

- `pnpm build` — pass.
- `pnpm lint` — pass, with existing workspace ESLint configuration warnings for packages without a Pages directory.
- `pnpm typecheck` — pass.
- `pnpm test` — pass (9 tests across workspace packages).
- `/shop` loaded real catalog data and paginated 12 products per page. URL filters/sort survived refresh; the new-arrivals filter returned 12 products.
- Responsive grid and overflow checks: 2 columns at 360px, 3 at 768px, 4 at 1280px; no horizontal overflow after the toolbar fix. Light and dark theme colors both rendered.
- Search overlay typo and Swahili-description suggestions worked; `/search?q=Safai` returned Safia Mini Bucket.
- Product page rendered real price, stock state, and one Product JSON-LD script.
- Guest wishlist persisted locally and appeared on `/wishlist`; guest cart add opened the drawer and updated the navbar count. Removing the line returned the cart to empty.
- API checks rejected a tampered price and quantity above stock with HTTP 409.
- Guest cart RLS script and production guest add/remove flow passed.

## Acceptance checklist

- [x] Build, lint, typecheck, unit tests.
- [x] Catalog filters, sorting, URL persistence, and pagination against seeded data.
- [x] Search suggestions/results in English and Swahili description text, including a typo.
- [ ] Color-specific product images: **blocked by seed data**. All 96 images have `variant_id = null`, so the gallery cannot show a corresponding image when selecting a color. Add correct product photography and associate images with their variants.
- [x] Product metadata/JSON-LD and stock state.
- [x] Guest wishlist and cart flows; server rejects tampered prices and over-stock quantities.
- [ ] Logged-in wishlist/cart merge: code paths and merge RPC are present, but a real authenticated-user browser session was not available for end-to-end verification.
- [x] Remote RLS isolation checks pass; guest cart write permissions were verified after the new migration.
- [ ] Full visual QA of every route at all three viewport widths and in both themes; the shop grid/overflow and theme toggle were checked, but not every screen/theme combination.
- [x] This report documents known limitations and Phase 3 next steps.

## Migrations and environment

For a fresh linked deployment, apply migrations with:

```powershell
npx --yes supabase@latest db push --remote
```

Migration `202612180005_guest_cart_grants.sql` has already been applied to the current production project. No new environment variables were added; existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` remain required.

## Known limitations and Phase 3

- Replace placeholder Unsplash photography and link each color-specific image to its `product_variants` row.
- Complete Swahili product-name translations for the 16 active products whose `name_sw` currently equals `name`.
- Verify login-time wishlist/cart merge using an authenticated account, including duplicate variant and stock-limit cases.
- Implement coupon calculation, checkout, payment integrations, order creation, and post-payment confirmation in Phase 3.
- Lighthouse scores and full visual QA across every route were not run as part of this verification.
