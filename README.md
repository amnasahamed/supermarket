# Grocto Supermarket App

India-first supermarket ordering app with:
- Customer storefront (catalog-first, image-led ordering)
- Supermarket owner console (products, orders, settings)
- Super admin panel
- WhatsApp checkout flow

## Database Layer (Supabase)
The app now includes a central DB sync layer in [src/lib/db/supabase.ts](src/lib/db/supabase.ts).

### How It Works
- Zustand stores still provide local cache/offline fallback.
- If Supabase env vars are configured, app bootstraps from DB on load.
- Product / supermarket / order mutations auto-upsert to DB.
- If DB is empty, local seed data is pushed once.

## Setup
1. Copy env file:

```bash
cp .env.example .env
```

2. Fill `.env`:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

3. In Supabase SQL editor, run:
- [`db/supabase_schema.sql`](db/supabase_schema.sql)

4. Start app:

```bash
npm run dev
```

## Important Note
Current schema policies are intentionally open (`for all using (true)`) for fast development.
Before production, replace with strict row-level policies and authenticated access.

## Scripts
- `npm run dev` - Start dev server
- `npm run build` - Type-check + build
- `npm run lint` - Lint codebase
