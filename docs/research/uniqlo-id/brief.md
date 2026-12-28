# UNIQLO ID homepage — reverse-engineering brief

## Source-to-local map

| Source | Local | Scope |
| --- | --- | --- |
| `https://www.uniqlo.com/id/id/` (Wanita home) | `/` | Full desktop + mobile homepage, in scope |
| `/id/id/men`, `/kids`, `/baby` | outbound links to live site | Out of scope |
| category / promotional / product links | outbound links to live site | Out of scope |
| wishlist, member, cart destinations | local drawers (account modal links to live member page) | Functional UI only |
| cookie notice / preferences | local first-party implementation | Functional UI only |
| menu, search, all-categories overlays | local drawers / search sheet | Functional UI only |

The source is a client-rendered React storefront. Its CMS payload was read from
`GET /id/api/commerce/v5/id/cms?path=/home/v2` with `x-fr-clientid: uq.id.web-spa`.
The 16 product tiles use `GET /id/api/commerce/v5/id/products?productIds=…&priceGroups=00,…`.
Raw responses are kept in `reference/api/` (`cms-home-v2.json`, `products-women-1..4.json`).

## Observed section map (desktop 1440 × 900)

| # | Section | Height | Notes |
| --- | --- | --- | --- |
| 1 | Hero video (`monthly-news`) | 820 | `calc(100vh - 80px)`, 2:1 month-end sale video, transparent fixed header over it |
| 2 | Category grid | 577.1 | 6 × 3 grid, 176 px columns, 24 px gap, 80 px tiles |
| 3 | Outerwear banner + product tiles ×4 | 820 + 649 | 4-column product grid, 294 px columns, 3:4 media, auto height info |
| 4 | New Style banner, 16 px spacer, Jeans banner + product tiles ×4 | 820 + 16 + 820 + 628.2 | Single-price banner has 8 px bottom margin |
| 5 | Holiday video banner, 16 px, Celana Rileks, 16 px, T-Shirt Mini + product tiles ×4 | 820 + 16 + 820 + 16 + 820 + 649 | Promo banners carry price + strike-through + limited-offer line |
| 6 | Workwear, 16 px, Cardigan + product tiles ×4 | 820 + 16 + 820 + 628.2 | |
| 7 | Lounge, 16 px, Summer Essentials, 16 px | 820 + 16 + 820 + 16 | |
| 8 | Footer | 368.6 | Links, contact paragraphs, cookie settings, copyright, social icons |

Total desktop height: **12,616 px**. Mobile 390 px height: **12,012 px** (hero 585, banners 150vw,
product grid 2 columns with 16 px info inset, footer 912.8).

## Key measurements

- Container: `max-width: 1200px`, 12 px gutters, centred. Header inner 1200 px; logo 75 × 44 hit area.
- Header: fixed 64 px desktop / 56 px mobile + 48 px mobile gender-tab row; transparent over hero.
  Mask: 96 px desktop / 132 px mobile, `linear-gradient(to bottom, rgba(0,0,0,.3), transparent)`.
- Floating ticker: fixed at 88 px desktop (64 + 24) / 124 px mobile, 420 px max width, 14 px/1.4 blue `#005db5`.
- Banners: height `calc(100vh - 80px)` desktop / `150vw` mobile. Text block `left: 8%`, `right: 8%`,
  `bottom: 9%`. Desktop title 32/1.2, description 18/1.3, price UniqloPro 36/1.2; mobile title 22/1.2,
  description 16/1.3. Text shadow `0 1px 2px rgba(0,0,0,.8)`.
- Category grid: top/bottom padding 52 px, title 22/1.2 margin 16 px, button 580 × 52 pill.
  Mobile: 16 px top, 18 px title, 3 columns (109 px), 8/12 px gaps, 24 px top margin on button.
- App cards (mobile only): 16 px padding, 18/1.2 title, 48 px icons, 14/1.3 two-line copy, 32 px `OPEN APP` pill.
- Product tile: 3:4 media on `#f4f4f4`, hover arrows 44 px; info row 44 px; heart 44 px (20 px right offset desktop);
  desktop name 17/1.3, price 20/1.2, original 15 line-through, offer 14/1.2, content right pad 32 px.
  Mobile: 2 columns, info 16 px left inset, name 13/1.3, price 18/1.2, original 14, offer 12/1.2.
