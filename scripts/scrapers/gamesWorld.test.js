import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { normalizeProduct, scrapeGamesWorld } from './gamesWorld.js'

const CATEGORY_URL = 'https://www.gamesworldegypt.com/pc-e-laptop/pc-1/keyboard-e-mouse-pc'

function makeCard({ id, brand = 'AULA', title, price = 2499, url = `/${id}-product` }) {
  const cardTag = `<div class="cgc" data-price="${price}">`
  const html = `${cardTag}
    <a class="cgi" href="${url}"><img src="/images/${id}.webp" alt="${title}"></a>
    <div class="cgb"><span class="cgp">${brand}</span>
      <h4><a href="${url}">${title}</a></h4>
      <div class="cgpr"><strong>${price.toLocaleString('en-US')} EGP</strong></div>
      <a onclick="cart.add('${id}', '1');">Add to Cart</a>
    </div>
  </div>`
  return { cardTag, html }
}

function makePage(cards, nextPage) {
  const nextLink = nextPage
    ? `<link href="${CATEGORY_URL}?page=${nextPage}" rel="next" />`
    : ''
  return `${nextLink}${cards.map((card) => card.html).join('')}`
}

function makeResponse(html, status = 200) {
  return new Response(html, { status, headers: { 'content-type': 'text/html' } })
}

test('normalizes keyboard and mouse listings and excludes requested products', () => {
  const keyboard = makeCard({ id: 101, title: 'AULA F75 Mechanical Keyboard' })
  const hallEffectKeyboard = makeCard({ id: 108, title: 'AULA F75HE Gaming Keyboard' })
  const mouse = makeCard({
    id: 102,
    brand: 'Razer',
    title: 'Razer DeathAdder Gaming Mouse',
    url: `${CATEGORY_URL}/razer-deathadder-gaming-mouse`,
  })
  const logitech = makeCard({ id: 103, brand: 'Logitech', title: 'Logitech G Mouse' })
  const fantech = makeCard({ id: 104, brand: 'Fantech', title: 'Fantech Gaming Keyboard' })
  const mousePad = makeCard({ id: 105, brand: 'Corsair', title: 'Corsair Mouse Pad XL' })
  const keyboardBrush = makeCard({ id: 107, brand: '', title: '10-in-1 Keyboard Dust Brush Cleaning Kit' })

  assert.equal(normalizeProduct(keyboard.cardTag, keyboard.html).category, 'Keyboards')
  assert.equal(normalizeProduct(keyboard.cardTag, keyboard.html).isMagnetic, false)
  assert.equal(normalizeProduct(hallEffectKeyboard.cardTag, hallEffectKeyboard.html).isMagnetic, true)
  assert.equal(normalizeProduct(mouse.cardTag, mouse.html).category, 'Mice')
  assert.equal(normalizeProduct(keyboardBrush.cardTag, keyboardBrush.html), null)
  assert.equal(normalizeProduct(logitech.cardTag, logitech.html), null)
  assert.equal(normalizeProduct(fantech.cardTag, fantech.html), null)
  assert.equal(normalizeProduct(mousePad.cardTag, mousePad.html), null)
})

test('skips unavailable listings with no current price', () => {
  const product = makeCard({ id: 106, title: 'Attack Shark X68 Keyboard', price: 0 })
  const cardHtml = product.html
    .replace(/cart\.add\('[^']+', '1'\);/, '')
    .replace('Add to Cart', 'Notify me')

  assert.equal(normalizeProduct(product.cardTag, cardHtml), null)
})

test('scrapes all linked pages and writes the filtered feed', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'gamesworld-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'gamesWorld.json')
  const cards = [
    makeCard({ id: 201, title: 'AULA F75 Mechanical Keyboard' }),
    makeCard({ id: 202, brand: 'Logitech', title: 'Logitech G Gaming Mouse' }),
    makeCard({ id: 203, brand: 'Corsair', title: 'Corsair Mouse Pad' }),
    makeCard({ id: 204, brand: 'Razer', title: 'Razer DeathAdder Gaming Mouse' }),
  ]
  const requestedPages = []
  const fetchImpl = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'))
    requestedPages.push(page)
    return makeResponse(page === 1
      ? makePage(cards.slice(0, 3), 2)
      : makePage(cards.slice(3)))
  }

  const feed = await scrapeGamesWorld({
    fetchImpl,
    outputPath,
    fetchedAt: '2026-12-27T00:00:00.000Z',
    pageDelayMs: 0,
  })
  const saved = JSON.parse(await readFile(outputPath, 'utf8'))

  assert.deepEqual(requestedPages, [1, 2])
  assert.equal(feed.sourceProductCount, 4)
  assert.equal(feed.productCount, 2)
  assert.deepEqual(feed.products.map(({ id }) => id), [201, 204])
  assert.equal(saved.shop, 'Games World Egypt')
  assert.equal(saved.fetchedAt, '2026-12-27T00:00:00.000Z')
})

test('preserves the previous feed when a later page fails', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'gamesworld-scraper-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const outputPath = path.join(directory, 'gamesWorld.json')
  const previousFeed = '{"shop":"Games World Egypt","products":[]}\n'
  const product = makeCard({ id: 301, title: 'AULA F75 Mechanical Keyboard' })
  await writeFile(outputPath, previousFeed)
  const fetchImpl = async (url) => (
    new URL(url).searchParams.get('page') === '1'
      ? makeResponse(makePage([product], 2))
      : makeResponse('', 503)
  )

  await assert.rejects(scrapeGamesWorld({ fetchImpl, outputPath, pageDelayMs: 0 }), /returned HTTP 503 for page 2/)
  assert.equal(await readFile(outputPath, 'utf8'), previousFeed)
})
