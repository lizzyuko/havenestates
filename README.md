# Haven Estates

> Find a place that feels like home.

Haven Estates is a property discovery and management platform for a fictional Nigerian real estate agency. Visitors search, filter and save homes across Lagos and Abuja, request inspections and send enquiries. An admin dashboard manages listings, enquiries and inspection requests.

It is built as a portfolio project and runs entirely in the browser as a static site: no backend, no database, no paid services.

> **Demo content.** Every property, address, testimonial and contact detail is fictional. Haven Estates is not a real company, and no listing is a verified real-world property.

**Live demo:** [havenestates.lizzyuko.workers.dev](https://havenestates.lizzyuko.workers.dev)

---

## Features

### Public website
- **Homepage**: hero with search (location, type, buy or rent, price range), six featured listings, "Why choose us", property categories, call to action and illustrative testimonials.
- **Property catalogue** (`/properties/`): keyword search, combinable filters (location, type, purpose, price range, bedrooms, bathrooms, furnishing, pool, parking, security, gym, garden), sorting (newest, lowest price, highest price), removable filter chips, Clear all, empty state and Load more. Filters live in the URL, so results can be shared, bookmarked and refreshed. Filters collapse into a drawer on mobile.
- **Property details** (`/properties/[slug]/`): gallery with thumbnails and a full-screen lightbox (keyboard arrows and Escape), price, key facts, description, amenities with icons, specifications, save button, inspection request form, enquiry form and similar listings.
- **Saved properties** (`/saved/`): favourites persist across refreshes, with remove and empty states.
- **About** and **Contact** pages. The contact form also handles "List a Property" requests.
- Header with saved-count badge and an accessible mobile menu.

### Admin dashboard (`/admin/`)
- Demo sign-in (see below), with a client-side guard on every admin page.
- **Overview**: totals for listings, for sale, for rent, enquiries, pending inspections and saved-property activity, plus latest enquiries and upcoming inspections.
- **Properties**: searchable table, purpose and status filters, inline status change, featured toggle, archive or restore, and delete with confirmation.
- **Add and edit property**: validated form with slug generation, location, pricing, rooms, furnishing, amenities, image URLs with live previews, featured flag and listing status.
- **Enquiries**: search, status filter, detail view, status (New, Contacted, Resolved), delete with confirmation.
- **Inspection requests**: search, status filter, detail view with link to the property, status (Pending, Confirmed, Completed, Cancelled), delete with confirmation.
- **Settings**: profile, demo account details, Reset demo data and Logout.

Every change in the dashboard is reflected on the public site immediately (and in other open tabs).

## Tech stack

| | |
| --- | --- |
| Framework | Next.js 16 (App Router) with static export |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with a custom design system |
| Icons | Lucide React |
| Fonts | DM Serif Display + DM Sans (self-hosted by `next/font`) |
| Data | Browser `localStorage` and `sessionStorage` |
| Hosting | Cloudflare Workers static assets (free); also works on Cloudflare Pages, Netlify and Vercel |

No other runtime dependencies.

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer (22 LTS recommended).

```bash
npm install
npm run dev        # development server at http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build: static site in ./out
npm run preview    # serve ./out locally (after a build)
npm run lint       # ESLint
```

No environment variables are needed, so there is no `.env` file.

## Demo admin account

| Email | Password |
| --- | --- |
| `admin@havenestates.demo` | `HavenDemo2026!` |

The login screen also has a "Fill in demo credentials" button.

**This is not real authentication.** The check runs in the browser, the credentials are public on purpose, and the session is a flag in `sessionStorage` that ends when the tab closes. It exists to demonstrate an admin experience on a static site.

## How data works

- On a visitor's first visit, 16 seed listings (`src/data/properties.ts`) are copied into `localStorage`. After that, the stored copy is the source of truth and is never overwritten automatically.
- Favourites, enquiries, inspection requests and admin changes are all stored under versioned keys (`haven:v1:*`).
- Data is validated whenever it is read. Corrupted or malformed records are dropped (and listings re-seeded) instead of crashing the page.
- Components subscribe to storage with `useSyncExternalStore`, so the prerendered HTML and the first client render match (no hydration errors), and changes appear in every open tab.
- **Admin → Settings → Reset demo data** restores the original listings and clears submissions.

### Dynamic listings on a static host

The 16 seed listings are prerendered as real HTML pages at build time. Listings added in the admin dashboard exist only in that browser, so no HTML file exists for them. When their address (`/properties/<slug>/`) is opened, the host serves the site's `404.html`, which checks `localStorage` and renders the listing if it exists. This works on any static host with no rewrite rules, including after a page refresh. (Technically, the HTTP status for those pages is 404. That doesn't matter for browser-only demo data.)

## Project structure

