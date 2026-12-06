import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isSupportedProduct } from '../../src/utils/productScope.js'

const API_URL = 'https://www.compumarts.com/products.json'
const PAGE_SIZE = 250
const MAX_PAGES = 100
const SHOP_NAME = 'Compumarts'
const DEFAULT_OUTPUT = fileURLToPath(new URL('../../public/data/compumarts.json', import.meta.url))

function getListingCategory(product) {
  const details = `${product.product_type ?? ''} ${product.title ?? ''}`
  if (/mouse\s*pad|mouse\s*accessor|mouse\s*skate|keyboard\s*accessor/i.test(details)) return null
  if (/\bkeyboard\b/i.test(details)) return 'Keyboards'
  if (/\bmouse\b/i.test(details)) return 'Mice'
  return null
}

function getVariantOption(product, variant, names) {
  const option = (product.options ?? []).find(({ name }) => (
    typeof name === 'string' && names.includes(name.toLowerCase())
  ))
  return option ? variant[`option${option.position}`] || '' : ''
}

function parsePrice(value, productId, fieldName) {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(`Product ${productId} has an invalid ${fieldName}`)
  }
  return Number(amount.toFixed(2))
}

export function normalizeProduct(product, variant) {
  const category = getListingCategory(product)
  if (!category) return null

  if (!product.id || !product.handle || !product.title || !variant?.id) {
    throw new Error(`Compumarts product ${product.id ?? '(missing id)'} is missing required fields`)
  }
  if (!isSupportedProduct({ category, brand: product.vendor, name: product.title })) return null

  const price = parsePrice(variant.price, product.id, 'price')
  const regularPrice = variant.compare_at_price
    ? parsePrice(variant.compare_at_price, product.id, 'regular price')
    : price
  const color = getVariantOption(product, variant, ['color', 'colour'])
  const switchType = getVariantOption(product, variant, ['switch', 'switch type'])
  const name = color && !product.title.toLowerCase().includes(color.toLowerCase())
    ? `${product.title} (${color})`
    : product.title
  const productUrl = new URL(`/products/${encodeURIComponent(product.handle)}`, 'https://www.compumarts.com')
  productUrl.searchParams.set('variant', String(variant.id))

  const listing = {
    id: variant.id,
    name,
    brand: product.vendor ?? '',
    category,
    color,
    price,
    rating: 0,
    reviews: 0,
    shop: SHOP_NAME,
    currency: 'EGP',
    image: product.images?.find(({ id }) => id === variant.image_id)?.src ?? product.images?.[0]?.src ?? '',
    productUrl: productUrl.href,
    inStock: Boolean(variant.available),
  }

  if (regularPrice > price) listing.oldPrice = regularPrice
  if (category === 'Keyboards') {
    listing.isMagnetic = /magnetic|hall.effect/i.test(`${name} ${product.product_type ?? ''} ${(product.tags ?? []).join(' ')}`)
    listing.switchType = switchType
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
      || !isSupportedProduct(listing) || !listing.productUrl) {
      throw new Error(`${SHOP_NAME} feed validation failed: invalid product listing`)
    }
    if (ids.has(listing.id)) throw new Error(`${SHOP_NAME} feed validation failed: duplicate variant id ${listing.id}`)
    ids.add(listing.id)
  }
}

async function fetchPage(fetchImpl, page) {
  const url = new URL(API_URL)
  url.searchParams.set('limit', String(PAGE_SIZE))
  url.searchParams.set('page', String(page))

  const response = await fetchImpl(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`${SHOP_NAME} API returned HTTP ${response.status} for page ${page}`)

  const data = await response.json()
  if (!Array.isArray(data.products) || data.products.length > PAGE_SIZE) {
    throw new Error(`${SHOP_NAME} API returned invalid data for page ${page}`)
  }
  return data.products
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

export async function scrapeCompumarts({
  fetchImpl = fetch,
  outputPath = DEFAULT_OUTPUT,
  fetchedAt = new Date().toISOString(),
} = {}) {
  const rawProducts = []
  const seenProductIds = new Set()
  let finishedPagination = false

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const products = await fetchPage(fetchImpl, page)
    for (const product of products) {
      if (seenProductIds.has(product.id)) {
        throw new Error(`${SHOP_NAME} catalog returned duplicate product id ${product.id}; retry the scrape`)
      }
      seenProductIds.add(product.id)
    }
    rawProducts.push(...products)
    if (products.length < PAGE_SIZE) {
      finishedPagination = true
      break
    }
  }

  if (!finishedPagination) throw new Error(`${SHOP_NAME} catalog exceeded the ${MAX_PAGES}-page safety limit`)

  const listings = rawProducts
    .flatMap((product) => (product.variants ?? [])
      .filter((variant) => variant.available === true)
      .map((variant) => normalizeProduct(product, variant)))
    .filter(Boolean)
    .sort((first, second) => first.id - second.id)
  validateListings(listings)

  const feed = {
    shop: SHOP_NAME,
    source: API_URL,
    fetchedAt,
    sourceProductCount: rawProducts.length,
    productCount: listings.length,
    products: listings,
  }
  await writeAtomically(resolve(outputPath), `${JSON.stringify(feed, null, 2)}\n`)
  return feed
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null
if (import.meta.url === invokedPath) {
  try {
    const feed = await scrapeCompumarts()
    console.info(`Saved ${feed.productCount} Compumarts listings to ${DEFAULT_OUTPUT}`)
    console.info(`Fetched ${feed.sourceProductCount} source products at ${feed.fetchedAt}`)
  } catch (error) {
    console.error('Compumarts scrape failed:', error)
    process.exitCode = 1
  }
}
