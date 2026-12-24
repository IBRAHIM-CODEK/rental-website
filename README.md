# Flux car rental website

The customer website for Flux car rental. Customers can:

- browse the cars at every branch, see prices and when a car is free
- sign up (email or Google) and get their driving licence checked
- book a car online, signing the rental agreement
- follow their bookings: payments, receipts, invoices, extra charges
- cancel a booking, raise a complaint, ask a question
- read messages from Flux and see traffic fines

Staff watch and manage all of this in the
[Flux admin panel](https://github.com/IBRAHIM-CODEK/admin-panel): the two
apps share one Supabase database. Website bookings arrive there as
"pending" requests, licence checks arrive as verification requests, and
the admin panel's **Website activity** page lists everything customers do
here. Putting an account on hold or closing it in the admin panel takes
effect on the website straight away.

## The stack

The same as the admin panel: React 19, TypeScript, Vite+ (`vp`), pnpm,
TanStack Router (file routes in `src/routes`), Redux Toolkit, Formik +
Yup, shadcn/ui (Base UI) with Tailwind 4, Supabase, dayjs and sonner.
The theme, colours and logo are the admin panel's (dark theme).

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in the two values
pnpm dev                     # http://localhost:5180
```

`.env.local` needs the **same Supabase project** as the admin panel, and
only its publishable (anon) key. Never put the service-role key in a
`VITE_` variable.

Checks before committing (the pre-commit hook also runs `vp check --fix`):

```bash
pnpm exec tsc -b
pnpm exec vp lint
pnpm run build
```

## How the website talks to the database

The website never reads or writes tables directly. Every page calls one
of the database's `site_*` functions (see `src/services`). Each function
checks who is calling and what they may do, so the rules live in one
place: the admin panel repository's migration
`supabase/migrations/20261226000100_customer_website.sql`.

| Who | Can call |
| --- | --- |
| Anyone | `site_branches`, `site_cars`, `site_car`, `site_quote`, `site_rental_terms` |
| Signed-in customers | everything else (`site_my_profile`, `site_book_car`, ...) |

Errors from those functions are already written for customers. Some also
carry a short code (for example `account_on_hold`) so a page can react;
see `src/lib/siteErrors.ts`.

## Folders

```
src/
  routes/        one file per page (TanStack Router builds routeTree.gen.ts)
  features/      parts of pages, grouped by feature (cars, bookings, ...)
  services/      the calls to the site_* functions
  store/         Redux: who is signed in, the car search
  components/    ui/ (shadcn), shared/ pieces, layout/ (header, footer)
  lib/           small helpers (Sydney time, money, errors)
  types/site.ts  what the site_* functions send back
```

## Git flow

`main` holds released versions, `develop` the next release. Each piece of
work is a `feature/...` branch from `develop`, merged back when it is
done.
