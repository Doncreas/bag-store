# PROJECT: [YOUR BRAND]: Premium Women's Bag Store
# PHASE 2 OF 9: SHOPPING EXPERIENCE (catalog, search, product page, wishlist, cart)

You are continuing as the senior full-stack engineer and UX designer on this project. Phase 1 (monorepo, Supabase schema, design system, app shell, home page) is complete. Build on it. Do not rebuild or restyle what already exists, and keep every new screen in the "Blush Luxe" brand (ivory, blush, espresso, champagne gold, sage; Cormorant Garamond + DM Sans; rounded 12-20px cards; soft shadows; big photography).

Work autonomously inside this workspace. Create and edit files directly. Write complete, runnable files, no pseudo-code.

---

## 0. START HERE (before writing any code)
1. Read `docs/PHASE-1-REPORT.md`, `docs/DECISIONS.md`, the README, and the existing code structure. Reuse existing components, tokens, helpers, types, and i18n setup.
2. Verify the environment: confirm Supabase env vars are set, migrations are applied, and the seed data (24 products) is loaded. If anything is missing, stop and tell me exactly what to fix.
3. Post a short plan in the order you will work. Then execute.

## 1. SCOPE OF PHASE 2
Build the following for `apps/web`. Everything reads from and writes to Supabase.

### 1.1 Catalog and category pages
- `/shop`: all products. `/shop/[category]`: category listing. `/collections/[slug]`: collection listing
- Responsive grid: 2 columns on mobile, 3 on tablet, 4 on desktop, using the existing ProductCard
- Filters: category, price range (slider with TZS formatting), color (swatches), size, material, in stock only, on sale, new arrivals
- Sort: newest, price low to high, price high to low, best sellers, name
- Filters live in a slide-up drawer on mobile and a sidebar on desktop. Active filters shown as removable chips with a "Clear all" action and a result count
- Filter and sort state stored in the URL query string (shareable and back-button friendly)
- Pagination or "Load more" (use cursor/offset pagination server-side; do not fetch all products)
- Server-rendered for SEO with skeleton loading states, empty state ("No bags match your filters") with a reset button
- Breadcrumbs

### 1.2 Search
- Search overlay opened from the navbar (keyboard shortcut `/` on desktop)
- Instant suggestions (debounced) showing product thumbnails, names, prices, plus matching categories
- Full results page `/search?q=`, reusing catalog filters and sorting
- Implement with Postgres full-text search plus trigram fuzzy matching (add a migration with the needed indexes and a search function/RPC). Must match both English and Swahili names
- Handle empty query, no results (with popular-bag suggestions), and typos gracefully
- Recent searches stored locally

### 1.3 Product detail page `/product/[slug]`
- Image gallery: large 4:5 image, thumbnails, swipe on mobile, hover zoom or pinch zoom, fullscreen lightbox. Images switch when a color variant is selected
- Title, brand, price (with compare-at price and a "-X%" sale badge), rating summary placeholder
- Variant selection: color swatches with names, size options, live stock status ("In stock", "Only 3 left", "Out of stock" with disabled options). Selected variant stored in the URL
- Quantity stepper, "Add to Bag" button (sticky bottom bar on mobile), wishlist heart
- Accordions: Details, Materials and Care, Delivery and Returns (delivery text can read the delivery zones from the database)
- Share button (Web Share API with copy-link fallback), WhatsApp "Ask about this bag" button prefilled with the product name and link
- "Complete the look" / related products (same category or collection), and "Recently viewed" (local storage)
- SEO: dynamic metadata, Open Graph image, JSON-LD Product structured data with price, availability, and images
- 404 for unknown or non-active products

### 1.4 Wishlist
- Heart toggle on ProductCard and product page with optimistic UI and animation
- Guests: stored locally. Logged-in users: stored in the `wishlists` table, and local items merge into the account at login
- `/wishlist` page with grid, remove, and "Move to bag"

