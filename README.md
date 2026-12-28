# UNIQLO ID — Homepage Clone (Reverse Engineered)

[![CI](https://github.com/bryandaniel1304/uniqlo-clone/actions/workflows/ci.yml/badge.svg)](https://github.com/bryandaniel1304/uniqlo-clone/actions/workflows/ci.yml)

A 1:1 rebuild of the public **UNIQLO Indonesia women's homepage** (`https://www.uniqlo.com/id/id/`) as a
local Next.js app. Built with the viral [`clone-website` skill](https://github.com/JCodesMore/ai-website-cloner-template)
in `.agents/skills/clone-website/`, using evidence-first reverse engineering: live computed styles, the
source CMS payload (`/cms?path=/home/v2`), product API responses, real downloaded fonts/images/videos, and
automated desktop + mobile comparison against the live page.

> **Portfolio note:** this is the pixel-faithful research build. The redesigned 3D flagship version lives in
> [`uniqlo-recreate`](https://github.com/bryandaniel1304/uniqlo-recreate).

> **Demo/education only.** UNIQLO, the UNIQLO logo, copy, imagery and video belong to UNIQLO Co., Ltd. /
> Fast Retailing. This project is not affiliated with, sponsored by, or endorsed by UNIQLO. Do not deploy it
> as an official UNIQLO site. The `clone-website` repository's own README forbids phishing, impersonation and
> IP misuse.

## Preview

```bash
npm install
npm run dev        # http://localhost:3000
# or production
npm run check      # lint + typecheck + build
npm run start      # http://localhost:3000
```

Tested on Node 22 (the template's engine hint is Node 24; Next 16 works here, only an npm engine warning is shown).
Open on desktop at 1440 × 900 and mobile at 390 × 844.

## What is in scope

- **Homepage Wanita** — full page, desktop (≥ 960 px) and mobile (< 960 px):
  - fixed transparent header + gradient mask, gender tabs, ticker, hero video with pause/play + tooltip
  - category grid (18 items), mobile “Recommended App” cards
  - 10 promotional banners (images + 2 looping videos), product grids ×4 (16 products, colour chips,
    hover carousel, hearts, sale prices/limited-offer text, Bestseller badge)
  - footer with links, contact/consumer-protection copy, cookie settings, copyright, social icons
- **First-visit cookie notice** matching the live OneTrust panel geometry (375 × 681 px, bottom-right):
  `Terima Semua`, `Tolak Semua`, `Preferensi` (opens a working preference center). Consent is persisted.
- **Working interactions** — search sheet with live filtering, menu drawer, all-categories sheet, wishlist
  drawer with persisted hearts/counter, empty cart drawer, account dialog, ticker dismiss, back-to-top,
  video controls.

## What is out of scope

- PDP, PLP, category pages, checkout, login/registration, store locator, loyalty, real cart.
  Those links point to the real UNIQLO site.
- Live third-party overlays were not cloned pixel-for-pixel (they require login/third-party state);
  menu/search/cart/wishlist/account are original functional UI in the same visual language.
- The original captures live in `docs/research/uniqlo-id/reference/live/`.

## Route map

| Source | Local | Status |
| --- | --- | --- |
| `https://www.uniqlo.com/id/id/` | `/` | cloned |
| `/id/id/men`, `/kids`, `/baby`, `/women`, `/wishlist`, `/member`, `/cart` | external links / local drawers | linked / functional UI |
| product, category and promotional links | outbound to `uniqlo.com` | linked |
| FAQ / policy / social links | outbound | preserved |

## Fidelity snapshot

Measured against the live full-page captures (`docs/research/uniqlo-id/reference/live/`) at identical canvas sizes:

| Check | Live | Clone |
| --- | --- | --- |
| Desktop canvas (1440 wide, hidden scrollbar) | 1440 × 12,616 | 1440 × 12,616 |
| Mobile canvas (390 wide, hidden scrollbar) | 390 × 12,012 | 390 × 12,012 |
| Image banners / category / app cards / footer | — | effective pixel diff 0.00–2.8 mean (text AA only) |
| Hero & holiday videos | — | frame differences at capture time; same media, controls and layout |
| Product blocks | — | live capture left most lazy images unpainted; clone paints all; geometry/DOM verified against live hover capture |
| Interaction checks | — | **46 / 46** passing, no console errors, no broken images, no horizontal overflow |

Full report and caveats: [`docs/research/uniqlo-id/brief.md`](docs/research/uniqlo-id/brief.md).
Side-by-side captures: `docs/research/uniqlo-id/compare/`; fresh local captures:
`docs/research/uniqlo-id/local/` and interaction shots in `docs/research/uniqlo-id/final/`.

## Project layout

```
src/app/                              layout, metadata, globals.css, uniqlo.css
src/components/sites/uniqlo-id/
  UniqloHome.tsx                      page composition + state
  Header.tsx / Banner.tsx / Categories.tsx / ProductTiles.tsx / Footer.tsx
  CookieNotice.tsx / Overlays.tsx     cookie notice, search, menu, wishlist, cart, account
  icons.tsx / types.ts / data.json    extracted SVGs, types/content, generated from observed APIs
public/sites/uniqlo-id/
  images/ videos/ fonts/ icons/       downloaded source assets + embedded UniqloPro fonts
docs/research/uniqlo-id/              reference captures, API payloads, measurements, brief, compare
scripts/                              asset download + inspection + screenshot + interaction tests
.agents/skills/clone-website/         cloning workflow used for this build
```

## Commands

```bash
npm run dev        # local dev
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run check      # lint + typecheck + build
npm run start      # serve production build
```

Optional research helpers (require a local server and Playwright from the installed skill):

```bash
python3 scripts/download-assets.py                                  # rebuild public assets from saved API payloads
LOCAL_URL=http://localhost:3100/ NODE_PATH=~/.claude/skills/playwright-skill/node_modules \
  node scripts/screenshot-local.cjs                                 # capture + measure desktop/mobile
LOCAL_URL=http://localhost:3100/ NODE_PATH=~/.claude/skills/playwright-skill/node_modules \
  node scripts/test-local-interactions.cjs                          # 46 UI checks
```
