import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { decodeHtmlEntities, normalizeProduct, scrapeHardwareMarket } from './hardwaremarket.js'

function makeProduct(overrides = {}) {
  return {
    id: 12,
    name: 'Gaming Mouse &#038; Keyboard',
    permalink: 'https://hardwaremarket.net/product/gaming-mouse/',
    prices: {
      price: '189900',
      regular_price: '219900',
      currency_code: 'EGP',
      currency_minor_unit: 2,
    },
    average_rating: '4.5',
    review_count: 7,
    categories: [{ name: 'Mouse', slug: 'mouse' }],
    attributes: [
      { name: 'Brand', terms: [{ name: 'Sample Brand' }] },
      { name: 'Color', terms: [{ name: 'Black' }] },
    ],
    images: [{ src: 'https://hardwaremarket.net/sample.webp' }],
    is_in_stock: true,
    ...overrides,
  }
}

function makeResponse(products, totalPages = 1, status = 200, totalProducts = products.length) {
  return new Response(JSON.stringify(products), {
    status,
    headers: {
      'content-type': 'application/json',
      'x-wp-total': String(totalProducts),
      'x-wp-totalpages': String(totalPages),
    },
  })
}

test('normalizes HardwareMarket prices, entities, categories, and attributes', () => {
  const listing = normalizeProduct(makeProduct())

  assert.equal(decodeHtmlEntities('Keys &#038; Mice &#8211; &#x1F5B1;'), 'Keys & Mice – 🖱')
  assert.equal(listing.name, 'Gaming Mouse & Keyboard')
  assert.equal(listing.category, 'Mice')
  assert.equal(listing.brand, 'Sample Brand')
  assert.equal(listing.price, 1899)
  assert.equal(listing.oldPrice, 2199)
  assert.equal(listing.color, 'Black')
  assert.equal(listing.inStock, true)
  assert.equal(normalizeProduct(makeProduct({
    name: 'Extended Mouse Pad',
    categories: [{ name: 'Mouse Pads', slug: 'mouse-pads' }],
  })), null)
})

test('scrapes every page and writes a sorted, normalized feed', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'hardwaremarket-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'hardwareMarket.json')
  const pages = [
    Array.from({ length: 100 }, (_, index) => makeProduct({ id: index + 20 })),
    [makeProduct({ id: 10, name: 'Mechanical Keyboard', categories: [{ name: 'Tenkeyless', slug: 'tkl' }] })],
  ]
  const fetchImpl = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'))
    return makeResponse(pages[page - 1], pages.length, 200, 101)
  }

  const feed = await scrapeHardwareMarket({ fetchImpl, outputPath, fetchedAt: '2026-12-03T00:00:00.000Z' })
  const saved = JSON.parse(await readFile(outputPath, 'utf8'))

  assert.equal(feed.productCount, 101)
  assert.deepEqual(saved.products.slice(0, 2).map(({ id }) => id), [10, 20])
  assert.equal(saved.products[0].category, 'Keyboards')
  assert.equal(saved.fetchedAt, '2026-12-03T00:00:00.000Z')
})

test('leaves the previous feed unchanged when a page fetch fails', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'hardwaremarket-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'hardwareMarket.json')
  const previousFeed = '{"shop":"HardwareMarket","products":[]}\n'
  await writeFile(outputPath, previousFeed)
  const firstPage = Array.from({ length: 100 }, (_, index) => makeProduct({ id: index + 1 }))
  const fetchImpl = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'))
    return page === 1 ? makeResponse(firstPage, 2, 200, 101) : makeResponse([], 2, 503, 101)
  }

  await assert.rejects(
    scrapeHardwareMarket({ fetchImpl, outputPath }),
    /API returned HTTP 503 for page 2/,
  )
  assert.equal(await readFile(outputPath, 'utf8'), previousFeed)
})
