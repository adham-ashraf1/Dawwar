import Icon from './Icon'
import { translate } from '../utils/translations'

export default function StoreTrustDirectory({ stores, products, query, onQueryChange, language }) {
  const t = (text) => translate(language, text)
  const filteredStores = stores.filter((store) =>
    store.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <section className="store-directory" aria-label={t('Store Trust Directory')}>
      <div className="trust-directory-hero">
        <div className="trust-hero-copy">
          <p className="eyebrow">{t('SHOP WITH MORE CONFIDENCE')}</p>
          <h1>{t('Know the store.')}<br /><em>{t('Shop smarter.')}</em></h1>
          <p>{t('Explore the retailers behind Dawwar listings and see what is currently tracked before you open another tab.')}</p>
        </div>
        <div className="trust-score-board" aria-label={t('Directory summary')}>
          <div className="trust-score-main"><span>{t('Retailers')}</span><strong>{stores.length}</strong><small>{t('Listed on Dawwar')}</small></div>
          <div><span>{t('Listings')}</span><strong>{products.length}</strong></div>
          <div><span>{t('Reviewed')}</span><strong>0</strong></div>
        </div>
      </div>

      <div className="directory-toolbar">
        <div><p className="eyebrow">{t('DAWWAR STORE INDEX')}</p><h2>{t('Explore retailers')}</h2></div>
        <label className="directory-search">
          <Icon name="search" size={19} />
          <input aria-label={t('Search stores')} value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={t('Search a store name')} />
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
                <p className="store-label">{t('PERIPHERAL RETAILER')}</p>
                <h3>{store.name}</h3>
                <p>{store.products} {t(store.products === 1 ? 'listing' : 'listings')} {t('currently tracked')}</p>
              </div>
              <div className="store-card-bottom">
                <div className="store-status"><span className="status-indicator" /><span>{t('Not yet reviewed')}</span></div>
                {store.website ? (
                  <a className="store-visit" href={store.website} target="_blank" rel="noreferrer">{t('Visit store')} <Icon name="arrow" size={17} /></a>
                ) : <span className="store-no-link">{t('Website unavailable')}</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="directory-empty"><strong>{t('No stores found')}</strong><p>{t('Try another store name.')}</p><button type="button" onClick={() => onQueryChange('')}>{t('Clear search')}</button></div>
      )}

      <div className="directory-disclaimer">
        <strong>{t('Before you buy')}</strong>
        <p>{t('Listings do not mean Dawwar verifies or endorses a retailer. Check delivery, warranty, payment, and return terms directly with the store.')}</p>
      </div>
    </section>
  )
}
