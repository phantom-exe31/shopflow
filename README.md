# ShopFlow

Full e-commerce workflow demo by Phantom.exe: catalogue, search and filters, cart, accounts, checkout, order history, admin product management and order status updates.

## Two modes
- **Demo mode (default):** no setup. Data lives in this browser; sign in as a demo customer or admin.
- **Supabase mode:** real accounts (email/password) and a Postgres database. Enabled when the two env variables below are set.

## Checkout is simulated
No card details are collected or stored and nobody is charged. A real payment provider should only be added once its requirements, security and availability in your country are understood.

## How checkout stays secure (Supabase mode)
The browser never sets prices. Orders are created by the `place_order()` database function, which reads prices and stock from the database, decrements stock in one transaction and records the order. Row Level Security limits customers to their own orders, only admins can edit products and order status, and the `role` column cannot be changed from the browser. Cancelling an order puts its stock back.

## Stack
React, Tailwind CSS v4, Supabase (Postgres, Auth, Row Level Security, an RPC function), Vite. The roadmap suggests Node.js; the server-side logic lives in Supabase functions instead, so there is no separate server to host.

## Run
```bash
npm install
npm run dev
```

## Connect Supabase
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`, then `supabase/seed.sql` (once).
3. Copy `.env.example` to `.env` and add your Project URL and anon key (Project Settings → API). Never use the `service_role` key here.
4. Run the app, create an account (Sign up), then make yourself admin with the `update profiles ...` line at the bottom of `seed.sql`, and sign in again.
5. Deploy: add repository Variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then re-run the workflow.

## Limits
- No product photos yet (emoji icons stand in); image upload via Supabase Storage is a natural next step.
- No emails or real payments. The demo store is not for real sales.
- Admin order list and product list load without pagination.
