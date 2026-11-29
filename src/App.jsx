import { useMemo, useRef, useState } from 'react'
import './App.css'
import products from './data/products.json'

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></>,
    heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/>,
    bag: <><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    arrow: <><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    chevron: <path d="m8 10 4 4 4-4"/>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

const navItems = [
  'Price Comparison',
  'Store Trust Directory',
  'Mouse Prices',
  'Keyboards Prices',
  'Community Scam Reports',
]
const curtainPanels = Array.from({ length: 8 }, (_, index) => index)

const stores = Object.values(products.reduce((directory, product) => {
  const store = directory[product.shop] ?? {
    name: product.shop,
    website: product.productUrl ? new URL(product.productUrl).origin : null,
    products: 0,
  }

  store.products += 1
  directory[product.shop] = store
  return directory
}, {}))

function StoreTrustDirectory({ query, onQueryChange }) {
  const filteredStores = stores.filter((store) => store.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <section className="store-directory">
      <div className="directory-intro">
        <p className="eyebrow">SHOP WITH MORE CONFIDENCE</p>
        <h1>Store trust<br/><em>directory.</em></h1>
        <p className="directory-description">
          Get to know the stores behind the prices. We’re building transparent profiles
          so you can make more informed shopping decisions.
        </p>
      </div>

      <div className="directory-stats" aria-label="Directory overview">
        <div><strong>{stores.length}</strong><span>Stores listed</span></div>
        <div><strong>{products.length}</strong><span>Listings tracked</span></div>
        <div><strong>Not reviewed</strong><span>Trust assessments</span></div>
      </div>

      <div className="directory-list">
        <div className="directory-heading">
          <div>
            <p className="eyebrow">OUR DIRECTORY</p>
            <h2>Stores in Dawwar</h2>
          </div>
          <label className="directory-search">
            <Icon name="search" size={19} />
            <input
              aria-label="Search stores"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search stores..."
            />
          </label>
        </div>

        {filteredStores.length > 0 ? (
          <div className="store-cards">
            {filteredStores.map((store) => (
              <article className="store-card" key={store.name}>
                <div className="store-mark" aria-hidden="true">{store.name.slice(0, 1)}</div>
                <div className="store-details">
                  <p className="store-label">PERIPHERAL RETAILER</p>
                  <h3>{store.name}</h3>
                  <p>{store.products} products currently listed on Dawwar.</p>
                </div>
                <div className="store-status">
                  <span className="status-indicator" />
                  <span>Not yet reviewed</span>
                </div>
                {store.website && (
                  <a className="store-visit" href={store.website} target="_blank" rel="noreferrer">
                    Visit store <Icon name="arrow" size={17} />
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="directory-empty">No stores match “{query}”. Try another search.</p>
        )}
        <p className="directory-note">
          Store trust reviews are not available yet. Dawwar does not currently verify or endorse listed stores.
        </p>
      </div>
    </section>
  )
}

function MousePricesPage({ query, onQueryChange, mice }) {
  const visibleMice = mice.filter((product) => {
    const searchText = `${product.name} ${product.brand ?? ''} ${product.color ?? ''}`.toLowerCase()
    return searchText.includes(query.toLowerCase())
  })

  return (
    <section className="catalog mouse-prices-page" aria-label="Mouse price comparison">
      <div className="mouse-prices-intro">
        <div>
          <p className="eyebrow">DAWWAR PRICE COMPARISON</p>
          <h1>Mouse prices</h1>
          <p>Compare every listed mouse, sorted from the lowest price to the highest.</p>
        </div>
        <label className="directory-search">
          <Icon name="search" size={19} />
          <input
            aria-label="Search mice"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search mice..."
          />
        </label>
      </div>

      <div className="section-heading mouse-results-heading">
        <div>
          <p className="eyebrow">LOWEST PRICE FIRST</p>
          <h2>All mice</h2>
        </div>
        <p className="sort-label">{visibleMice.length} {visibleMice.length === 1 ? 'mouse' : 'mice'} listed</p>
      </div>

      {visibleMice.length > 0 ? (
        <div className="product-grid">
          {visibleMice.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <span className="badge">{product.badge}</span>
                <img src={product.image} alt={product.name} loading="lazy" />
              </div>
              <div className="product-info">
                <p className="category">{product.brand ?? product.category}{product.color ? ` · ${product.color}` : ''}</p>
                <h3>{product.name}</h3>
                <div className="rating">
                  {product.rating > 0 ? (
                    <>
                      <span aria-label={`${product.rating} out of 5 stars`}>{product.rating === 5 ? '★★★★★' : `★ ${product.rating}`}</span>
                      <small>({product.reviews} reviews)</small>
                    </>
                  ) : (
                    <small>No reviews yet</small>
                  )}
                </div>
                <div className="price-row">
                  <div>
                    <strong>{product.currency ?? 'EGP'} {product.price.toLocaleString('en-US')}</strong>
                    {product.oldPrice > product.price && (
                      <del>{product.currency ?? 'EGP'} {product.oldPrice.toLocaleString('en-US')}</del>
                    )}
                  </div>
                </div>
                <a className="product-deal" href={product.productUrl} target="_blank" rel="noreferrer">
                  Buy at {product.shop} <Icon name="arrow" size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="catalog-empty">No mice match “{query}”. Try another search.</p>
      )}
    </section>
  )
}

export default function App() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [activeNav, setActiveNav] = useState(navItems[0])
  const [curtainStage, setCurtainStage] = useState('idle')
  const pendingNavigation = useRef(null)

  const mice = useMemo(() => products
    .filter((product) => product.category === 'Mice')
    .sort((first, second) => first.price - second.price), [])

  const applyNavigation = ({ page, resetHome }) => {
    setActiveNav(page)
    if (resetHome) {
      setCategory('All')
      setQuery('')
    } else if (page === 'Store Trust Directory' || page === 'Mouse Prices') {
      setQuery('')
    }
  }

  const navigateTo = (page, resetHome = false) => {
    if (pendingNavigation.current) return
    if (page === activeNav) {
      if (resetHome) applyNavigation({ page, resetHome })
      return
    }

    const navigation = { page, resetHome }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyNavigation(navigation)
      return
    }

    pendingNavigation.current = navigation
    setCurtainStage('closing')
  }

  const handleCurtainAnimationEnd = (event, panelIndex) => {
    if (event.target !== event.currentTarget || !event.animationName.startsWith('curtain-')) return

    if (curtainStage === 'closing' && panelIndex === curtainPanels.length - 1) {
      if (pendingNavigation.current) applyNavigation(pendingNavigation.current)
      setCurtainStage('opening')
    } else if (curtainStage === 'opening' && panelIndex === 0) {
      pendingNavigation.current = null
      setCurtainStage('idle')
    }
  }

  return (
    <div className="app">
      <header className="header">
        <button className="logo" aria-label="Go to home" onClick={() => navigateTo(navItems[0], true)}>D<span>.</span></button>
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item}
              className={activeNav === item ? 'active' : ''}
              onClick={() => navigateTo(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {activeNav === 'Store Trust Directory' ? (
          <StoreTrustDirectory query={query} onQueryChange={setQuery} />
        ) : activeNav === 'Mouse Prices' ? (
          <MousePricesPage query={query} onQueryChange={setQuery} mice={mice} />
        ) : (
          <>
            <section className="hero">
              <div className="hero-copy">
                <p className="eyebrow">CURATED PERIPHERALS</p>
                <h1>Find your perfect<br/><em>setup.</em></h1>
                <p className="hero-text">Compare prices across trusted stores and find the gear that fits your world.</p>
                <div className="search-box">
                  <Icon name="search" size={21} />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search mice, keyboards, IEMs..." />
                  <button aria-label="Submit search"><Icon name="arrow" /></button>
                </div>
              </div>
              <div className="hero-art" aria-label="Featured mechanical keyboard">
                <div className="arch"></div>
                <div className="product-glow"></div>
                <img src="https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1100&q=90" alt="Mechanical keyboard" />
                <div className="price-chip"><span>Starting from</span><strong>$94</strong></div>
              </div>
            </section>

            <section className="categories">
              {['All', 'Mice', 'Keyboards', 'IEMs'].map((item) => (
                <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>
              ))}
            </section>

          </>
        )}
      </main>
      {curtainStage !== 'idle' && (
        <div className={`page-curtain ${curtainStage}`} aria-hidden="true">
          {curtainPanels.map((index) => (
            <span
              className="page-curtain-panel"
              key={index}
              style={{
                '--panel-index': index,
                '--close-delay': `${index * 32}ms`,
                '--open-delay': `${(curtainPanels.length - 1 - index) * 32}ms`,
              }}
              onAnimationEnd={(event) => handleCurtainAnimationEnd(event, index)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
