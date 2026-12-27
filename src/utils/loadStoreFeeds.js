const FEEDS = [
  { file: 'hardwareMarket.json', shop: 'HardwareMarket' },
  { file: 'compumarts.json', shop: 'Compumarts' },
  { file: 'gamesWorld.json', shop: 'Games World Egypt' },
]

export async function loadStoreFeeds(fetchImpl = fetch, baseUrl = import.meta.env.BASE_URL) {
  return Promise.all(FEEDS.map(async ({ file, shop }) => {
    const response = await fetchImpl(`${baseUrl}data/${file}`, { cache: 'no-cache' })
    if (!response.ok) throw new Error(`Could not load ${shop} feed (HTTP ${response.status})`)

    const feed = await response.json()
    if (feed.shop !== shop || typeof feed.fetchedAt !== 'string' || !Array.isArray(feed.products)) {
      throw new Error(`${shop} feed has an invalid format`)
    }
    return feed
  }))
}
