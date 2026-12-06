import { isSupportedProduct } from './productScope.js'

export function mergeStoreFeeds(existingListings, feeds) {
  const refreshedShops = new Set(feeds.map(({ shop }) => shop))
  return [
    ...existingListings.filter(({ shop }) => !refreshedShops.has(shop)).filter(isSupportedProduct),
    ...feeds.flatMap(({ products }) => products).filter(isSupportedProduct),
  ]
}
