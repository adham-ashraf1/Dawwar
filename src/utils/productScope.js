const SUPPORTED_BRANDS = new Set(['vxe', 'atk', 'redragon', 'attack shark', 'ajazz'])
const NON_GAMING_PRODUCT = /\b(?:office|vertical|combo|accessor(?:y|ies)|receiver|cable|keycap|switch puller|mouse pad)\b/i

function hasGamingMouseFeatures(name) {
  const dpi = name.match(/\b(\d{1,2},\d{3}|\d{4,5})\s*dpi\b/i)
  return /\b(?:gaming|rgb|lightweight|polling(?: rate)?|paw\d{3,4})\b/i.test(name)
    || (dpi !== null && Number(dpi[1].replace(',', '')) >= 8000)
}

export function isSupportedProduct(product) {
  if (!product || !SUPPORTED_BRANDS.has(String(product.brand ?? '').trim().toLowerCase())) return false
  if (!['Mice', 'Keyboards'].includes(product.category) || typeof product.name !== 'string') return false
  if (NON_GAMING_PRODUCT.test(product.name)) return false

  if (product.category === 'Mice') return hasGamingMouseFeatures(product.name)
  return /\b(?:gaming|rgb|mechanical|magnetic|rapid trigger|hall effect)\b/i.test(product.name)
}
