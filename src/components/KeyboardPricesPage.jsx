import { useMemo, useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'
import { groupListingsByModel } from '../utils/listingModels'
import { translate } from '../utils/translations'

export default function KeyboardPricesPage({
  query,
  onQueryChange,
  keyboards,
  onProductSelect,
  language,
  comparisonSelection,
  onToggleComparison,
}) {
  const t = (text) => translate(language, text)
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
    <section className="catalog keyboard-prices-page" aria-label={t('Keyboard price comparison')}>
      <div className="price-catalog-hero">
        <div className="price-catalog-copy">
          <p className="eyebrow">{t('DAWWAR KEYBOARD PRICE RADAR')}</p>
          <h1>{t('Find your')}<br /><em>{t('next keyboard.')}</em></h1>
          <p>{t('Search for a keyboard model to see available stores and compare prices side by side.')}</p>
        </div>
        <div className="price-catalog-board" aria-label={t('Keyboard price summary')}>
          <div><span>{t('Starting at')}</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>{t('Average price')}</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>{t('Magnetic models')}</span><strong>{magneticCount}</strong></div>
        </div>
        <label className="price-catalog-search">
          <Icon name="search" size={20} />
          <input
            aria-label={t('Search keyboards')}
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={t('Search keyboard, brand, switch or store')}
          />
        </label>
      </div>

      {!searchTerm ? (
        <div className="catalog-search-prompt">
          <span className="catalog-search-prompt-icon"><Icon name="search" size={22} /></span>
          <div>
            <strong>{t('Compare different keyboards')}</strong>
            <p>{t('Search for keyboards, add two different models to comparison, then compare their specs and prices.')}</p>
          </div>
        </div>
      ) : (
        <section className="catalog-search-section" aria-label={t('Keyboard search results')}>
          <div className="price-catalog-filter-bar">
            <div className="price-catalog-brand-pills" aria-label={t('Filter by keyboard brand')}>
              {brands.map((item) => (
                <button type="button" key={item} className={brand === item ? 'active' : ''} onClick={() => setBrand(item)}>{t(item)}</button>
              ))}
            </div>
            <div className="keyboard-filter-controls">
              <button
                type="button"
                className={`keyboard-magnetic-toggle${magneticOnly ? ' active' : ''}`}
                aria-pressed={magneticOnly}
                onClick={() => setMagneticOnly((current) => !current)}
              >
                {t('Magnetic switches')}
              </button>
              <select className="price-catalog-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label={t('Sort keyboard search results')}>
                <option value="lowest">{t('Lowest price')}</option>
                <option value="highest">{t('Highest price')}</option>
                <option value="saving">{t('Biggest saving')}</option>
              </select>
            </div>
          </div>

          <div className="catalog-search-heading">
            <div>
              <p className="eyebrow">{t(sortMode === 'lowest' ? 'LOWEST PRICE FIRST' : sortMode === 'highest' ? 'PREMIUM PICKS' : 'BEST SAVINGS')}</p>
              <h2>{searchResults.length} {t(searchResults.length === 1 ? 'model found' : 'models found')}</h2>
            </div>
          </div>

          {searchResults.length > 0 ? (
            <div className="catalog-search-results">
              {searchResults.map((group) => {
                const offerSummary = group.colors.length > 1
                  ? `${group.storeCount} ${t(group.storeCount === 1 ? 'store' : 'stores')} · ${t('Colors')}: ${group.colors.map(t).join(', ')}`
                  : `${group.storeCount} ${t(group.storeCount === 1 ? 'store' : 'stores')} · ${group.offers.length} ${t(group.offers.length === 1 ? 'offer' : 'offers')}`
                const image = group.offers.find((offer) => offer.image)?.image
                const isSelected = comparisonSelection.some((product) => product.compareKey === group.key)

                return (
                  <article
                    className={`catalog-search-result${isSelected ? ' is-comparison-selected' : ''}`}
                    key={group.key}
                  >
                    <button
                      type="button"
                      className="catalog-search-result-main"
                      aria-label={`${t('Compare store prices for')} ${group.title}`}
                      onClick={() => onProductSelect(group.offers[0])}
                    >
                      <span className="catalog-search-result-image">
                        <ProductImage src={image} alt="" fallbackSrc="/keyboard-placeholder.svg" />
                      </span>
                      <span className="catalog-search-result-info">
                        <small>{group.brand}{group.offers.some((offer) => offer.isMagnetic) ? ` · ${t('Magnetic switches')}` : ''}</small>
                        <strong>{group.title}</strong>
                        <span>{offerSummary}</span>
                      </span>
                      <span className="catalog-search-result-price">
                        <small>{t('From')}</small>
                        <strong>{group.offers[0].currency ?? 'EGP'} {group.offers[0].price.toLocaleString('en-US')}</strong>
                        <span>{t('View prices')} <Icon name="arrow" size={15} /></span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`catalog-compare-select${isSelected ? ' selected' : ''}`}
                      aria-pressed={isSelected}
                      disabled={comparisonSelection.length === 2 && !isSelected}
                      onClick={() => onToggleComparison(group.offers[0])}
                    >
                      <Icon name="compare" size={16} />
                      <span>{t(isSelected ? 'Selected for comparison' : 'Add to comparison')}</span>
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="price-catalog-empty">
              <strong>{t('No keyboards found')}</strong>
              <p>{t('Try a different model, brand, switch type, or store name.')}</p>
              <button type="button" onClick={() => {
                setBrand('All')
                setMagneticOnly(false)
                onQueryChange('')
              }}>
                {t('Clear search')}
              </button>
            </div>
          )}
        </section>
      )}
    </section>
  )
}
