import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const API_URL = 'https://hardwaremarket.net/wp-json/wc/store/v1/products'
const PAGE_SIZE = 100
const SHOP_NAME = 'HardwareMarket'
const DEFAULT_OUTPUT = fileURLToPath(new URL('../../public/data/hardwareMarket.json', import.meta.url))
const HTML_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
}

export function decodeHtmlEntities(value) {
  return value.replace(/&(#(?:x[\da-f]+|\d+)|[a-z]+);/gi, (entity, code) => {
    if (code[0] !== '#') return HTML_ENTITIES[code.toLowerCase()] ?? entity

    const number = code[1].toLowerCase() === 'x'
      ? Number.parseInt(code.slice(2), 16)
      : Number.parseInt(code.slice(1), 10)
    return Number.isInteger(number) && number >= 0 && number <= 0x10ffff
      ? String.fromCodePoint(number)
      : entity
  })
}

function getListingCategory(product) {
  const categories = product.categories ?? []
  if (categories.some(({ name, slug }) => [name, slug]
    .some((value) => typeof value === 'string' && ['mouse', 'mice'].includes(value.toLowerCase())))) {
    return 'Mice'
  }
  if (/\bkeyboards?\b/i.test(product.name ?? '')) return 'Keyboards'
  return null
}

function getAttribute(product, names) {
  const attribute = (product.attributes ?? []).find(({ name }) => (
    typeof name === 'string' && names.includes(name.toLowerCase())
  ))
  const term = attribute?.terms?.[0]?.name
  return term ? decodeHtmlEntities(term).trim() : undefined
}

function parsePrice(value, minorUnit, fieldName) {
  const minorAmount = Number(value)
  if (!Number.isFinite(minorAmount) || minorAmount < 0 || !Number.isInteger(minorUnit) || minorUnit < 0 || minorUnit > 6) {
    throw new Error(`Invalid ${fieldName} from ${SHOP_NAME}`)
  }
  return Number((minorAmount / (10 ** minorUnit)).toFixed(minorUnit))
}

export function normalizeProduct(product) {
  const category = getListingCategory(product)
  if (!category) return null

  const name = decodeHtmlEntities(product.name ?? '').trim()
  const priceData = product.prices
  if (!name || !product.id || !product.permalink || !priceData?.currency_code) {
    throw new Error(`Product ${product.id ?? '(missing id)'} is missing required fields`)
  }

  const minorUnit = Number(priceData.currency_minor_unit)
  const price = parsePrice(priceData.price, minorUnit, 'price')
  if (price <= 0) throw new Error(`Product ${product.id} has a non-positive price`)

  const regularPrice = priceData.regular_price
    ? parsePrice(priceData.regular_price, minorUnit, 'regular price')
    : price
  const productUrl = new URL(product.permalink)
  if (productUrl.hostname !== 'hardwaremarket.net') {
    throw new Error(`Product ${product.id} has an unexpected product URL`)
  }

  const listing = {
    id: product.id,
    name,
    brand: getAttribute(product, ['brand']) ?? product.brands?.[0]?.name ?? '',
    category,
    color: getAttribute(product, ['color']) ?? '',
    price,
    rating: Number(product.average_rating) || 0,
    reviews: Number(product.review_count) || 0,
    shop: SHOP_NAME,
    currency: priceData.currency_code,
    image: product.images?.[0]?.src ?? '',
    productUrl: productUrl.href,
    inStock: Boolean(product.is_in_stock),
  }

  if (regularPrice > price) listing.oldPrice = regularPrice
  if (category === 'Keyboards') {
    listing.isMagnetic = /\bmagnetic\b|hall effect/i.test(name)
    listing.switchType = getAttribute(product, ['switch', 'switch type']) ?? ''
  }

  return listing
}

export function validateListings(listings) {
  if (!Array.isArray(listings) || listings.length === 0) {
    throw new Error(`${SHOP_NAME} feed validation failed: no supported products found`)
  }

  const ids = new Set()
  for (const listing of listings) {
    if (!listing || !listing.id || !listing.name || !Number.isFinite(listing.price) || listing.price <= 0
      || !['Mice', 'Keyboards'].includes(listing.category) || !listing.productUrl) {
      throw new Error(`${SHOP_NAME} feed validation failed: invalid product listing`)
    }
    if (ids.has(listing.id)) throw new Error(`${SHOP_NAME} feed validation failed: duplicate product id ${listing.id}`)
    ids.add(listing.id)
  }
}

async function fetchPage(fetchImpl, page) {
  const url = new URL(API_URL)
  url.searchParams.set('per_page', String(PAGE_SIZE))
  url.searchParams.set('page', String(page))

  const response = await fetchImpl(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`${SHOP_NAME} API returned HTTP ${response.status} for page ${page}`)

  const products = await response.json()
  if (!Array.isArray(products)) throw new Error(`${SHOP_NAME} API returned invalid data for page ${page}`)

  const totalPages = Number(response.headers.get('x-wp-totalpages'))
  const totalProducts = Number(response.headers.get('x-wp-total'))
  if (!Number.isInteger(totalPages) || totalPages < 1
    || !Number.isInteger(totalProducts) || totalProducts < 0
    || totalPages !== Math.max(1, Math.ceil(totalProducts / PAGE_SIZE))) {
    throw new Error(`${SHOP_NAME} API omitted valid catalog pagination headers`)
  }
  return { products, totalPages, totalProducts }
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

export async function scrapeHardwareMarket({
  fetchImpl = fetch,
  outputPath = DEFAULT_OUTPUT,
  fetchedAt = new Date().toISOString(),
} = {}) {
  const firstPage = await fetchPage(fetchImpl, 1)
  const rawProducts = [...firstPage.products]

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const result = await fetchPage(fetchImpl, page)
    if (result.totalPages !== firstPage.totalPages || result.totalProducts !== firstPage.totalProducts) {
      throw new Error(`${SHOP_NAME} catalog changed during pagination; retry the scrape`)
    }
    rawProducts.push(...result.products)
  }
  if (rawProducts.length !== firstPage.totalProducts) {
    throw new Error(`${SHOP_NAME} catalog was incomplete; expected ${firstPage.totalProducts} products but received ${rawProducts.length}`)
  }

  const products = rawProducts
    .map(normalizeProduct)
    .filter(Boolean)
    .sort((first, second) => first.id - second.id)
  validateListings(products)

  const feed = {
    shop: SHOP_NAME,
    source: API_URL,
    fetchedAt,
    sourceProductCount: rawProducts.length,
    productCount: products.length,
    products,
  }
  await writeAtomically(resolve(outputPath), `${JSON.stringify(feed, null, 2)}\n`)
  return feed
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null
if (import.meta.url === invokedPath) {
  try {
    const feed = await scrapeHardwareMarket()
    console.info(`Saved ${feed.productCount} HardwareMarket listings to ${DEFAULT_OUTPUT}`)
    console.info(`Fetched ${feed.sourceProductCount} source products at ${feed.fetchedAt}`)
  } catch (error) {
    console.error('HardwareMarket scrape failed:', error)
    process.exitCode = 1
  }
}
