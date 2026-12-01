import { useMemo } from 'react'
import Icon from './Icon'
import { groupListingsByModel } from '../utils/listingModels'

export default function MousePricesPage({ query, onQueryChange, mice, onProductSelect }) {
  const searchTerm = query.trim().toLowerCase()

  const mouseGroups = useMemo(() => groupListingsByModel(mice), [mice])

  const searchResults = useMemo(() => {
    if (!searchTerm) return []

    return mouseGroups
      .filter((group) => group.offers.some((offer) => (
        `${offer.name} ${offer.brand ?? ''} ${offer.color ?? ''} ${offer.shop}`.toLowerCase().includes(searchTerm)
      )))
      .sort((first, second) => first.offers[0].price - second.offers[0].price)
  }, [mouseGroups, searchTerm])

  const lowestPrice = mice.length ? Math.min(...mice.map((product) => product.price)) : 0
  const averagePrice = mice.length ? Math.round(mice.reduce((total, product) => total + product.price, 0) / mice.length) : 0

  return (
    <section className="catalog mouse-prices-page" aria-label="Mouse price comparison">
      <div className="price-catalog-hero">
        <div className="price-catalog-copy">
          <p className="eyebrow">DAWWAR PRICE RADAR</p>
          <h1>Find your<br /><em>next mouse.</em></h1>
          <p>Search for a mouse model to see every available store and compare prices side by side.</p>
        </div>
        <div className="price-catalog-board" aria-label="Mouse price summary">
          <div><span>Starting at</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>Average price</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>Listings live</span><strong>{mice.length}</strong></div>
        </div>
        <label className="price-catalog-search">
          <Icon name="search" size={20} />
          <input
            aria-label="Search mice"
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search mouse, brand or store"
          />
        </label>
      </div>

      {!searchTerm ? (
        <div className="catalog-search-prompt">
          <span className="catalog-search-prompt-icon"><Icon name="search" size={22} /></span>
          <div>
            <strong>Search to compare mouse prices</strong>
            <p>Type a model, brand, or store name to find matching mice.</p>
          </div>
        </div>
      ) : (
        <section className="catalog-search-section" aria-label="Mouse search results">
          <div className="catalog-search-heading">
            <div>
              <p className="eyebrow">MATCHING MODELS</p>
              <h2>{searchResults.length} {searchResults.length === 1 ? 'model' : 'models'} found</h2>
            </div>
          </div>

          {searchResults.length > 0 ? (
            <div className="catalog-search-results">
              {searchResults.map((group) => (
                <button
                  type="button"
                  className="catalog-search-result"
                  key={group.key}
                  aria-label={`Compare store prices for ${group.title}`}
                  onClick={() => onProductSelect(group.offers[0])}
                >
                  <span className="catalog-search-result-info">
                    <small>{group.brand}</small>
                    <strong>{group.title}</strong>
                    <span>{group.storeCount} {group.storeCount === 1 ? 'store' : 'stores'} · {group.offers.length} {group.offers.length === 1 ? 'offer' : 'offers'}</span>
                  </span>
                  <span className="catalog-search-result-price">
                    <small>From</small>
                    <strong>{group.offers[0].currency ?? 'EGP'} {group.offers[0].price.toLocaleString('en-US')}</strong>
                    <span>View prices <Icon name="arrow" size={15} /></span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="price-catalog-empty">
              <strong>No mice found</strong>
              <p>Try a different model, brand, or store name.</p>
              <button type="button" onClick={() => onQueryChange('')}>Clear search</button>
            </div>
          )}
        </section>
      )}
    </section>
  )
}
