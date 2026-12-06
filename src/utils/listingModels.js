const modelQualifiers = new Set(['pro', 'ultra', 'se', 'se+', 'v2', 'v3', 'plus', 'max', 'mini', 'mini+', 'apex', 'nl', 'mc', 'he', 'rapid', 'trigger'])

export function getListingModelKey(product) {
  const brandTokens = (product.brand ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  const nameTokens = product.name.toLowerCase().replace(/[^a-z0-9+]+/g, ' ').trim().split(/\s+/)
  const startsWithBrand = brandTokens.every((token, index) => nameTokens[index] === token)
  const modelTokens = startsWithBrand
    ? nameTokens.slice(brandTokens.length)
    : nameTokens.filter((token) => !brandTokens.includes(token))
  const modelIndex = modelTokens.findIndex((token) => /^[a-z]+\d+[a-z]*$/.test(token))

  if (modelIndex < 0) {
    return `${brandTokens.join(' ')}:${modelTokens.slice(0, 2).join(' ')}`
  }

  const model = [modelTokens[modelIndex]]
  for (let index = modelIndex + 1; index < modelTokens.length && modelQualifiers.has(modelTokens[index]); index += 1) {
    model.push(modelTokens[index])
  }

  return `${brandTokens.join(' ')}:${model.join(' ')}`
}

export function groupListingsByModel(listings) {
  const groups = new Map()
  for (const product of listings) {
    const key = getListingModelKey(product)
    const offers = groups.get(key) ?? []
    offers.push(product)
    groups.set(key, offers)
  }

  return [...groups.entries()].map(([key, products]) => {
    const offers = [...new Map(products.map((product) => [
      `${product.shop}|${product.productUrl}|${product.price}`,
      product,
    ])).values()].sort((first, second) => first.price - second.price)
    const colorOptions = new Map()
    for (const offer of offers) {
      if (typeof offer.color !== 'string' || !offer.color.trim()) continue
      const color = offer.color.trim()
      colorOptions.set(color.toLowerCase(), color)
    }
    const colors = [...colorOptions.values()].sort((first, second) => first.localeCompare(second))

    return {
      key,
      title: [...offers].sort((first, second) => first.name.length - second.name.length)[0].name,
      brand: offers[0].brand,
      offers,
      colors,
      storeCount: new Set(offers.map((offer) => offer.shop)).size,
    }
  }).sort((first, second) => first.offers[0].price - second.offers[0].price)
}
