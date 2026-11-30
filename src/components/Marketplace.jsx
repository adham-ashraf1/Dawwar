import { useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'
import ProductCompareDialog from './ProductCompareDialog'

export default function Marketplace({ liveListingCount, stores, mice, query, category, sortAscending, visibleProducts, onQueryChange, onCategoryChange, onSortToggle, onNavigate, onProductSelect }) {
  const [comparisonProducts, setComparisonProducts] = useState([])
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const searchTerm = query.trim().toLowerCase()
  const matchingProducts = visibleProducts.filter((product) =>
    `${product.name} ${product.brand ?? ''} ${product.color ?? ''} ${product.shop}`.toLowerCase().includes(searchTerm))
  const displayedProducts = searchTerm ? matchingProducts : matchingProducts.slice(0, 8)

  const toggleComparison = (product) => {
    setComparisonProducts((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current.filter((item) => item.id !== product.id)
      }
      if (current.length === 2) return current
      return [...current, product]
    })
  }

  return (
    <section className="marketplace">
      <div className="marketplace-hero">
        <div className="hero-main">
          <p className="eyebrow">EGYPT'S GEAR PRICE INDEX</p>
          <h1>Good gear.<br /><em>Better prices.</em></h1>
          <p className="hero-subtitle">Compare gaming peripherals from stores across Egypt in one place.</p>
          <label className="market-search"><Icon name="search" size={20} /><input aria-label="Search products, brands or stores" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search products, brands or stores" /></label>
          <div className="hero-metrics"><div><strong>{liveListingCount}</strong><span>Live listings</span></div><div><strong>{stores.length}</strong><span>Verified shops</span></div><div><strong>24h</strong><span>Price updates</span></div></div>
        </div>
        <div className="hero-feature">
          {mice[0] && <><div className="feature-copy"><span>EDITOR'S PICK</span><h2>{mice[0].brand}</h2><p>{mice[0].name}</p><strong>EGP {mice[0].price.toLocaleString('en-US')}</strong></div><ProductImage src={mice[0].image} alt={mice[0].name} /></>}
        </div>
      </div>

      <div className="market-toolbar">
        <div className="category-pills">{['All', 'Mice'].map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => onCategoryChange(item)}>{item}</button>)}</div>
        <button className="sort-button" onClick={onSortToggle} aria-label="Toggle price sort">{sortAscending ? 'Lowest price' : 'Highest price'} <Icon name="chevron" size={16} /></button>
      </div>

      <div className="market-heading"><div><p className="eyebrow">COMPARE THE MARKET</p><h2>{searchTerm ? 'Search results' : 'Popular right now'}</h2>{searchTerm && <p>{matchingProducts.length} {matchingProducts.length === 1 ? 'result' : 'results'} found</p>}</div><button onClick={() => onNavigate('Mouse Prices')}>View all mice <Icon name="arrow" size={17} /></button></div>

      <div className="market-grid">
        {displayedProducts.map((product, index) => (
          <article className="market-card" key={product.id}>
            <button type="button" className="market-card-image-trigger" aria-label={`View details for ${product.name}`} onClick={() => onProductSelect(product)}>
              <div className="market-card-image"><span className="market-rank">0{index + 1}</span><ProductImage src={product.image} alt="" /><span className="market-badge">{product.badge}</span></div>
            </button>
            <div className="market-card-copy">
              <p>{product.brand} · {product.color}</p>
              <h3><button type="button" className="market-product-name" onClick={() => onProductSelect(product)}>{product.name}</button></h3>
              <div className="market-card-footer"><div><span>From</span><strong>EGP {product.price.toLocaleString('en-US')}</strong></div><a href={product.productUrl} target="_blank" rel="noreferrer" aria-label={`View ${product.name} at ${product.shop}`}><Icon name="arrow" size={18} /></a></div>
              <button
                type="button"
                className={`market-compare-toggle${comparisonProducts.some((item) => item.id === product.id) ? ' selected' : ''}`}
                aria-pressed={comparisonProducts.some((item) => item.id === product.id)}
                disabled={comparisonProducts.length === 2 && !comparisonProducts.some((item) => item.id === product.id)}
                onClick={() => toggleComparison(product)}
              >
                {comparisonProducts.some((item) => item.id === product.id) ? 'Remove from compare' : 'Add to compare'}
              </button>
            </div>
          </article>
        ))}
        {displayedProducts.length === 0 && <p className="market-empty" role="status">No products found. Try another product, brand, color, or store.</p>}
      </div>
      {comparisonProducts.length > 0 && (
        <div className="compare-selection-bar" role="region" aria-label="Product comparison selection">
          <div className="compare-selection-copy">
            <strong>{comparisonProducts.length} of 2 models selected</strong>
            <span>{comparisonProducts.length === 2 ? 'Remove one model to choose another.' : 'Choose one more model to compare.'}</span>
          </div>
          <div className="compare-selection-products">
            {comparisonProducts.map((product) => (
              <button
                type="button"
                key={product.id}
                title={`Remove ${product.name} from comparison`}
                aria-label={`Remove ${product.name} from comparison`}
                onClick={() => toggleComparison(product)}
              >
                <span aria-hidden="true">×</span>{product.brand && product.color ? `${product.brand} · ${product.color}` : product.name}
              </button>
            ))}
          </div>
          <div className="compare-selection-actions">
            <button type="button" className="compare-clear" onClick={() => setComparisonProducts([])}>Clear</button>
            <button type="button" className="compare-open" disabled={comparisonProducts.length !== 2} onClick={() => setComparisonOpen(true)}>Compare models</button>
          </div>
        </div>
      )}
      <ProductCompareDialog
        products={comparisonProducts}
        open={comparisonOpen}
        onClose={() => setComparisonOpen(false)}
      />
    </section>
  )
}
