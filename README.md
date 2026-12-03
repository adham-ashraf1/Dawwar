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

## Scraped store feeds

Each scraper reads its shop's public product API and writes a validated mouse
and keyboard feed in `public/data/`. The site loads the feeds from those static
files and falls back to the checked-in listings if they cannot be loaded.

```bash
npm run scrape:hardwaremarket
npm run scrape:compumarts
npm run test:scrapers
```

GitHub Actions scrapes both stores every six hours and deploys the site to
GitHub Pages. A deployment only happens after both scrapes, validation, and the
site build succeed, so a failed run leaves the existing Pages deployment live.
The workflow also runs on pushes to `main` and can be started manually from the
repository's Actions tab.
