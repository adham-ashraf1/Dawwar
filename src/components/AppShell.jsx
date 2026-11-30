import { useEffect, useMemo, useRef, useState } from 'react'
import products from '../data/products.json'
import keyboards from '../data/keyboards.json'
import mouseSpecifications from '../data/mouseSpecifications.json'
import Header from './Header'
import PageCurtain from './PageCurtain'
import StoreTrustDirectory from './StoreTrustDirectory'
import MousePricesPage from './MousePricesPage'
import KeyboardPricesPage from './KeyboardPricesPage'
import Marketplace from './Marketplace'
import ProductDetailsDialog from './ProductDetailsDialog'
import { navItems } from './navigation'

export default function AppShell() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [activeNav, setActiveNav] = useState(navItems[0])
  const [curtainStage, setCurtainStage] = useState('idle')
  const [sortAscending, setSortAscending] = useState(true)
  const pendingNavigation = useRef(null)
  const curtainPanels = useMemo(() => Array.from({ length: 8 }, (_, index) => index), [])

  const mice = useMemo(() => products
    .filter((product) => product.category === 'Mice')
    .map((product) => ({ ...product, mouseSpecs: mouseSpecifications[product.id] ?? {} }))
    .sort((first, second) => first.price - second.price), [])

  const stores = useMemo(() => Object.values(products.reduce((directory, product) => {
    const store = directory[product.shop] ?? {
      name: product.shop,
      website: product.productUrl ? new URL(product.productUrl).origin : null,
      products: 0,
    }
    store.products += 1
    directory[product.shop] = store
    return directory
  }, {})), [])

  const visibleProducts = useMemo(() => {
    const filtered = category === 'All' ? mice : mice.filter((product) => product.category === category)
    return [...filtered].sort((first, second) => sortAscending
      ? first.price - second.price
      : second.price - first.price)
  }, [category, mice, sortAscending])

  const applyNavigation = ({ page, resetHome }) => {
    setActiveNav(page)
    if (resetHome) {
      setCategory('All')
      setQuery('')
    } else if (page === 'Store Trust Directory' || page === 'Mouse Prices' || page === 'Keyboard Prices') {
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

  useEffect(() => {
    if (curtainStage === 'idle') return undefined
    const timer = window.setTimeout(() => {
      if (curtainStage === 'closing') {
        if (pendingNavigation.current) applyNavigation(pendingNavigation.current)
        setCurtainStage('opening')
      } else {
        pendingNavigation.current = null
        setCurtainStage('idle')
      }
    }, 900)
    return () => window.clearTimeout(timer)
  }, [curtainStage])

  return (
    <div className="app">
      <Header navItems={navItems} activeNav={activeNav} onNavigate={navigateTo} />
      <main>
        {activeNav === 'Store Trust Directory' ? (
          <StoreTrustDirectory stores={stores} products={products} query={query} onQueryChange={setQuery} />
        ) : activeNav === 'Mouse Prices' ? (
          <MousePricesPage query={query} onQueryChange={setQuery} mice={mice} onProductSelect={setSelectedProduct} />
        ) : activeNav === 'Keyboard Prices' ? (
          <KeyboardPricesPage query={query} onQueryChange={setQuery} keyboards={keyboards} onProductSelect={setSelectedProduct} />
        ) : (
          <Marketplace
            liveListingCount={products.length + keyboards.length}
            stores={stores}
            mice={mice}
            query={query}
            category={category}
            sortAscending={sortAscending}
            visibleProducts={visibleProducts}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onSortToggle={() => setSortAscending((current) => !current)}
            onNavigate={navigateTo}
            onProductSelect={setSelectedProduct}
          />
        )}
      </main>
      <ProductDetailsDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <PageCurtain stage={curtainStage} panels={curtainPanels} />
    </div>
  )
}
