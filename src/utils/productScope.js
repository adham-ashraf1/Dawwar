const SUPPORTED_BRANDS = new Set(['vxe', 'atk', 'redragon', 'attack shark', 'ajazz'])
const NON_GAMING_PRODUCT = /\b(?:office|vertical|combo|accessor(?:y|ies)|receiver|cable|keycap|switch puller|mouse pad)\b/i
const GAMES_WORLD_EXCLUDED_BRAND = /\b(?:logitech|fantech)\b/i
const GAMES_WORLD_ACCESSORY = /\b(?:mouse\s*pad|mousepad|mouse\s*mat|mousemat|desk\s*mat|key\s*caps?|keyboard\s*(?:cover|case|stand|accessor(?:y|ies))|mouse\s*(?:skates?|feet|bungee|stand|accessor(?:y|ies))|wrist\s*rest|switch\s*puller|dust\s*brush|cleaning\s*(?:kit|brush|tool))\b/i

function hasGamingMouseFeatures(name) {
  const dpi = name.match(/\b(\d{1,2},\d{3}|\d{4,5})\s*dpi\b/i)
  return /\b(?:gaming|rgb|lightweight|polling(?: rate)?|paw\d{3,4})\b/i.test(name)
    || (dpi !== null && Number(dpi[1].replace(',', '')) >= 8000)
}

export function isSupportedProduct(product) {
  if (!product) return false
  if (!['Mice', 'Keyboards'].includes(product.category) || typeof product.name !== 'string') return false

  if (product.shop === 'Games World Egypt') {
    return !GAMES_WORLD_EXCLUDED_BRAND.test(`${product.brand ?? ''} ${product.name}`.trim())
      && !GAMES_WORLD_ACCESSORY.test(product.name)
  }

  if (!SUPPORTED_BRANDS.has(String(product.brand ?? '').trim().toLowerCase())) return false
  if (NON_GAMING_PRODUCT.test(product.name)) return false

  if (product.category === 'Mice') return hasGamingMouseFeatures(product.name)
  return /\b(?:gaming|rgb|mechanical|magnetic|rapid trigger|hall effect)\b/i.test(product.name)
}
