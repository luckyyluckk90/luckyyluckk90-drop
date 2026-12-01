# Drop

Clothing e-commerce **foundation** — layout shell, custom 404, demo login, and a
placeholder product model. **Visual identity and catalogue are TBD**; CSS uses
neutral variables so design can change later.

This project is isolated from Fortune, Binexe, and lead-outreach.

## Stack

- Next.js App Router + TypeScript
- Cookie session demo auth (`ADMIN_PASSWORD`) — Supabase later is fine
- Placeholder `Product` type in `src/lib/product.ts`

## Run locally

```bash
npm install
cp .env.example .env.local
# optional: edit ADMIN_PASSWORD in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Path       | Notes                                      |
| ---------- | ------------------------------------------ |
| `/`        | Home — Drop wordmark + one line            |
| `/login`   | Email + password form (demo auth)          |
| `/account` | Protected stub (requires session cookie)   |
| any miss   | Custom branded 404 (`not-found.tsx`)       |

## Environment

| Variable         | Required | Description                                      |
| ---------------- | -------- | ------------------------------------------------ |
| `ADMIN_PASSWORD` | No       | Demo login password (default `changeme`)         |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Out of scope (for now)

Payments, real inventory, final brand system, catalogue/cart UI.
