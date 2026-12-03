import assert from 'node:assert/strict'
import test from 'node:test'
import { loadStoreFeeds } from './loadStoreFeeds.js'

test('loads both store feeds from the configured Pages base path', async () => {
  const requestedUrls = []
  const fetchImpl = async (url) => {
    requestedUrls.push(url)
    const shop = url.includes('hardwareMarket') ? 'HardwareMarket' : 'Compumarts'
    return new Response(JSON.stringify({ shop, fetchedAt: '2026-12-03T00:00:00.000Z', products: [] }))
  }

  const feeds = await loadStoreFeeds(fetchImpl, '/Dawwar/')

  assert.deepEqual(requestedUrls, [
    '/Dawwar/data/hardwareMarket.json',
    '/Dawwar/data/compumarts.json',
  ])
  assert.deepEqual(feeds.map(({ shop }) => shop), ['HardwareMarket', 'Compumarts'])
})

test('reports an unavailable feed instead of silently accepting it', async () => {
  const fetchImpl = async () => new Response('', { status: 503 })

  await assert.rejects(
    loadStoreFeeds(fetchImpl, '/'),
    /Could not load HardwareMarket feed \(HTTP 503\)/,
  )
})
