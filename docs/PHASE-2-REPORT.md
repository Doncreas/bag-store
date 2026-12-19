# Phase 2 Report — Shopping Experience

## Summary

Phase 2 is implemented for `apps/web`: server-rendered catalog/category/collection listings, URL-backed filters and sorting, pagination, Postgres search, product pages, wishlist/cart flows, translations, and the checkout placeholder. Existing app shell and design-system components were reused. The navbar has distinct **Shop** and **New arrivals** links.

The remaining closeout gap is authenticated merge verification. The automated test script is ready, but `apps/web/.env.local` currently contains an invalid `SUPABASE_SERVICE_ROLE_KEY` (not a service-role JWT), so the test stops at its preflight check before making requests or creating a test user.

## Live Supabase verification

Applied migrations include `202612180001`–`202612180005` and `202612190001_phase2_variant_images_and_swahili_names.sql`. Migration `202612190001` was pushed to the linked production project. No further migration is pending for this closeout.

Live catalog verification:

| Data | Count |
| --- | ---: |
| Active products | 24 |
| Active categories | 6 |
| Active collections | 3 |
| Product variants | 72 |
| Product images | 96 |
| Images linked to variants | 96 |
| Variants with at least one linked image | 72 |
| Active products with `name_sw = name` | 0 |

The new migration deterministically assigned existing product images to color variants and translated the 16 previously untranslated product names. Color-linked images were verified in the database for Safia Mini Bucket, Amani City Backpack, and Amara Structured Tote. Browser testing selected Espresso on all three pages; each changed the main gallery image and updated the `color` query parameter.

The remote RLS test and grant verification reported in the earlier Phase 2 closeout pass, including guest-cart isolation and required anonymous cart privileges. Search checks against live data include English exact match (`Safia`), typo match (`Safai` → Safia Mini Bucket), and Swahili text (`iliyoundwa`).

## Verification

- `pnpm build` — pass.
- `pnpm lint` — pass. Existing workspace warnings note missing Pages directories in utility/UI packages; no lint errors.
- `pnpm typecheck` — pass.
- `pnpm test` — pass (9 tests across workspace packages).
- `node --check apps/web/scripts/commerce-merge.e2e.mjs` — pass.
- Product color/image interaction — pass for Safia Mini Bucket, Amani City Backpack, and Amara Structured Tote.
- Authenticated merge E2E — blocked before user creation because `SUPABASE_SERVICE_ROLE_KEY` is invalid. The test validates the key locally and will not print it.
- The mapped variant images are existing generic Unsplash seed photos, not newly sourced color-accurate product photography.

## Acceptance checklist

- [x] Build, lint, typecheck, and unit tests pass.
- [x] Catalog filters, sorting, URL persistence, and pagination were previously verified against seeded products.
- [x] Search was verified in English and Swahili, including a typo.
- [x] Product page switches images by color on three products; product metadata/JSON-LD and stock state were previously verified.
- [x] All 16 missing Swahili product names were migrated; no active product has identical English and Swahili names.
- [ ] Authenticated wishlist/cart merge E2E — blocked by invalid local `SUPABASE_SERVICE_ROLE_KEY`; no test user was created. Set the project service-role JWT in `apps/web/.env.local` and run `pnpm --filter @blush/web test:e2e:commerce`.
- [x] Guest wishlist/cart flows, server-side price/stock validation, and prior remote RLS checks passed.
- [x] Duplicate navbar Shop link is fixed.
- [ ] Full visual QA on every route at 360px, 768px, and 1280px in both themes, and Lighthouse 90+ — not fully measured in this closeout.

## Migrations and environment

Migration already applied to the linked project:

- `supabase/migrations/202612190001_phase2_variant_images_and_swahili_names.sql`

For another linked deployment, apply it and any preceding unapplied migrations with:

```powershell
npx --yes supabase@latest db push --remote
```

No new environment variable name was added. The authenticated merge test requires a valid `SUPABASE_SERVICE_ROLE_KEY` for the same project in `apps/web/.env.local`, in addition to the existing Supabase URL and anon key. Do not expose this key in chat or commit it.

## Known limitations and Phase 3

- Seed imagery remains generic Unsplash photography and should be replaced with accurate product/color photography.
- The authenticated wishlist/cart merge test must be rerun after fixing the local service-role key.
- Finish full responsive/theme visual QA and Lighthouse measurement.
- Phase 3 may implement coupons, checkout, payments, order creation, and post-payment confirmation. None of those features were started here.