```
src/
  app/
    (site)/                 public pages (shared header and footer)
      page.tsx                homepage
      properties/             catalogue and [slug] details
      saved/ about/ contact/
      styleguide/             design-system reference (noindex)
    admin/                  dashboard pages (own layout and guard)
    layout.tsx              fonts and site-wide metadata
    not-found.tsx           404, also renders locally created listings
    sitemap.ts robots.ts    generated at build time
    globals.css             design tokens (Tailwind @theme)
  components/
    ui/                     Button, Field, Select, Badge, Modal, ConfirmDialog, Notice...
    layout/                 Header, Footer
    home/                   hero search, featured listings
    catalogue/              catalogue and filters
    property/               card, gallery, details, favourites
    forms/                  contact, enquiry, inspection
    admin/                  shell, overview, managers, property form
  data/                     seed listings, site config, image URLs
  hooks/                    React hooks over the data layer
  lib/                      storage, stores, db actions, filters, validation, formatting, demo auth
  types/                    TypeScript interfaces for every entity
public/
  _headers                  security and caching headers (Cloudflare and Netlify)
  images/                   fallback image
```

## Deployment (Cloudflare Workers, free)

The live site runs as a Cloudflare Worker that serves the static files in `out/`. `wrangler.jsonc` holds its settings, including `not_found_handling: "404-page"`, so unknown addresses (and listings created in the dashboard) get the site's `404.html`.

1. Push this repository to GitHub.
2. In the [Cloudflare dashboard](https://dash.cloudflare.com) (a free account needs no card), go to **Workers & Pages → Create → Import a repository** and pick this repository.
3. Use these build settings:

   | Setting | Value |
   | --- | --- |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy --assets=./out --name=havenestates --compatibility-date=2026-12-01` (or just `npx wrangler deploy`, which reads `wrangler.jsonc`) |
   | Environment variable | `NODE_VERSION` = `22` (if the default Node is older than 20.9) |

4. Deploy. The site is live at `https://havenestates.<your-subdomain>.workers.dev`, and every push to `main` redeploys it.
5. If the address differs, update `SITE.url` in `src/data/site.ts` and push.

To deploy from your own computer instead: `npm run build`, then `npx wrangler deploy` (it asks you to sign in to Cloudflare the first time).

### Alternatives

- **Cloudflare Pages (free):** Workers & Pages → Create → Pages → Connect to Git. Build command `npm run build`, output directory `out`.
- **Netlify (free):** Add new site → Import from Git. Build command `npm run build`, publish directory `out`. `public/_headers` and the 404 page work as-is.
- **Vercel (Hobby, free for non-commercial use):** Import the repository. Vercel detects Next.js and needs no extra settings.

## Screenshots

**Homepage**

![Homepage hero with property search](docs/screenshots/home.jpg)

![Featured listings](docs/screenshots/featured.jpg)

**Property catalogue** with combined filters (Lagos, For Sale)

![Property catalogue with filters](docs/screenshots/catalogue.jpg)

**Property details** with gallery, specifications and inspection form

![Property details page](docs/screenshots/details.jpg)

**Mobile:** homepage, property page and filter drawer

<p>
  <img src="docs/screenshots/mobile-home.jpg" alt="Mobile homepage" width="260">
  <img src="docs/screenshots/mobile-details.jpg" alt="Mobile property page" width="260">
  <img src="docs/screenshots/mobile-filters.jpg" alt="Mobile filter drawer" width="260">
</p>

**Admin dashboard**

![Admin overview](docs/screenshots/admin-overview.jpg)

![Admin property management](docs/screenshots/admin-properties.jpg)

## Known limitations

- **Demo admin login.** Client-side only and not secure. A production version needs a real identity provider (for example Auth.js, Clerk or Supabase Auth) and server-side authorisation.
- **Data is per browser.** Listings, favourites and submissions live in each visitor's `localStorage`. Admin changes are not shared between devices or visitors, and clearing browser data removes them.
- **No emails are sent.** Forms save locally and appear in the dashboard. A production version would post to an API or a form service.
- **Images are URLs.** Admins add images by URL, with live previews. There is no file upload, because that needs storage a static site doesn't have.
- **Listings created in the dashboard** are rendered by the 404 page (see "Dynamic listings on a static host") and are not in the sitemap.

## Upgrade path

The data layer (`src/lib/db.ts`) is the only module that touches storage. Swapping it for API calls to a real backend (for example Supabase or a headless CMS) would leave the components unchanged.

## Credits

- Property photography from [Unsplash](https://unsplash.com), used under the Unsplash License.
- Icons by [Lucide](https://lucide.dev).

## License

All rights reserved. The code is public for viewing as a portfolio piece; it may not be copied or reused without permission. See LICENSE.
