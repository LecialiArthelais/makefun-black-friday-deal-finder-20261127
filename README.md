# PriceProof Friday — Black Friday deals, checked

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/LecialiArthelais/makefun-black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/LecialiArthelais/makefun-black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder for the make.fun
**black-friday-deal-finder-01** bounty. 55 deals from 8 stores, each price
read by the builder on 27 Nov 2026 — with a verdict on whether it is
really a deal.

## What it does

- **55 verified deals** in 9 categories (TVs, Computing & Wearables, Audio,
  Gaming, Smart Home, Home & Kitchen, Beauty, Fashion, Toys & Kids) from
  8 stores (Amazon, Best Buy, Walmart, Target, Costco, Ulta, Google Store,
  Newegg). Total savings if you bought one of each: **$11,759.00**.
- **A verdict on every deal, with the reason in one line** — 13 new
  all-time lows, 27 strong deals, 8 good deals, 5 routine cuts and
  2 inflated ones (Echo Spot and Fire TV Stick: Amazon raised Echo list
  prices before “discounting” them, so the big percentages are measured
  against a higher base).
- **Same product, different store** — 6 products are on sale at two or
  more stores (AirPods Pro 3 at $149 in three stores, MacBook Air M5
  $989.10 at Amazon vs $1,049 at Best Buy, Dyson Airwrap, Dyson V9,
  Beats Studio Pro, KitchenAid Artisan), each with a side-by-side price
  table and the cheapest store highlighted.
- **Cyber Monday section** — 39 deals stay live through Cyber Monday,
  30 Nov, with its own filter and page.
- **Search, filters and sorting that work** — search text, category pills,
  store, verdict, minimum discount (30%+ / 50%+), sort by discount,
  dollars saved or price, plus “New Low & Strong only” and
  “Cyber Monday only” toggles. Every deal page shows the sale price, the
  usual price struck through, the saving, when the price was checked,
  where it was read, and the data quality.
- **How we check, in the open** — the method, the verdict rules and what
  we leave out (trade-in prices, in-store-only prices, “up to X% off”
  with no product behind it).

Everything runs client-side with zero network requests. The deals live in
`app/deals.js`; product art is hand-drawn inline SVG by category — no
hotlinked store images, no webfont, no framework.

## Run it

Serve it locally: `node serve.ts`, then open http://localhost:8080.
Or open `app/index.html` directly in a browser.

## What is in this repo

- `app/` — the site: `index.html`, `style.css`, `main.js` (hash router,
  filters, detail and compare pages), `deals.js` (55 verified deals).
- `screenshots/` — four captures of the running site.
- `main.ts` — the entry program (Node 22, standard library only): copies
  `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unmodified.
- `serve.ts` — a tiny static server for local development.
