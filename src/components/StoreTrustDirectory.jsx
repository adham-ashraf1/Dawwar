import Icon from './Icon'

export default function StoreTrustDirectory({ stores, products, query, onQueryChange }) {
  const filteredStores = stores.filter((store) =>
    store.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <section className="store-directory" aria-label="Store trust directory">
      <div className="trust-directory-hero">
        <div className="trust-hero-copy">
          <p className="eyebrow">SHOP WITH MORE CONFIDENCE</p>
          <h1>Know the store.<br /><em>Shop smarter.</em></h1>
          <p>Explore the retailers behind Dawwar listings and see what is currently tracked before you open another tab.</p>
        </div>
        <div className="trust-score-board" aria-label="Directory summary">
          <div className="trust-score-main"><span>Retailers</span><strong>{stores.length}</strong><small>Listed on Dawwar</small></div>
          <div><span>Listings</span><strong>{products.length}</strong></div>
          <div><span>Reviewed</span><strong>0</strong></div>
        </div>
      </div>

      <div className="directory-toolbar">
        <div><p className="eyebrow">DAWWAR STORE INDEX</p><h2>Explore retailers</h2></div>
        <label className="directory-search">
          <Icon name="search" size={19} />
          <input aria-label="Search stores" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search a store name" />
        </label>
      </div>

      {filteredStores.length > 0 ? (
        <div className="store-cards">
          {filteredStores.map((store, index) => (
            <article className="store-card" key={store.name}>
              <div className="store-card-top">
                <div className="store-mark" aria-hidden="true">{store.name.slice(0, 1)}</div>
                <span className="store-rank">#{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="store-details">
                <p className="store-label">PERIPHERAL RETAILER</p>
                <h3>{store.name}</h3>
                <p>{store.products} {store.products === 1 ? 'listing' : 'listings'} currently tracked</p>
              </div>
              <div className="store-card-bottom">
                <div className="store-status"><span className="status-indicator" /><span>Not yet reviewed</span></div>
                {store.website ? (
                  <a className="store-visit" href={store.website} target="_blank" rel="noreferrer">Visit store <Icon name="arrow" size={17} /></a>
                ) : <span className="store-no-link">Website unavailable</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="directory-empty"><strong>No stores found</strong><p>Try another store name.</p><button type="button" onClick={() => onQueryChange('')}>Clear search</button></div>
      )}

      <div className="directory-disclaimer">
        <strong>Before you buy</strong>
        <p>Listings do not mean Dawwar verifies or endorses a retailer. Check delivery, warranty, payment, and return terms directly with the store.</p>
      </div>
    </section>
  )
}