### 1.5 Cart
- Slide-in cart drawer (opens on add-to-bag) and a full `/cart` page
- Line items: image, name, variant (color/size), unit price, quantity stepper, remove, line total
- Subtotal in TZS, free-delivery progress bar (threshold configurable via a constant or settings value), coupon code field (UI and validation structure only; final discount logic completes in Phase 3), order note
- Guests: cart persisted locally (Zustand with persistence) and synced to a guest session in the database. Logged-in users: cart stored in `carts` / `cart_items`. Merge guest cart into the user cart at login without duplicates
- Server-side validation on every cart change: variant exists, product active, quantity does not exceed stock, price comes from the database (never trust client prices). Show clear messages when an item's stock or price changed
- Cart count badge in the navbar and bottom tab bar, updating instantly
- Empty cart state with recommendations
- A "Checkout" button that leads to a placeholder `/checkout` page ("Coming in the next phase"). Do not build checkout

### 1.6 Backend and data layer
- API layer through Next.js Route Handlers or Server Actions, all validated with Zod
- Typed data-access functions in a shared package (`packages/db` or `packages/api`) so the mobile app can reuse them later
- Add any new migrations in order (never edit old ones): search indexes, search RPC, cart helper functions, wishlist constraints. Update generated types
- Confirm RLS still holds for new queries (guests cannot read other carts, users cannot read others' wishlists). Extend the RLS test script
- Add database indexes for the filters and sorts used (category, price, status, created_at, is_best_seller)
- Add caching and revalidation for catalog pages (ISR or tagged cache) with sensible durations

### 1.7 i18n
- Every new string in `messages/en.json` and `messages/sw.json`. Show `name_sw` and `description_sw` when the language is Swahili, with English fallback
- Currency always formatted as TZS using the shared formatter

## 2. QUALITY RULES (non-negotiable)
1. TypeScript strict, zero `any`, zero lint errors
2. Mobile-first. Verify at 360px, 768px, 1280px
3. Accessible: keyboard navigation, focus management in drawers and modals, ARIA labels on icon buttons, live regions for cart updates, AA contrast, reduced-motion respected
4. Performance: `next/image` with correct sizes, lazy loading, no layout shift, no client-side fetching of full catalogs. Target Lighthouse mobile 90+ on `/shop` and a product page
5. No hardcoded colors, text, or magic numbers. Use tokens, translation keys, and constants
6. No secrets in code. Never trust client-provided prices or totals
7. Write unit tests (Vitest) for: price and discount calculation, cart merge logic, stock validation, filter-to-query-string parsing, search query sanitizing
8. Do not build checkout, payments, order creation, the admin dashboard, reviews, or the mobile app. If something is ambiguous, pick the sensible default, log it in `docs/DECISIONS.md`, and continue

## 3. HOW TO WORK
1. After each major feature (catalog, search, product page, wishlist, cart), run build, lint, typecheck, and tests, and fix errors before moving on
2. Test against the real seeded data and report any data problems you notice (broken images, missing variants)
3. Keep commits logical and small if git is available
4. Ask me at most 3 questions, only if truly blocking

## 4. ACCEPTANCE CRITERIA (Phase 2 is done only when ALL pass)
- [ ] `pnpm build`, `pnpm lint`, `pnpm typecheck`, and unit tests pass
- [ ] `/shop` filters, sorts, and paginates real products; state survives refresh via URL
- [ ] Search suggestions and results work in English and Swahili, including a typo
- [ ] Product page switches images by color, shows correct stock state, and has valid JSON-LD
- [ ] Wishlist works for guests and logged-in users, and merges on login
- [ ] Cart works for guests and logged-in users, merges on login, and rejects over-stock quantities and tampered prices
- [ ] Cart drawer, cart page, and badges stay in sync
- [ ] RLS tests pass for the new tables and queries
- [ ] All new screens look premium and work at 360px, 768px, and 1280px, in light and dark mode
- [ ] `docs/PHASE-2-REPORT.md` lists what was built, decisions, known limitations, and recommended next steps for Phase 3 (checkout and payments)

## 5. FINAL OUTPUT
When finished, reply with:
1. A summary of everything built
2. New migrations I must apply, with the exact commands
3. Any new environment variables
4. A list of anything incomplete and why
5. Pass/fail for each acceptance criterion
