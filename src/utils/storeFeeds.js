export function mergeStoreFeeds(existingListings, feeds) {
  const refreshedShops = new Set(feeds.map(({ shop }) => shop))
  return [
    ...existingListings.filter(({ shop }) => !refreshedShops.has(shop)),
    ...feeds.flatMap(({ products }) => products),
  ]
}
