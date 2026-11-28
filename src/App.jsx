import { useMemo, useState } from 'react'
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

export default function App() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState([])

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category
    const matchesSearch = product.name.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesSearch
  }), [category, query])

  const toggleFavorite = (id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  return (
    <div className="app">
      <header className="header">
        <button className="mobile-menu" aria-label="Open menu"><Icon name="menu" /></button>
        <a className="brand" href="#" aria-label="Dawwar home">Dawwar<span>.</span></a>
        <nav className="nav" aria-label="Primary navigation">
          <button>Discover</button>
          <button>Best sellers</button>
          <button>Price drops</button>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search"><Icon name="search" /></button>
          <button className="icon-button" aria-label="Wishlist"><Icon name="heart" />{favorites.length > 0 && <b>{favorites.length}</b>}</button>
          <button className="icon-button bag" aria-label="Cart"><Icon name="bag" /></button>
          <button className="profile" aria-label="Profile"><Icon name="user" /></button>
        </div>
      </header>

      <main>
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

        <section className="catalog">
          <div className="section-heading">
            <div><p className="eyebrow">EXPLORE THE COLLECTION</p><h2>Popular right now</h2></div>
            <button className="view-all">View all <Icon name="arrow" size={18} /></button>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <span className="badge">{product.badge}</span>
                  <button className={`favorite ${favorites.includes(product.id) ? 'selected' : ''}`} onClick={() => toggleFavorite(product.id)} aria-label="Add to favorites"><Icon name="heart" size={18} /></button>
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="product-info">
                  <p className="category">{product.category}</p>
                  <h3>{product.name}</h3>
                  <div className="rating"><span>★</span> {product.rating} <small>({product.reviews})</small></div>
                  <div className="price-row"><div><strong>${product.price}</strong><del>${product.oldPrice}</del></div><p>at {product.shop}</p></div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
