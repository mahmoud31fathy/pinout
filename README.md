# Pinout

A small store for electronics parts, with a customer side and a store desk for staff. Built for the NexusCore technical assessment.

![The catalog, opening with a circuit whose components link to each section](docs/catalog.png)

![The store desk, with revenue, orders and stock to reorder](docs/store-desk.png)

## What it does

| Requirement | Where to find it |
| --- | --- |
| Registration and login | `/sign-up`, `/sign-in`, using Supabase Auth |
| Product management | `/admin/parts`: add, edit and delete parts |
| Inventory and stock tracking | `/admin/stock`: every change is recorded with a reason |
| Cart and orders | `/cart`, `/orders`, and `/admin/orders` for staff |
| REST API | `/api/...`, listed below |
| Validation and error handling | One set of rules on the server, with a message beside each field |
| Dashboard | `/admin`: total revenue, orders and products, 14 days of revenue, low stock |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL and Auth on Supabase, Zod, Vitest.

## Architecture

```
Browser
  │  pages (server components)          changes (fetch)
  ▼                                      ▼
src/app/(store), src/app/admin        src/app/api      checks who is asking, validates input
  └──────────────┬───────────────────────┘
                 ▼
            src/server                 business rules: orders, stock, cart, dashboard
                 ▼
            src/lib/db.ts              PostgreSQL
```

Pages and API routes call the same functions in `src/server`, so a rule such as "you can't order more than we have" is written once.

## Database

```
auth.users 1─1 profiles 1─* cart_items *─1 products *─1 categories
                   │                          │
                   1                          1
                   *                          *
                orders 1────* order_items     stock_movements *─0..1 orders
```

`supabase/migrations/0001_schema.sql` holds the tables, constraints and triggers.

## Technical decisions

**Stock is a ledger.** Nothing writes to `products.stock_qty` directly. Every sale, delivery, cancellation and correction is a row in `stock_movements`, and a trigger updates the total. Staff can see why a number changed, and a test checks that the totals and the ledger agree.

**An order is one transaction.** Placing an order locks the cart and product rows, checks stock, saves the order, writes the ledger and empties the cart. If any step fails, none of it is saved. Two people can't buy the last piece, and pressing the button twice places one order. Both cases have tests.

**Orders keep their own copy of names and prices.** Changing a product later doesn't rewrite past orders.

**Money is stored as whole piastres.** Decimals like 0.1 + 0.2 don't add up exactly in JavaScript, and integers do.

**Deleting a part hides it.** Old orders and stock history still point to it.

**The public Supabase key can't read any table.** Row-level security is on, with no policies, and the `anon` and `authenticated` roles have no access. The app reaches the data only through its own API, which checks permissions on every request.

**Search answers while you type.** The box waits for a short pause before asking the API, and ignores answers that arrive late, so an old result never replaces a newer one. It works with the arrow keys, Enter and Escape, and it's still a normal form without JavaScript.

**Stock shows as a strip of component tape.** A full strip is four times the reorder level, so it shows how comfortable the stock is at a glance. The exact number is always written beside it.

## API

Errors always have the same shape: `{ "error": { "code", "message", "fields" } }`.

| Method | Path | Who |
| --- | --- | --- |
| GET | `/api/products?search=&category=&inStock=true` | Anyone |
| GET | `/api/products/:id` | Anyone |
| POST | `/api/products` | Admin |
| PATCH, DELETE | `/api/products/:id` | Admin |
| GET | `/api/cart` | Signed in |
| PUT, DELETE | `/api/cart/items/:productId` | Signed in |
| GET, POST | `/api/orders` | Signed in (`?scope=all` for admins) |
| GET, PATCH | `/api/orders/:id` | The customer, or an admin |
| GET, POST | `/api/inventory/movements` | Admin |
| GET | `/api/dashboard` | Admin |

## Run it

**With Supabase**

1. Create a Supabase project. In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Run `npm install`, then `npm run dev`, and open http://localhost:3000.
4. Create an account, then make it an admin in the SQL editor:

   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

5. Optional: run `supabase/demo-orders.sql` to fill the dashboard with sample orders.

**Without Supabase**, with PostgreSQL running locally on port 54322 (or set `LOCAL_PG`):

```bash
dev/reset-db.sh              # creates the database with sample parts
node dev/local-auth.mjs      # stands in for Supabase Auth
npm run dev
```

Use `NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321`, any value for the key, and `DATABASE_URL=postgres://postgres@localhost:54322/pinout`.

## Tests

`npm test` runs 24 tests against a real PostgreSQL database, covering orders placed at the same time, cancellations, permissions, stock and validation. It needs PostgreSQL on port 54322, as above.

## Limits, and what I would do next

- Payment is cash on delivery. A card provider would add a "paid" step before "confirmed".
- The catalog loads in one page, which suits a few hundred parts. Beyond that it needs pagination.
- Repeated sign-in attempts are limited by Supabase, but the store API has no rate limit of its own.
- Photos are matched to part numbers in `src/lib/photos.ts`. Uploading them from the store desk would use Supabase Storage.

## Photo credits

Part photos come from Wikimedia Commons. Each one shows its author and license under the picture, and the full list is in `src/lib/photos.ts`. The drawings were made for this project.
