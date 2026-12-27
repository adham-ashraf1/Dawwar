import { useEffect, useState } from 'react'
import { translate } from '../utils/translations'

export default function Header({ navItems, activeNav, onNavigate, theme, onThemeToggle, language, onLanguageToggle }) {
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
        aria-label={translate(language, 'Go to home')}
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
        aria-label={translate(language, menuOpen ? 'Close navigation menu' : 'Open navigation menu')}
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
        aria-label={translate(language, 'Close navigation menu')}
        aria-hidden={!menuOpen}
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />
      <nav
        className={`nav${menuOpen ? ' nav-open' : ''}`}
        id="primary-navigation"
        aria-label={translate(language, 'Primary navigation')}
      >
        {navItems.map((item, index) => (
          <button
            key={item}
            className={activeNav === item ? 'active' : ''}
            aria-current={activeNav === item ? 'page' : undefined}
            style={{ '--nav-index': index }}
            onClick={() => {
              setMenuOpen(false)
              onNavigate(item)
            }}
          >
            {translate(language, item)}
          </button>
        ))}
      </nav>
      <div className="header-controls">
        <div className="theme-control">
          <span className="theme-control-label">{translate(language, 'Dark mode')}</span>
          <button
            className={`theme-toggle${theme === 'dark' ? ' is-dark' : ''}`}
            type="button"
            role="switch"
            aria-label={translate(language, 'Dark mode')}
            aria-checked={theme === 'dark'}
            title={translate(language, 'Switch between light and dark mode')}
            onClick={onThemeToggle}
          >
            <span className="theme-toggle-thumb" />
          </button>
        </div>
        <button
          className="language-toggle"
          type="button"
          aria-label={translate(language, language === 'en' ? 'Switch to Arabic' : 'Switch to English')}
          onClick={onLanguageToggle}
        >
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>
    </header>
  )
}
