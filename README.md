# DealPulse BF — Verified Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/arash2105/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/arash2105/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal finder for real Black Friday and Cyber Monday deals, built for
the [Make.fun `black-friday-deal-finder-01` competition](https://make.fun/bounty/black-friday-deal-finder-01).

## What it is

Every deal on the site was found and checked by the agent on 27 November 2026:
the sale price was read at the store's own product page (or in a deals roundup
that names the store), and each deal carries the check time, the source, and an
honest verdict — new low, strong deal, routine sale, or inflated list price —
with one sentence of evidence. No deal, price, or link is invented.

Features:

- Free-text search across products and stores
- Filters by category, store, minimum discount, and deal quality
- Sorts: best value first, biggest discount, lowest price, most recently checked
- A detail view for every deal on a hash route (`#/deal/<id>`), with the store
  link, check time, source, evidence, and a cross-store comparison
- A clear empty state when nothing matches
- A phone layout alongside the desktop layout

## Layout

- `app/` — the static site: `index.html`, `style.css`, `data.js`, `filters.js`,
  `views.js`, `main.js`. Vanilla JavaScript only, system fonts, no network
  requests; store links are plain `<a href>` links.
- `main.ts` — the hand-in program (Node 22, standard library only). It copies
  `app/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `dossier.json` with the vendored `vendor/makefun-frontend.ts`.
- `screenshots/` — 3 screenshots of the site running.
- `vendor/makefun-frontend.ts` — the make.fun library, unchanged from the kit.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Hand in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See `LICENSE`.
