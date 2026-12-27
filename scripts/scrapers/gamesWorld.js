import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isSupportedProduct } from '../../src/utils/productScope.js'

const CATEGORY_URL = 'https://www.gamesworldegypt.com/pc-e-laptop/pc-1/keyboard-e-mouse-pc'
const SHOP_NAME = 'Games World Egypt'
const MAX_PAGES = 30
const PAGE_DELAY_MS = 250
const DEFAULT_OUTPUT = fileURLToPath(new URL('../../public/data/gamesWorld.json', import.meta.url))

const NAMED_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
}

function decodeHtml(value) {
  return value
    .replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]+);/gi, (entity, reference) => {
      if (reference.startsWith('#x')) {
        return String.fromCodePoint(Number.parseInt(reference.slice(2), 16))
      }
      if (reference.startsWith('#')) {
        return String.fromCodePoint(Number.parseInt(reference.slice(1), 10))
      }
      return NAMED_ENTITIES[reference.toLowerCase()] ?? entity
    })
    .replace(/\s+/g, ' ')
    .trim()
}

function getAttribute(tag, name) {
  const expression = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
  const match = tag.match(expression)
  return match ? decodeHtml(match[1] ?? match[2] ?? match[3] ?? '') : ''
}

function getText(markup) {
  return decodeHtml(markup.replace(/<[^>]*>/g, ' '))
}

function getCategory(name, productUrl) {
  const productSlug = new URL(productUrl).pathname.split('/').filter(Boolean).pop() ?? ''
  const productDetails = `${name} ${productSlug}`
  if (/\b(?:mouse\s*pad|mousepad|mouse\s*mat|mousemat|desk\s*mat)\b/i.test(productDetails)) return null
  if (/\bkeyboards?\b/i.test(productDetails)) return 'Keyboards'
  if (/\b(?:mice|mouses?)\b/i.test(productDetails)) return 'Mice'
  return null
}

