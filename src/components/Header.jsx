export default function Header({ navItems, activeNav, onNavigate }) {
  return (
    <header className="header">
      <button className="logo" aria-label="Go to home" onClick={() => onNavigate(navItems[0], true)}>
        DAWWAR<span>!</span>
      </button>
      <nav className="nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <button
            key={item}
            className={activeNav === item ? 'active' : ''}
            onClick={() => onNavigate(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  )
}
