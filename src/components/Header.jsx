import { useEffect, useState } from 'react'

export default function Header({ navItems, activeNav, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className={`header${menuOpen ? ' menu-open' : ''}`}>
      <button
        className="logo"
        aria-label="Go to home"
        onClick={() => {
          setMenuOpen(false)
          onNavigate(navItems[0], true)
        }}
      >
        DAWWAR<span>!</span>
      </button>
      <button
        className={`nav-toggle${menuOpen ? ' open' : ''}`}
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      <button
        className={`nav-backdrop${menuOpen ? ' nav-backdrop-open' : ''}`}
        type="button"
        aria-label="Close navigation menu"
        aria-hidden={!menuOpen}
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />
      <nav
        className={`nav${menuOpen ? ' nav-open' : ''}`}
        id="primary-navigation"
        aria-label="Primary navigation"
      >
        {navItems.map((item) => (
          <button
            key={item}
            className={activeNav === item ? 'active' : ''}
            onClick={() => {
              setMenuOpen(false)
              onNavigate(item)
            }}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  )
}
