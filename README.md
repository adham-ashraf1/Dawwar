# Dawwar

A playful product and price-comparison interface for gaming peripherals in Egypt.

## Features

- Compare mouse prices and stores
- Search products and retailers
- Explore the store trust directory
- Responsive playful-pop interface
- Animated page transitions

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Store data feeds

The site loads mouse and keyboard feeds from `public/data/` and falls back to
the checked-in listings if a feed cannot be loaded. HardwareMarket uses its
saved feed because GitHub-hosted runners are blocked from its product API.
Compumarts is refreshed from its public Shopify API. Listings are limited to
gaming mice and keyboards from VXE, ATK, Redragon, Attack Shark, and AJAZZ;
office mice, accessories, and combos are excluded.

```bash
npm run scrape:compumarts
npm run test:scrapers
```

GitHub Actions refreshes Compumarts every six hours and deploys the site to
GitHub Pages. If that scrape fails, the saved Compumarts feed is retained and
the workflow reports the failure after deploying. HardwareMarket data changes
only when its saved feed is updated manually. The workflow also runs on pushes
to `main` and can be started manually from the repository's Actions tab.