- Footer: `#f4f4f4`, 24 px vertical padding desktop; 14 px link text with 1 px separators; contact 15/21;
  rule inset 12 px inside 1200 px container; copyright 12 px `#6a6a6a`; 40 px social icons. Mobile stacks
  links (13 px, 26.1 px gaps), body 14/1.4, single-column copyright + icons.
- Fonts: page copy uses the source stack `"Twemoji Country Flags", "Segoe UI", "Helvetica Neue", …`;
  prices and header tabs use the embedded `UniqloProRegular` WOFF2 extracted from the source CSS
  (`public/sites/uniqlo-id/fonts/`).

## Assets

66 first-pass assets + all colour variants/chips/sub-images of the 16 products (212 product files in total)
are local under `public/sites/uniqlo-id/`. Source URL → local path ledger: `asset-map.json`.
Fonts were decoded from base64 `@font-face` rules in the source stylesheet.

## Interactions implemented

- Fixed overlay header, transparent mask, ticker dismiss (persisted), back-to-top.
- Hero + holiday video autoplay, pause/play button, tooltip, poster fallback.
- Product tile colour chips + hover image carousel (prev/next), wishlist hearts + counter (persisted).
- Search sheet (live filtering across local product data, popular terms, empty state).
- Menu drawer, all-categories sheet, empty cart drawer, account dialog, wishlist drawer.
- First-visit cookie notice with Accept all / Reject all / Preferences (toggle center + confirm), persisted;
  footer “Pengaturan Cookie” reopens it.

## Verification

- `npm run check` (lint, typecheck, production build) passes.
- Interaction suite `scripts/test-local-interactions.cjs`: **46/46 checks pass** at desktop 1440 × 900 and
  mobile 390 × 844; console errors 0; no horizontal overflow; broken images 0.
- Reference capture: headless-blocked first attempt was discarded; evidence comes from a headed Chrome
  session (`reference/live/`), scrolled top-to-bottom with lazy assets forced to load. Reference screenshots
  use the 1440/390 full-width layout with scrollbars hidden so canvas size matches the CSS viewport.

### Pixel comparison against the live capture (same canvas size)

| Area | Desktop mean abs diff | Mobile mean abs diff | Comment |
| --- | --- | --- | --- |
| Image banners (outerwear, new-style, jeans, workwear, cardigan, lounge, summer) | 0.00–0.60 | 0.00–0.68 | Effectively pixel-identical |
| Category grid | 0.27 | 0.66 | Difference is live capture's transient back-to-top button + subpixel AA |
| App cards | n/a | 2.77 | Subpixel text AA only |
| Promo banners with price (Celana, T-Shirt Mini) | 1.83–2.46 | 4.71–5.70 | Subpixel AA/0.x px rounding, copy & price blocks aligned |
| Footer | 1.41 | 2.57 | Text AA; same wrapping & geometry |
| Hero / Holiday video | 7.03 / 22.25 | 6.45 / 77.89 | Different video frames at capture time |
| Product tile blocks | 17.5–39.7 | 20.1–48.1 | Live capture only painted first image per carousel (lazy loader); clone paints all 16. Geometry/DOM verified against live hover capture (`reference/live/tile-hover.json`) |
| Whole page | 7.84 | 13.95 | Driven by the video-frame and missing-lazy-image rows above |

The live reference's total heights after hidden scrollbar: desktop 12,616 px, mobile 12,012 px;
local production build: 12,616 px / 12,012 px.

## Known gaps / notes

- Live search/menu/cart overlays were not used as pixel references; the live interaction pass was
  blocked by Akamai once the evidence capture finished. Implementations are original, Uniqlo-styled and
  functional; product results come from the 16 observed products only.
- Checkout, PDP/PLP, login and store locator are out of scope and link to the live site.
- Product carousels in the clone swap the active image with a short cut; live uses Swiper horizontal
  slide. Same images/order/chips, simpler transition.
- A dev-only React duplicate-key warning was observed in `next dev` from an upstream list; production
  console is clean and the warning is absent from the production build.
- Legal: all brand names, copy, imagery and video belong to UNIQLO / Fast Retailing. This is a local
  educational reverse-engineering demo and is not affiliated with or endorsed by UNIQLO.
