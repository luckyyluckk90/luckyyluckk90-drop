# Drop

Clothing e-commerce storefront — sticky layout shell, custom 404, demo login,
catalogue, and a simple cart stub. **Visual identity is still TBD**; CSS uses
neutral variables so design can change later.

This project is isolated from Fortune, Binexe, and lead-outreach.

## Stack

- Next.js App Router + TypeScript
- Cookie session demo auth (`ADMIN_PASSWORD`) — Supabase later is fine
- Catalogue data in **`src/data/products.ts`** (single editable module)

## Edit products / categories

All categories and products live in one file:

```text
src/data/products.ts
```

1. Change `CATEGORIES` (today: polar, kazak, t-shirt — tomorrow swap freely).
2. Add rows to `PRODUCTS` with a matching `categoryId`.
3. Pages read only helpers from `src/lib/product.ts` — no hard-coded lists in UI.

## Run locally

```bash
npm install
cp .env.example .env.local
# optional: edit ADMIN_PASSWORD in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Path                    | Notes                                         |
| ----------------------- | --------------------------------------------- |
| `/`                     | Home — Drop + katalog CTA                     |
| `/catalogue`            | Product listing + category filter             |
| `/catalogue/[slug]`     | Product detail + add to cart                  |
| `/cart`                 | Cart stub (no payments)                       |
| `/login`                | Email + password form (demo auth)             |
| `/account`              | Protected stub (requires session cookie)      |
| any miss                | Custom branded 404 (`not-found.tsx`)          |

## Environment

| Variable         | Required | Description                              |
| ---------------- | -------- | ---------------------------------------- |
| `ADMIN_PASSWORD` | No       | Demo login password (default `changeme`) |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Out of scope (for now)

Payments, real inventory photos, final brand system.
