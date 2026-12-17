# Blush Luxe

A premium women's bag store for Tanzania, built as a pnpm monorepo.

## Setup

1. Install Node.js 20 or newer.
2. From this directory, run `npx pnpm@9.15.4 install`.
3. Create a Supabase project.
4. Copy `.env.example` to `.env.local`.
5. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Add optional server and site values from `.env.example`.
7. Apply migrations: `supabase db push` or run each SQL file in `supabase/migrations/` in filename order.
8. Load seed data with `supabase db reset` or run `supabase/seed.sql` in the SQL editor.
9. Start the web app with `npx pnpm@9.15.4 dev`.
10. Open `http://localhost:3000` and `http://localhost:3000/design-system`.

Admin: `npx pnpm@9.15.4 --filter @blush/admin dev`.
