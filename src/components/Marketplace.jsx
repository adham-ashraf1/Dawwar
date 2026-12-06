import Icon from './Icon'
import { translate } from '../utils/translations'

export default function Marketplace({ liveListingCount, stores, onNavigate, language }) {
  const t = (text) => translate(language, text)

  return (
    <section className="marketplace">
      <div className="marketplace-hero">
        <div className="hero-main">
          <p className="eyebrow">{t("EGYPT'S GAMING GEAR PRICE GUIDE")}</p>
          <h1>{t('Good gear.')}<br /><em>{t('Better choices.')}</em></h1>
          <p className="hero-subtitle">{t('Dawwar brings local gaming gear listings together, so you can compare store prices and decide where to shop.')}</p>
          <div className="hero-actions">
            <button type="button" className="hero-cta hero-cta-primary" onClick={() => onNavigate('Mouse Prices')}>
              {t('Compare mice')} <Icon name="arrow" size={17} />
            </button>
            <button type="button" className="hero-cta hero-cta-secondary" onClick={() => onNavigate('Keyboard Prices')}>
              {t('Explore keyboards')} <Icon name="arrow" size={17} />
            </button>
          </div>
          <div className="hero-metrics">
            <div><strong>{liveListingCount}</strong><span>{t('Listings collected')}</span></div>
            <div><strong>{stores.length}</strong><span>{t('Local stores')}</span></div>
            <div><strong>2</strong><span>{t('Gear categories')}</span></div>
          </div>
        </div>
        <div className="hero-feature">
          <div className="feature-editorial-head">
            <p className="feature-overline">{t('THE DAWWAR WAY')} <span>01 — 03</span></p>
            <h2>{t('From search')}<br />{t('to smart choice.')}</h2>
          </div>
          <ol className="feature-journey">
            <li><span>01</span><div><strong>{t('Find your gear')}</strong><small>{t('Search the mouse or keyboard catalog')}</small></div></li>
            <li><span>02</span><div><strong>{t('Compare store prices')}</strong><small>{t('Review matching offers side by side')}</small></div></li>
            <li><span>03</span><div><strong>{t('Choose where to shop')}</strong><small>{t('Open the retailer listing directly')}</small></div></li>
          </ol>
          <p className="feature-panel-note"><span />{t('Independent price discovery for local shoppers')}</p>
        </div>
      </div>

      <section className="home-intro" aria-labelledby="home-intro-title">
        <div className="home-intro-copy">
          <p className="eyebrow">{t('EXPLORE DAWWAR')}</p>
          <h2 id="home-intro-title">{t('Everything you need to choose with confidence.')}</h2>
          <p>{t('Start with the gear you are shopping for, compare available prices, then visit the store that suits you. Dawwar helps you explore; purchases happen directly with retailers.')}</p>
        </div>
        <div className="home-intro-points">
          <article>
            <span>01</span>
            <h3>{t('Mouse prices')}</h3>
            <p>{t('Find a model and see its offers across local stores.')}</p>
            <button type="button" className="home-explore-link" onClick={() => onNavigate('Mouse Prices')}>{t('Browse mice')} <Icon name="arrow" size={15} /></button>
          </article>
          <article>
            <span>02</span>
            <h3>{t('Keyboard prices')}</h3>
            <p>{t('Search keyboards, including magnetic switch models.')}</p>
            <button type="button" className="home-explore-link" onClick={() => onNavigate('Keyboard Prices')}>{t('Browse keyboards')} <Icon name="arrow" size={15} /></button>
          </article>
          <article>
            <span>03</span>
            <h3>{t('Store directory')}</h3>
            <p>{t('See which retailers have listings in the comparison.')}</p>
            <button type="button" className="home-explore-link" onClick={() => onNavigate('Store Trust Directory')}>{t('Explore stores')} <Icon name="arrow" size={15} /></button>
          </article>
        </div>
      </section>
    </section>
  )
}