function parsePrice(cardTag, cardHtml) {
  const listedPrice = getAttribute(cardTag, 'data-price')
  const priceText = listedPrice || getText(cardHtml.match(/<div\b[^>]*class=["'][^"']*\bcgpr\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? '')
  const amount = Number(priceText.replace(/[^\d.]/g, ''))
  if (!Number.isFinite(amount) || amount <= 0) return null
  return Number(amount.toFixed(2))
}

function hasMagneticSwitches(title, productUrl) {
  return /\b(?:magnetic|hall[\s-]*effect|he)\b|[0-9]he\b/i.test(`${title} ${productUrl}`)
}

export function normalizeProduct(cardTag, cardHtml) {
  const titleAnchor = cardHtml.match(/<h4\b[^>]*>\s*<a\b([^>]*)>([\s\S]*?)<\/a>/i)
  const imageAnchor = cardHtml.match(/<a\b[^>]*class=["'][^"']*\bcgi\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i)
  const imageTag = imageAnchor?.[1].match(/<img\b[^>]*>/i)?.[0] ?? ''
  const title = titleAnchor ? getText(titleAnchor[2]) : ''
  const productUrl = titleAnchor ? new URL(getAttribute(titleAnchor[0], 'href'), CATEGORY_URL).href : ''
  const brand = getText(cardHtml.match(/<span\b[^>]*class=["'][^"']*\bcgp\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? '') || 'Unbranded'
  const image = getAttribute(imageTag, 'src') || getAttribute(imageTag, 'data-src')
  const cartId = cardHtml.match(/cart\.add\(\s*['"](\d+)['"]/i)?.[1]
  const category = getCategory(title, productUrl)
  if (!category) return null

  const price = parsePrice(cardTag, cardHtml)
  if (price === null) return null

  if (!title || !productUrl) {
    throw new Error(`${SHOP_NAME} product card is missing its title or product link`)
  }
  const id = cartId ? Number(cartId) : new URL(productUrl).pathname.split('/').filter(Boolean).pop()

  const product = {
    id,
    name: title,
    brand,
    category,
    price,
    rating: 0,
    reviews: 0,
    shop: SHOP_NAME,
    currency: 'EGP',
    image: image ? new URL(image, CATEGORY_URL).href : '',
    productUrl,
    inStock: !/>\s*Pre-Order\s*</i.test(cardHtml),
    ...(category === 'Keyboards' && { isMagnetic: hasMagneticSwitches(title, productUrl) }),
  }

  return isSupportedProduct(product) ? product : null
}

function getProductCards(html) {
  const cardTags = [...html.matchAll(/<div\b[^>]*class=["'][^"']*\bcgc\b[^"']*["'][^>]*>/gi)]
  return cardTags.map((match, index) => {
    const end = cardTags[index + 1]?.index ?? html.length
    return normalizeProduct(match[0], html.slice(match.index, end))
  })
}

function getNextPage(html, currentUrl) {
  const linkTags = html.match(/<link\b[^>]*>/gi) ?? []
  const nextLink = linkTags.find((tag) => getAttribute(tag, 'rel').split(/\s+/).includes('next'))
  if (!nextLink) return null

  const nextUrl = new URL(getAttribute(nextLink, 'href'), currentUrl)
  if (nextUrl.origin !== new URL(CATEGORY_URL).origin || nextUrl.pathname !== new URL(CATEGORY_URL).pathname) {
    throw new Error(`${SHOP_NAME} pagination linked outside the keyboard and mouse category`)
  }

  const currentPage = Number(new URL(currentUrl).searchParams.get('page') ?? 1)
  const nextPage = Number(nextUrl.searchParams.get('page'))
  if (!Number.isInteger(nextPage) || nextPage !== currentPage + 1) {
    throw new Error(`${SHOP_NAME} returned an invalid next-page link`)
  }

  return nextUrl
}

function validateListings(listings) {
  if (listings.length === 0) throw new Error(`${SHOP_NAME} feed validation failed: no supported products found`)

  const ids = new Set()
  for (const product of listings) {
    if (!product.id || !product.name || !product.brand || !Number.isFinite(product.price)
      || !product.productUrl || !isSupportedProduct(product)) {
      throw new Error(`${SHOP_NAME} feed validation failed: invalid product listing`)
    }
    if (ids.has(product.id)) throw new Error(`${SHOP_NAME} feed validation failed: duplicate product ID ${product.id}`)
    ids.add(product.id)
  }
}

async function writeAtomically(outputPath, content) {
  await mkdir(dirname(outputPath), { recursive: true })
  const temporaryPath = `${outputPath}.${process.pid}.${randomUUID()}.tmp`
  try {
    await writeFile(temporaryPath, content, { encoding: 'utf8', flag: 'wx' })
    await rename(temporaryPath, outputPath)
  } finally {
    await rm(temporaryPath, { force: true })
  }
}

export async function scrapeGamesWorld({
  fetchImpl = fetch,
  outputPath = DEFAULT_OUTPUT,
  fetchedAt = new Date().toISOString(),
  pageDelayMs = PAGE_DELAY_MS,
} = {}) {
  const rawIds = new Set()
  const listings = []
  let sourceProductCount = 0
  let pageUrl = new URL(CATEGORY_URL)
  pageUrl.searchParams.set('page', '1')
  let finishedPagination = false

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const response = await fetchImpl(pageUrl, {
      headers: { Accept: 'text/html', 'User-Agent': 'Mozilla/5.0 (compatible; DawwarCatalogBot/1.0)' },
      signal: AbortSignal.timeout(30_000),
    })
    if (!response.ok) throw new Error(`${SHOP_NAME} returned HTTP ${response.status} for page ${page}`)

    const html = await response.text()
    const cards = getProductCards(html)
    if (cards.length === 0) throw new Error(`${SHOP_NAME} returned no product cards for page ${page}`)

    sourceProductCount += cards.length
    for (const listing of cards) {
      if (listing === null) continue
      if (rawIds.has(listing.id)) throw new Error(`${SHOP_NAME} catalog returned duplicate product ID ${listing.id}`)
      rawIds.add(listing.id)
      listings.push(listing)
    }

    const nextPage = getNextPage(html, pageUrl)
    if (!nextPage) {
      finishedPagination = true
      break
    }
    if (page === MAX_PAGES) break
    pageUrl = nextPage
    if (pageDelayMs > 0) await new Promise((resolvePromise) => setTimeout(resolvePromise, pageDelayMs))
  }

  if (!finishedPagination) throw new Error(`${SHOP_NAME} catalog exceeded the ${MAX_PAGES}-page safety limit`)
  listings.sort((first, second) => String(first.id).localeCompare(String(second.id), undefined, { numeric: true }))
  validateListings(listings)

  const feed = {
    shop: SHOP_NAME,
    source: CATEGORY_URL,
    fetchedAt,
    sourceProductCount,
    productCount: listings.length,
    products: listings,
  }
  await writeAtomically(resolve(outputPath), `${JSON.stringify(feed, null, 2)}\n`)
  return feed
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null
if (import.meta.url === invokedPath) {
  try {
    const feed = await scrapeGamesWorld()
    console.info(`Saved ${feed.productCount} Games World Egypt listings to ${DEFAULT_OUTPUT}`)
    console.info(`Fetched ${feed.sourceProductCount} source products at ${feed.fetchedAt}`)
  } catch (error) {
    console.error('Games World Egypt scrape failed:', error)
    process.exitCode = 1
  }
}
