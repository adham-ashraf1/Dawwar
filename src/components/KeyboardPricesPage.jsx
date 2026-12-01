import { useMemo, useState } from 'react'
import Icon from './Icon'
import { groupListingsByModel } from '../utils/listingModels'

export default function KeyboardPricesPage({ query, onQueryChange, keyboards, onProductSelect }) {
  const [brand, setBrand] = useState('All')
  const [magneticOnly, setMagneticOnly] = useState(false)
  const [sortMode, setSortMode] = useState('lowest')
  const brands = useMemo(() => ['All', ...new Set(keyboards.map((product) => product.brand).filter(Boolean))], [keyboards])
  const keyboardGroups = useMemo(() => groupListingsByModel(keyboards), [keyboards])
  const searchTerm = query.trim().toLowerCase()

  const searchResults = useMemo(() => {
    if (!searchTerm) return []

    return keyboardGroups
      .filter((group) => (brand === 'All' || group.brand === brand)
        && (!magneticOnly || group.offers.some((offer) => offer.isMagnetic))
        && group.offers.some((offer) => (
          `${offer.name} ${offer.brand ?? ''} ${offer.color ?? ''} ${offer.switchType ?? ''} ${offer.shop}`.toLowerCase().includes(searchTerm)
        )))
      .sort((first, second) => {
        if (sortMode === 'highest') {
          return second.offers[second.offers.length - 1].price - first.offers[first.offers.length - 1].price
        }
        if (sortMode === 'saving') {
          const firstSaving = Math.max(...first.offers.map((offer) => (offer.oldPrice ?? offer.price) - offer.price))
          const secondSaving = Math.max(...second.offers.map((offer) => (offer.oldPrice ?? offer.price) - offer.price))
          return secondSaving - firstSaving
        }
        return first.offers[0].price - second.offers[0].price
      })
  }, [brand, keyboardGroups, magneticOnly, searchTerm, sortMode])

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
          <p>Search for a keyboard model to see available stores and compare prices side by side.</p>
        </div>
        <div className="price-catalog-board" aria-label="Keyboard price summary">
          <div><span>Starting at</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>Average price</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>Magnetic models</span><strong>{magneticCount}</strong></div>
        </div>
        <label className="price-catalog-search">
          <Icon name="search" size={20} />
          <input
            aria-label="Search keyboards"
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search keyboard, brand, switch or store"
          />
        </label>
      </div>

      {!searchTerm ? (
        <div className="catalog-search-prompt">
          <span className="catalog-search-prompt-icon"><Icon name="search" size={22} /></span>
          <div>
            <strong>Search to compare keyboard prices</strong>
            <p>Type a model, brand, switch type, or store name to find matching keyboards.</p>
          </div>
        </div>
      ) : (
        <section className="catalog-search-section" aria-label="Keyboard search results">
          <div className="price-catalog-filter-bar">
            <div className="price-catalog-brand-pills" aria-label="Filter by keyboard brand">
              {brands.map((item) => (
                <button type="button" key={item} className={brand === item ? 'active' : ''} onClick={() => setBrand(item)}>{item}</button>
              ))}
            </div>
            <div className="keyboard-filter-controls">
              <button
                type="button"
                className={`keyboard-magnetic-toggle${magneticOnly ? ' active' : ''}`}
                aria-pressed={magneticOnly}
                onClick={() => setMagneticOnly((current) => !current)}
              >
                Magnetic switches
              </button>
              <select className="price-catalog-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label="Sort keyboard search results">
                <option value="lowest">Lowest price</option>
                <option value="highest">Highest price</option>
                <option value="saving">Biggest saving</option>
              </select>
            </div>
          </div>

          <div className="catalog-search-heading">
            <div>
              <p className="eyebrow">{sortMode === 'lowest' ? 'LOWEST PRICE FIRST' : sortMode === 'highest' ? 'PREMIUM PICKS' : 'BEST SAVINGS'}</p>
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
                    <small>{group.brand}{group.offers.some((offer) => offer.isMagnetic) ? ' · Magnetic switches' : ''}</small>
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
              <strong>No keyboards found</strong>
              <p>Try a different model, brand, switch type, or store name.</p>
              <button type="button" onClick={() => {
                setBrand('All')
                setMagneticOnly(false)
                onQueryChange('')
              }}>
                Clear search
              </button>
            </div>
          )}
        </section>
      )}
    </section>
  )
}
