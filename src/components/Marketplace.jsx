import Icon from './Icon'
import ProductImage from './ProductImage'

export default function Marketplace({ products, stores, mice, query, category, sortAscending, visibleProducts, onQueryChange, onCategoryChange, onSortToggle, onNavigate }) {
  return (
    <section className="marketplace">
      <div className="marketplace-hero">
        <div className="hero-main">
          <p className="eyebrow">EGYPT'S GEAR PRICE INDEX</p>
          <h1>Good gear.<br /><em>Better prices.</em></h1>
          <p className="hero-subtitle">Compare gaming peripherals from stores across Egypt in one place.</p>
          <div className="market-search"><Icon name="search" size={20} /><input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search products, brands or stores" /></div>
          <div className="hero-metrics"><div><strong>{products.length}</strong><span>Live listings</span></div><div><strong>{stores.length}</strong><span>Verified shops</span></div><div><strong>24h</strong><span>Price updates</span></div></div>
        </div>
        <div className="hero-feature">
          {mice[0] && <><div className="feature-copy"><span>EDITOR'S PICK</span><h2>{mice[0].brand}</h2><p>{mice[0].name}</p><strong>EGP {mice[0].price.toLocaleString('en-US')}</strong></div><ProductImage src={mice[0].image} alt={mice[0].name} /></>}
        </div>
      </div>

      <div className="market-toolbar">
        <div className="category-pills">{['All', 'Mice'].map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => onCategoryChange(item)}>{item}</button>)}</div>
        <button className="sort-button" onClick={onSortToggle} aria-label="Toggle price sort">{sortAscending ? 'Lowest price' : 'Highest price'} <Icon name="chevron" size={16} /></button>
      </div>

      <div className="market-heading"><div><p className="eyebrow">COMPARE THE MARKET</p><h2>Popular right now</h2></div><button onClick={() => onNavigate('Mouse Prices')}>View all mice <Icon name="arrow" size={17} /></button></div>

      <div className="market-grid">
        {visibleProducts.filter((product) => `${product.name} ${product.brand ?? ''} ${product.shop}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8).map((product, index) => (
          <article className="market-card" key={product.id}><div className="market-card-image"><span className="market-rank">0{index + 1}</span><ProductImage src={product.image} alt={product.name} /><span className="market-badge">{product.badge}</span></div><div className="market-card-copy"><p>{product.brand} · {product.color}</p><h3>{product.name}</h3><div className="market-card-footer"><div><span>From</span><strong>EGP {product.price.toLocaleString('en-US')}</strong></div><a href={product.productUrl} target="_blank" rel="noreferrer" aria-label={`View ${product.name}`}><Icon name="arrow" size={18} /></a></div></div></article>
        ))}
      </div>
    </section>
  )
}
