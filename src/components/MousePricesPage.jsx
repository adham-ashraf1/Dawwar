import { useMemo, useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'

export default function MousePricesPage({ query, onQueryChange, mice }) {
  const [brand, setBrand] = useState('All')
  const [sortMode, setSortMode] = useState('lowest')
  const brands = useMemo(() => ['All', ...new Set(mice.map((product) => product.brand).filter(Boolean))], [mice])

  const visibleMice = mice.filter((product) => {
    const searchText = `${product.name} ${product.brand ?? ''} ${product.color ?? ''}`.toLowerCase()
    return searchText.includes(query.toLowerCase()) && (brand === 'All' || product.brand === brand)
  }).sort((first, second) => {
    if (sortMode === 'highest') return second.price - first.price
    if (sortMode === 'saving') {
      return ((second.oldPrice || second.price) - second.price) - ((first.oldPrice || first.price) - first.price)
    }
    return first.price - second.price
  })

  const lowestPrice = mice.length ? Math.min(...mice.map((product) => product.price)) : 0
  const averagePrice = mice.length ? Math.round(mice.reduce((total, product) => total + product.price, 0) / mice.length) : 0

  return (
    <section className="catalog mouse-prices-page" aria-label="Mouse price comparison">
      <div className="mouse-prices-hero">
        <div className="mouse-prices-copy">
          <p className="eyebrow">DAWWAR PRICE RADAR</p>
          <h1>Find your<br /><em>next mouse.</em></h1>
          <p>Compare real listings, spot the best savings, and choose the right mouse for your setup.</p>
        </div>
        <div className="mouse-price-board" aria-label="Mouse price summary">
          <div><span>Starting at</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>Average price</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>Listings live</span><strong>{mice.length}</strong></div>
        </div>
        <label className="mouse-search"><Icon name="search" size={20} /><input aria-label="Search mice" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search mouse, brand or color" /></label>
      </div>

      <div className="mouse-filter-bar">
        <div className="mouse-brand-pills" aria-label="Filter by brand">
          {brands.slice(0, 8).map((item) => <button type="button" key={item} className={brand === item ? 'active' : ''} onClick={() => setBrand(item)}>{item}</button>)}
        </div>
        <select className="mouse-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label="Sort mouse listings">
          <option value="lowest">Lowest price</option><option value="highest">Highest price</option><option value="saving">Biggest saving</option>
        </select>
      </div>

      <div className="mouse-results-heading">
        <div><p className="eyebrow">{sortMode === 'lowest' ? 'LOWEST PRICE FIRST' : sortMode === 'highest' ? 'PREMIUM PICKS' : 'BEST SAVINGS'}</p><h2>{brand === 'All' ? 'All mice' : `${brand} mice`}</h2></div>
        <p>{visibleMice.length} {visibleMice.length === 1 ? 'mouse' : 'mice'} found</p>
      </div>

      {visibleMice.length > 0 ? (
        <div className="product-grid mouse-product-grid">
          {visibleMice.map((product, index) => {
            const saving = Math.max(0, (product.oldPrice || product.price) - product.price)
            return (
              <article className="product-card mouse-product-card" key={product.id}>
                <div className="product-image">
                  <span className="mouse-rank">#{String(index + 1).padStart(2, '0')}</span>
                  {saving > 0 && <span className="mouse-saving">Save EGP {saving.toLocaleString('en-US')}</span>}
                  <span className="badge">{product.badge}</span>
                  <ProductImage src={product.image} alt={product.name} />
                </div>
                <div className="product-info">
                  <p className="category">{product.brand ?? product.category}{product.color ? ` · ${product.color}` : ''}</p>
                  <h3>{product.name}</h3>
                  <div className="rating">{product.rating > 0 ? <><span>★★★★★</span><small>({product.reviews} reviews)</small></> : <small>No reviews yet</small>}</div>
                  <div className="mouse-price-row"><strong>{product.currency ?? 'EGP'} {product.price.toLocaleString('en-US')}</strong>{saving > 0 && <del>{product.currency ?? 'EGP'} {product.oldPrice.toLocaleString('en-US')}</del>}</div>
                  <a className="product-deal" href={product.productUrl} target="_blank" rel="noreferrer">View at {product.shop} <Icon name="arrow" size={16} /></a>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="catalog-empty mouse-empty"><strong>No mice found</strong><p>Try a different brand or clear your search.</p><button type="button" onClick={() => { onQueryChange(''); setBrand('All') }}>Reset filters</button></div>
      )}
    </section>
  )
}
