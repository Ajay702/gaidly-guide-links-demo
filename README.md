# Guide links for Gaidly: an unofficial prototype

A web page for every creator guide link (`/g/<slug>`). The next step depends on the visitor's device, and every branch is logged.

> Unofficial demo built from public information only. It is not affiliated with Gaidly and uses no Gaidly code, branding or private data. Creators and guides are fictional samples; place names and coordinates are public.

## The problem
Creators sell guides by sharing a link, but that link has nowhere to land:
- gaidly.com's sitemap lists 10 URLs and none of them is a guide, trip or creator page: https://www.gaidly.com/sitemap.xml
- `gaidly.com/g/lisbon` returns 404, and the guide cards on the homepage are images with no links: https://www.gaidly.com/
- The only download is the App Store: "Support for other platforms is coming soon." https://www.gaidly.com/download-app
- About 75% of mobile users in Brazil are on Android: https://gs.statcounter.com/os-market-share/mobile/brazil

So most people who tap a creator's link hit a dead end, the creator's referral is lost, and no guide can be found in search.

## What the demo shows
- **Before and after**: the same link tapped today (404) next to the real guide page, running live, as Android, iPhone or desktop.
- **The guide page**: cover, creator byline, a route map with stops grouped by day, day tabs, and a blurred preview of the locked days on paid guides. pt-BR by default, with an English version at `/en/g/<slug>`.
- **Call to action by device**:
  - iPhone: App Store link with a campaign token carrying the creator code (`ct=guide_<CODE>`).
  - Android: waitlist form (email and city). The free part of the guide is emailed right away.
  - Desktop: QR code to continue on a phone, with the creator code.
- **Shareable and searchable**: each guide gets its own HTML with Open Graph tags, a 1200×630 preview image, TouristTrip JSON-LD with an ItemList of stops, hreflang, canonical, plus `/sitemap.xml` and `/robots.txt` generated from the guide list.
- **Demand per creator**: `/stats` (also at the bottom of the main page) shows taps by platform and Android waitlist joins by creator code and city.

## Run it
```
npm install && npm run dev
```
Open http://localhost:5173. Everything runs offline, with no keys or accounts.

`npm run build` writes static HTML for every guide to `dist/g/<slug>/index.html` and `dist/en/g/<slug>/index.html`, with the head tags and readable guide text already in the page, plus `dist/og/*.svg`, `sitemap.xml` and `robots.txt`.

## How it would plug into Gaidly
1. Guides already exist in the app's backend. Expose a read-only endpoint (or a nightly export) with the shape in `src/lib/guides.ts`: days, stops with lat/lng, creator, price and the number of free days.
2. Render `/g/<slug>` on the server from that data. `src/lib/seo.ts` is framework-agnostic string builders for the head, JSON-LD, sitemap and OG image, so it fits any stack.
3. Swap the local event log (`src/lib/api.ts`) for one `events` table and a `POST /waitlist` endpoint that sends the free part by email.
4. Add the App Store provider token to the campaign link, and later a Universal Link so installed apps open the guide directly.

## Code map
- `src/pages/GuidePage.tsx`: the guide page and device detection (`?device=` overrides it for testing)
- `src/components/CtaPanel.tsx`: the three branches
- `src/lib/seo.ts`: head tags, JSON-LD, sitemap, OG image
- `plugins/guide-pages.ts`: emits per-guide HTML at build time and serves the same in dev
- `src/components/DemandStats.tsx`: the stats table

## Honest limits
- Pre-rendered at build time, not rendered per request. For thousands of guides you would render on request with caching.
- The map draws stops from their real coordinates but has no basemap tiles, so it runs offline. In production it would be MapLibre with vector tiles.
- OG images are SVG. WhatsApp and Instagram need PNG or JPEG, so production would rasterise them (for example with resvg or a framework's OG image tool).
- Events and the waitlist live in the browser's localStorage. No email is sent. "Simulate 200 link taps" uses Brazil's ~75/25 Android/iOS split and made-up conversion rates.
- The origin `guide-links-demo.example` is a placeholder. Lighthouse and PageSpeed numbers are not claimed here.

MIT licensed.
