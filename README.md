# Haven Estates

> Find a place that feels like home.

Haven Estates is a property discovery and management platform for a fictional Nigerian real estate agency, built as a portfolio project. Visitors browse, filter and save listings across Lagos and Abuja and request inspections. An admin dashboard manages listings, enquiries and inspection requests.

It runs entirely in the browser as a static site: no backend, no database, no paid services. Data is seeded into `localStorage` on first visit.

> **Demo content.** Every property, address, testimonial and contact detail is fictional.

## Build status

The project is being built in eight reviewed phases.

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Project setup, architecture, design system | Done |
| 2 | Homepage and reusable UI components | Next |
| 3 | Property catalogue, search and filters | Planned |
| 4 | Property details, favourites, enquiry forms | Planned |
| 5 | Admin dashboard and property management | Planned |
| 6 | Enquiry and inspection management | Planned |
| 7 | Responsive, accessibility and functionality testing | Planned |
| 8 | Documentation and deployment | Planned |

## Tech stack

- Next.js (App Router) with static export (`output: "export"`)
- TypeScript
- Tailwind CSS v4
- Lucide React icons
- Browser `localStorage` and `sessionStorage`

## Getting started

Requires Node.js 20.9 or newer (22 recommended, see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run preview    # serve ./out locally
npm run lint
```

During Phase 1, open `/styleguide/` to review the colours, typography, controls and the live data layer.

## Project structure

```
src/
  app/
    (site)/           public pages with header and footer
      page.tsx          homepage
      properties/       catalogue and /properties/[slug] details
      saved/ about/ contact/
      styleguide/       design system review page (noindex)
    admin/            admin dashboard (own layout)
    layout.tsx        fonts, metadata
    globals.css       design tokens (Tailwind @theme)
  components/
    ui/               Button, Field, Badge, Notice, PropertyImage...
    layout/           Header, Footer
  data/
    properties.ts     16 seed listings
    site.ts           company details, labels, navigation
    images.ts         image URLs and fallback
  hooks/              React hooks over the data layer
  lib/
    storage.ts        safe localStorage/sessionStorage access + change events
    store.ts          typed, cached stores for useSyncExternalStore
    guards.ts         runtime validation of stored data
    db.ts             properties, favourites, enquiries, inspections, reset
    filters.ts        catalogue filtering, sorting, URL query sync
    auth.ts           demo-only admin sign-in
    format.ts         Naira, dates, locations
  types/              TypeScript interfaces for every entity
```

## Data layer

- Seed listings are written to `localStorage` once, on first visit. Later visits never overwrite admin changes.
- Every store is validated on read. Corrupted JSON or malformed records are dropped (and listings re-seeded) instead of crashing the UI.
- Components read data through `useSyncExternalStore`, so server-rendered HTML and the first client render match (no hydration errors), and every open tab stays in sync.
- Keys are versioned (`haven:v1:*`) so the schema can evolve later.

## Demo admin account

A simulated login for demonstration only:

- Email: `admin@havenestates.demo`
- Password: `HavenDemo2026!`

This is **not** real authentication. The check runs in the browser and the credentials are public on purpose. See Known limitations.

## Deployment

The target host is **Cloudflare Pages** (free plan). The build output is plain static files, so Netlify and Vercel work with the same settings. Full step-by-step instructions arrive in Phase 8. In short:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `out` |
| Node version | 22 (`NODE_VERSION=22` on Cloudflare) |

## Known limitations

- **Demo admin login.** Client-side only and not secure. A production version needs a real identity provider and server-side authorisation.
- **Data is per browser.** Listings, favourites and submissions live in each visitor's `localStorage`. Admin changes are not shared between devices.
- **Forms do not send email.** Submissions are saved locally and shown in the admin dashboard.

## Image credits

Property photography from [Unsplash](https://unsplash.com), used under the Unsplash License.
