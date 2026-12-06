import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { normalizeProduct, scrapeCompumarts } from './compumarts.js'
import { mergeStoreFeeds } from '../../src/utils/storeFeeds.js'

function makeProduct(id, overrides = {}) {
  return {
    id,
    title: 'Attack Shark X87 Mechanical Keyboard',
    handle: `attack-shark-x87-${id}`,
    product_type: 'Keyboards',
    vendor: 'Attack Shark',
    options: [
      { name: 'Color', position: 1 },
      { name: 'Switch', position: 2 },
    ],
    variants: [{
      id: id + 1000,
      price: '1899.00',
      compare_at_price: '2199.00',
      available: true,
      option1: 'Black',
      option2: 'Linear',
      image_id: id + 2000,
    }],
    images: [{ id: id + 2000, src: 'https://cdn.shopify.com/sample.webp' }],
    tags: ['mechanical keyboard'],
    ...overrides,
  }
}

function makeResponse(products, status = 200) {
  return new Response(JSON.stringify({ products }), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

test('normalizes Shopify variants into Dawwar listings', () => {
  const listing = normalizeProduct(makeProduct(12), makeProduct(12).variants[0])

  assert.equal(listing.id, 1012)
  assert.equal(listing.name, 'Attack Shark X87 Mechanical Keyboard (Black)')
  assert.equal(listing.brand, 'Attack Shark')
  assert.equal(listing.category, 'Keyboards')
  assert.equal(listing.color, 'Black')
  assert.equal(listing.price, 1899)
  assert.equal(listing.oldPrice, 2199)
  assert.equal(listing.switchType, 'Linear')
  assert.equal(listing.productUrl, 'https://www.compumarts.com/products/attack-shark-x87-12?variant=1012')
  assert.equal(normalizeProduct(makeProduct(13, {
    product_type: 'Mouse Pads',
    title: 'Extended Mouse Pad',
  }), makeProduct(13).variants[0]), null)
  assert.equal(normalizeProduct(makeProduct(14, {
    vendor: 'Logitech',
  }), makeProduct(14).variants[0]), null)
  assert.equal(normalizeProduct(makeProduct(15, {
    product_type: 'Mice',
    title: 'Redragon BM-2638 Wireless Office Mouse, 2400 DPI',
  }), makeProduct(15).variants[0]), null)
  assert.equal(normalizeProduct(makeProduct(16, {
    title: 'ATTACK SHARK KS01 Keyboard Switch Puller Accessory',
  }), makeProduct(16).variants[0]), null)
})

test('keeps saved and refreshed listings within the gaming product scope', () => {
  const listings = mergeStoreFeeds([
    { brand: 'AULA', category: 'Keyboards', name: 'RGB Mechanical Keyboard', shop: 'Saved' },
    { brand: 'AJAZZ', category: 'Mice', name: 'AJAZZ I300 Vertical Wireless Mouse', shop: 'Saved' },
    { brand: 'VXE', category: 'Mice', name: 'VXE Dragonfly R1 26,000 DPI PAW3395', shop: 'Saved' },
  ], [{
    shop: 'Live',
    products: [
      { brand: 'Redragon', category: 'Keyboards', name: 'RGB Mechanical Gaming Keyboard' },
      { brand: 'Logitech', category: 'Mice', name: 'Gaming Mouse RGB' },
    ],
  }])

  assert.deepEqual(listings.map(({ brand }) => brand), ['VXE', 'Redragon'])
})

test('scrapes all pages and writes the normalized feed', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'compumarts-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'compumarts.json')
  const firstPage = Array.from({ length: 250 }, (_, index) => makeProduct(index + 1))
  const fetchImpl = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'))
    return makeResponse(page === 1 ? firstPage : [makeProduct(999)])
  }

  const feed = await scrapeCompumarts({ fetchImpl, outputPath, fetchedAt: '2026-12-03T00:00:00.000Z' })
  const saved = JSON.parse(await readFile(outputPath, 'utf8'))

  assert.equal(feed.sourceProductCount, 251)
  assert.equal(feed.productCount, 251)
  assert.equal(saved.products[0].id, 1001)
  assert.equal(saved.fetchedAt, '2026-12-03T00:00:00.000Z')
})

test('preserves the previous feed when a later page fails', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'compumarts-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'compumarts.json')
  const previousFeed = '{"shop":"Compumarts","products":[]}\n'
  await writeFile(outputPath, previousFeed)
  const firstPage = Array.from({ length: 250 }, (_, index) => makeProduct(index + 1))
  const fetchImpl = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'))
    return page === 1 ? makeResponse(firstPage) : makeResponse([], 503)
  }

  await assert.rejects(scrapeCompumarts({ fetchImpl, outputPath }), /API returned HTTP 503 for page 2/)
  assert.equal(await readFile(outputPath, 'utf8'), previousFeed)
})
