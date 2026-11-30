import { useMemo, useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'

export default function KeyboardPricesPage({ query, onQueryChange, keyboards, onProductSelect }) {
  const [brand, setBrand] = useState('All')
  const [magneticOnly, setMagneticOnly] = useState(false)
  const [sortMode, setSortMode] = useState('lowest')
  const brands = useMemo(() => ['All', ...new Set(keyboards.map((product) => product.brand).filter(Boolean))], [keyboards])
  const searchTerm = query.trim().toLowerCase()

  const visibleKeyboards = keyboards.filter((product) => {
    const searchText = `${product.name} ${product.brand ?? ''} ${product.color ?? ''} ${product.switchType ?? ''}`.toLowerCase()
    return searchText.includes(searchTerm)
      && (brand === 'All' || product.brand === brand)
      && (!magneticOnly || product.isMagnetic)
  }).sort((first, second) => {
    if (sortMode === 'highest') return second.price - first.price
    if (sortMode === 'saving') {
      return ((second.oldPrice ?? second.price) - second.price) - ((first.oldPrice ?? first.price) - first.price)
    }
    return first.price - second.price
  })

  const lowestPrice = keyboards.length ? Math.min(...keyboards.map((product) => product.price)) : 0
  const averagePrice = keyboards.length
    ? Math.round(keyboards.reduce((total, product) => total + product.price, 0) / keyboards.length)
    : 0
  const magneticCount = keyboards.filter((product) => product.isMagnetic).length

  return (
    <section className="catalog keyboard-prices-page" aria-label="Keyboard price comparison">
      <div className="price-catalog-hero">
        <div className="price-catalog-copy">
          <p className="eyebrow">DAWWAR KEYBOARD PRICE RADAR</p>
          <h1>Find your<br /><em>next keyboard.</em></h1>
          <p>Compare mechanical and magnetic gaming keyboards from trusted stores.</p>
        </div>
        <div className="price-catalog-board" aria-label="Keyboard price summary">
          <div><span>Starting at</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>Average price</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>Magnetic models</span><strong>{magneticCount}</strong></div>
        </div>
        <label className="price-catalog-search">
          <Icon name="search" size={20} />
          <input aria-label="Search keyboards" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search keyboard, brand or switch" />
        </label>
      </div>

      <div className="price-catalog-filter-bar">
        <div className="price-catalog-brand-pills" aria-label="Filter by keyboard brand">
          {brands.map((item) => (
            <button type="button" key={item} className={brand === item ? 'active' : ''} onClick={() => setBrand(item)}>{item}</button>
          ))}
        </div>
        <div className="keyboard-filter-controls">
          <button type="button" className={`keyboard-magnetic-toggle${magneticOnly ? ' active' : ''}`} aria-pressed={magneticOnly} onClick={() => setMagneticOnly((current) => !current)}>
            Magnetic switches
          </button>
          <select className="price-catalog-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label="Sort keyboard listings">
            <option value="lowest">Lowest price</option>
            <option value="highest">Highest price</option>
            <option value="saving">Biggest saving</option>
          </select>
        </div>
      </div>

      <div className="price-catalog-results-heading">
        <div>
          <p className="eyebrow">{sortMode === 'lowest' ? 'LOWEST PRICE FIRST' : sortMode === 'highest' ? 'PREMIUM PICKS' : 'BEST SAVINGS'}</p>
          <h2>{brand === 'All' ? 'All keyboards' : `${brand} keyboards`}</h2>
        </div>
        <p>{visibleKeyboards.length} {visibleKeyboards.length === 1 ? 'keyboard' : 'keyboards'} found</p>
      </div>

      {visibleKeyboards.length > 0 ? (
        <div className="product-grid price-catalog-product-grid">
          {visibleKeyboards.map((product, index) => {
            const saving = Math.max(0, (product.oldPrice ?? product.price) - product.price)
            return (
              <article className="product-card price-catalog-product-card" key={product.id}>
                <button type="button" className="product-image-trigger" aria-label={`View details for ${product.name}`} onClick={() => onProductSelect(product)}>
                  <div className="product-image">
                    <span className="price-catalog-rank">#{String(index + 1).padStart(2, '0')}</span>
                    {saving > 0 && <span className="price-catalog-saving">Save EGP {saving.toLocaleString('en-US')}</span>}
                    <span className="badge">{product.badge}</span>
                    <ProductImage src={product.image} alt="" />
                  </div>
                </button>
                <div className="product-info">
                  <p className="category">{product.brand}{product.color ? ` · ${product.color}` : ''}</p>
                  <h3><button type="button" className="price-catalog-name" onClick={() => onProductSelect(product)}>{product.name}</button></h3>
                  {product.isMagnetic && <span className="keyboard-magnetic-label">Magnetic switches</span>}
                  <div className="rating">{product.rating > 0 ? <><span>★★★★★</span><small>({product.reviews} reviews)</small></> : <small>No reviews yet</small>}</div>
                  <div className="price-catalog-price-row">
                    <strong>{product.currency ?? 'EGP'} {product.price.toLocaleString('en-US')}</strong>
                    {saving > 0 && <del>{product.currency ?? 'EGP'} {product.oldPrice.toLocaleString('en-US')}</del>}
                  </div>
                  <a className="product-deal" href={product.productUrl} target="_blank" rel="noreferrer">View at {product.shop} <Icon name="arrow" size={16} /></a>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="price-catalog-empty">
          <strong>No keyboards found</strong>
          <p>Try a different search or clear the filters.</p>
          <button type="button" onClick={() => { onQueryChange(''); setBrand('All'); setMagneticOnly(false) }}>Reset filters</button>
        </div>
      )}
    </section>
  )
}
