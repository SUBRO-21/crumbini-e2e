# Ms. Crumbini

Pre-order storefront for the Ms. Crumbini cloud kitchen. The specification is in `SRS.MD`.

**Status:** Part A (the storefront) is built and awaiting approval. Part B (admin, database, payments,
delivery) is not started. Orders are demo orders kept in the visitor's browser: no money moves and no
kitchen is told.

## Run it

Needs Node 24.

```sh
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run test
npm run build && npm start
npm run check:browser   # with the site running; uses your installed Edge or Chrome
```

## Layout

| Path | Contents |
| --- | --- |
| `apps/web` | Next.js storefront |
| `packages/ui` | Stylesheets, brand art, shared components |
| `packages/core` | Types, pricing, validation, date and order rules, with tests |
| `packages/config` | Shared TypeScript settings |

`apps/admin` and `packages/db` arrive with Part B.

## Things you can change

| What | Where |
| --- | --- |
| Contacts, fees, cities, slots (all placeholders) | `apps/web/lib/data/settings.ts` |
| Sample catalogue | `apps/web/lib/data/seed.ts` |
| Photos for the hero, photo strip and social grid | put files in `apps/web/public/photos`, set paths in `apps/web/lib/data/media.ts` |
| Heading font | see `packages/ui/assets/fonts/README.md` |
| Brand SVGs | `packages/ui/assets/brand`, exported by `packages/ui/scripts/export-brand.py` (needs PyMuPDF) |

## Before publishing

- Replace every `PLACEHOLDER` in `settings.ts`. The WhatsApp number is fake.
- Replace the three quotes labelled "Sample review".
- Add the licensed Matcha Mint font.
- Do not publish Part A as a shop: it takes no real orders, sends no receipt (although the confirmation
  message mentions one) and cannot save newsletter sign-ups.
