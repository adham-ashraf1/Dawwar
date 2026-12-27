import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import legacyProducts from '../data/products.json'
import legacyKeyboards from '../data/keyboards.json'
import mouseSpecifications from '../data/mouseSpecifications.json'
import { mergeStoreFeeds } from '../utils/storeFeeds'
import { loadStoreFeeds } from '../utils/loadStoreFeeds'
import { getListingModelKey, groupListingsByModel } from '../utils/listingModels'
import { buildMouseSpecificationsByModel } from '../utils/mouseSpecs'
import { translate } from '../utils/translations'
import Header from './Header'
import PageCurtain from './PageCurtain'
import StoreTrustDirectory from './StoreTrustDirectory'
import MousePricesPage from './MousePricesPage'
import KeyboardPricesPage from './KeyboardPricesPage'
import Marketplace from './Marketplace'
import ProductDetailsDialog from './ProductDetailsDialog'
import ProductCompareDialog from './ProductCompareDialog'
import ProductCompareTray from './ProductCompareTray'
import { navItems } from './navigation'

export default function AppShell() {
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem('dawwar-theme') === 'dark' ? 'dark' : 'light'
  ))
  const [language, setLanguage] = useState(() => (
    window.localStorage.getItem('dawwar-language') === 'ar' ? 'ar' : 'en'
  ))
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [comparisonSelections, setComparisonSelections] = useState({ Mice: [], Keyboards: [] })
  const [comparisonCategory, setComparisonCategory] = useState('Mice')
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const [activeNav, setActiveNav] = useState(navItems[0])
  const [curtainStage, setCurtainStage] = useState('idle')
  const [shopFeeds, setShopFeeds] = useState([])
  const [feedLoadError, setFeedLoadError] = useState(false)
  const pendingNavigation = useRef(null)
  const curtainPanels = useMemo(() => Array.from({ length: 8 }, (_, index) => index), [])

  useEffect(() => {
    window.localStorage.setItem('dawwar-theme', theme)
  }, [theme])

  useLayoutEffect(() => {
    document.body.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    window.localStorage.setItem('dawwar-language', language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  useEffect(() => {
    let active = true
    loadStoreFeeds()
      .then((feeds) => {
        if (active) setShopFeeds(feeds)
      })
      .catch((error) => {
        console.error('Failed to load live store feeds:', error)
        if (active) setFeedLoadError(true)
      })

    return () => {
      active = false
    }
  }, [])

  const listings = useMemo(
    () => mergeStoreFeeds([...legacyProducts, ...legacyKeyboards], shopFeeds),
    [shopFeeds],
  )
  const mouseSpecsByModel = useMemo(
    () => buildMouseSpecificationsByModel(legacyProducts, mouseSpecifications),
    [],
  )

  const mice = useMemo(() => listings
    .filter((product) => product.category === 'Mice')
    .map((product) => ({
      ...product,
      mouseSpecs: mouseSpecsByModel.get(getListingModelKey(product)) ?? {},
    }))
    .sort((first, second) => first.price - second.price), [listings, mouseSpecsByModel])

  const keyboards = useMemo(() => listings.filter((product) => product.category === 'Keyboards'), [listings])
  const mouseGroups = useMemo(() => groupListingsByModel(mice), [mice])
  const keyboardGroups = useMemo(() => groupListingsByModel(keyboards), [keyboards])
  const allListings = listings

  const toggleProductComparison = (product) => {
    if (!['Mice', 'Keyboards'].includes(product.category)) return

    setComparisonCategory(product.category)
    const compareKey = getListingModelKey(product)
    const categoryGroups = product.category === 'Mice' ? mouseGroups : keyboardGroups
    setComparisonSelections((current) => {
      const selected = current[product.category]
      if (selected.some((item) => item.compareKey === compareKey)) {
        return {
          ...current,
          [product.category]: selected.filter((item) => item.compareKey !== compareKey),
        }
      }
      if (selected.length >= 2) return current

      const group = categoryGroups.find((item) => item.key === compareKey)
      const offer = group?.offers[0] ?? product
      const comparedProduct = {
        ...offer,
        ...(product.category === 'Mice' && { mouseSpecs: offer.mouseSpecs ?? product.mouseSpecs ?? {} }),
        compareKey,
      }
      return { ...current, [product.category]: [...selected, comparedProduct] }
    })
  }

  const openComparison = (category) => {
    setComparisonCategory(category)
    setComparisonOpen(true)
  }
  const toggleTheme = (event) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    const motionIsReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!document.startViewTransition || motionIsReduced) {
      setTheme(nextTheme)
      return
    }

    const toggleBounds = event.currentTarget.getBoundingClientRect()
    root.style.setProperty('--theme-transition-x', `${toggleBounds.left + toggleBounds.width / 2}px`)
    root.style.setProperty('--theme-transition-y', `${toggleBounds.top + toggleBounds.height / 2}px`)
    root.classList.add('theme-transitioning')

    const transition = document.startViewTransition(() => flushSync(() => setTheme(nextTheme)))
    const clearTransitionClass = () => root.classList.remove('theme-transitioning')
    transition.finished.then(clearTransitionClass, clearTransitionClass)
  }
  const comparisonSelection = comparisonSelections[comparisonCategory]

  const stores = useMemo(() => Object.values(allListings.reduce((directory, product) => {
    const store = directory[product.shop] ?? {
      name: product.shop,
      website: product.productUrl ? new URL(product.productUrl).origin : null,
      products: 0,
    }
    store.products += 1
    directory[product.shop] = store
    return directory
  }, {})), [allListings])

  const applyNavigation = ({ page, resetHome }) => {
    setActiveNav(page)
    if (resetHome) {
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
    <div className="app" data-theme={theme} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Header
        navItems={navItems}
        activeNav={activeNav}
        onNavigate={navigateTo}
        theme={theme}
        onThemeToggle={toggleTheme}
        language={language}
        onLanguageToggle={() => setLanguage((current) => current === 'ar' ? 'en' : 'ar')}
      />
      <main>
        {feedLoadError && (
          <p className="store-feed-warning" role="alert">
            {translate(language, 'Live store feeds could not be loaded. Showing the saved listings instead.')}
          </p>
        )}
        {activeNav === 'Store Trust Directory' ? (
          <StoreTrustDirectory stores={stores} products={allListings} query={query} onQueryChange={setQuery} language={language} />
        ) : activeNav === 'Mouse Prices' ? (
          <MousePricesPage
            query={query}
            onQueryChange={setQuery}
            mice={mice}
            onProductSelect={setSelectedProduct}
            language={language}
            comparisonSelection={comparisonSelections.Mice}
            onToggleComparison={toggleProductComparison}
          />
        ) : activeNav === 'Keyboard Prices' ? (
          <KeyboardPricesPage
            query={query}
            onQueryChange={setQuery}
            keyboards={keyboards}
            onProductSelect={setSelectedProduct}
            language={language}
            comparisonSelection={comparisonSelections.Keyboards}
            onToggleComparison={toggleProductComparison}
          />
        ) : (
          <Marketplace
            liveListingCount={allListings.length}
            stores={stores}
            onNavigate={navigateTo}
            language={language}
          />
        )}
      </main>
      <ProductDetailsDialog
        product={selectedProduct}
        mice={mice}
        keyboards={keyboards}
        onClose={() => setSelectedProduct(null)}
        language={language}
        comparisonSelections={comparisonSelections}
        onToggleComparison={toggleProductComparison}
      />
      <ProductCompareDialog
        products={comparisonSelection}
        open={comparisonOpen}
        onClose={() => setComparisonOpen(false)}
        language={language}
      />
      <ProductCompareTray
        products={comparisonSelection}
        category={comparisonCategory}
        language={language}
        onRemove={toggleProductComparison}
        onClear={() => setComparisonSelections((current) => ({ ...current, [comparisonCategory]: [] }))}
        onCompare={() => openComparison(comparisonCategory)}
      />
      <PageCurtain stage={curtainStage} panels={curtainPanels} />
    </div>
  )
}
