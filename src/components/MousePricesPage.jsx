import { useMemo } from 'react'
import Icon from './Icon'
import { groupListingsByModel } from '../utils/listingModels'
import { translate } from '../utils/translations'

export default function MousePricesPage({ query, onQueryChange, mice, onProductSelect, language }) {
  const t = (text) => translate(language, text)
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
    <section className="catalog mouse-prices-page" aria-label={t('Mouse price comparison')}>
      <div className="price-catalog-hero">
        <div className="price-catalog-copy">
          <p className="eyebrow">{t('DAWWAR PRICE RADAR')}</p>
          <h1>{t('Find your')}<br /><em>{t('next mouse.')}</em></h1>
          <p>{t('Search for a mouse model to see every available store and compare prices side by side.')}</p>
        </div>
        <div className="price-catalog-board" aria-label={t('Mouse price summary')}>
          <div><span>{t('Starting at')}</span><strong>EGP {lowestPrice.toLocaleString('en-US')}</strong></div>
          <div><span>{t('Average price')}</span><strong>EGP {averagePrice.toLocaleString('en-US')}</strong></div>
          <div><span>{t('Listings live')}</span><strong>{mice.length}</strong></div>
        </div>
        <label className="price-catalog-search">
          <Icon name="search" size={20} />
          <input
            aria-label={t('Search mice')}
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={t('Search mouse, brand or store')}
          />
        </label>
      </div>

      {!searchTerm ? (
        <div className="catalog-search-prompt">
          <span className="catalog-search-prompt-icon"><Icon name="search" size={22} /></span>
          <div>
            <strong>{t('Search to compare mouse prices')}</strong>
            <p>{t('Type a model, brand, or store name to find matching mice.')}</p>
          </div>
        </div>
      ) : (
        <section className="catalog-search-section" aria-label={t('Mouse search results')}>
          <div className="catalog-search-heading">
            <div>
              <p className="eyebrow">{t('MATCHING MODELS')}</p>
              <h2>{searchResults.length} {t(searchResults.length === 1 ? 'model found' : 'models found')}</h2>
            </div>
          </div>

          {searchResults.length > 0 ? (
            <div className="catalog-search-results">
              {searchResults.map((group) => {
                const specs = group.offers.find((offer) => Object.keys(offer.mouseSpecs ?? {}).length > 0)?.mouseSpecs
                const specSummary = [specs?.sensor, specs?.maxDpi, specs?.weight].filter(Boolean).join(' · ')
                const offerSummary = group.colors.length > 1
                  ? `${group.storeCount} ${t(group.storeCount === 1 ? 'store' : 'stores')} · ${t('Colors')}: ${group.colors.map(t).join(', ')}`
                  : `${group.storeCount} ${t(group.storeCount === 1 ? 'store' : 'stores')} · ${group.offers.length} ${t(group.offers.length === 1 ? 'offer' : 'offers')}`

                return (
                  <button
                    type="button"
                    className="catalog-search-result"
                    key={group.key}
                    aria-label={`${t('Compare store prices for')} ${group.title}`}
                    onClick={() => onProductSelect(group.offers[0])}
                  >
                    <span className="catalog-search-result-info">
                      <small>{group.brand}</small>
                      <strong>{group.title}</strong>
                      <span>{offerSummary}</span>
                      {specSummary && <span>{specSummary}</span>}
                    </span>
                    <span className="catalog-search-result-price">
                      <small>{t('From')}</small>
                      <strong>{group.offers[0].currency ?? 'EGP'} {group.offers[0].price.toLocaleString('en-US')}</strong>
                      <span>{t('View prices')} <Icon name="arrow" size={15} /></span>
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="price-catalog-empty">
              <strong>{t('No mice found')}</strong>
              <p>{t('Try a different model, brand, or store name.')}</p>
              <button type="button" onClick={() => onQueryChange('')}>{t('Clear search')}</button>
            </div>
          )}
        </section>
      )}
    </section>
  )
}
