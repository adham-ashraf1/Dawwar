import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'
import { getListingModelKey, groupListingsByModel } from '../utils/listingModels'
import { translate } from '../utils/translations'

const mouseSpecificationFields = [
  ['sensor', 'Sensor'],
  ['maxDpi', 'Maximum DPI'],
  ['pollingRate', 'Polling rate'],
  ['weight', 'Weight'],
  ['dimensions', 'Dimensions'],
  ['gripFit', 'Grip fit (guide)'],
  ['connectivity', 'Connectivity'],
  ['battery', 'Battery'],
  ['batteryLife', 'Battery life'],
  ['trackingSpeed', 'Tracking speed'],
  ['acceleration', 'Acceleration'],
  ['switches', 'Switches'],
  ['features', 'Other features'],
]

export default function ProductDetailsDialog({
  product,
  mice,
  keyboards,
  onClose,
  language,
  comparisonSelections,
  onToggleComparison,
}) {
  const t = (text) => translate(language, text)
  const dialogRef = useRef(null)
  const imagePreviewRef = useRef(null)
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (product && !dialog.open) dialog.showModal()
    else if (!product && dialog.open) dialog.close()
  }, [product])

  useEffect(() => {
    const dialog = imagePreviewRef.current
    if (!dialog) return

    if (product && imagePreviewOpen && !dialog.open) dialog.showModal()
    else if ((!product || !imagePreviewOpen) && dialog.open) dialog.close()
  }, [imagePreviewOpen, product])

  if (!product) {
    return <dialog ref={dialogRef} className="product-details-dialog" onClose={onClose} />
  }

  const currency = product.currency ?? 'EGP'
  const saving = Math.max(0, (product.oldPrice ?? product.price) - product.price)
  const mouseSpecifications = mouseSpecificationFields
    .filter(([key]) => product.mouseSpecs?.[key])
  const comparableListings = product.category === 'Mice' ? mice : product.category === 'Keyboards' ? keyboards : []
  const storeOffers = comparableListings.length > 0
    ? groupListingsByModel(comparableListings).find((group) => group.key === getListingModelKey(product))?.offers ?? []
    : []
  const canCompare = product.category === 'Mice' || product.category === 'Keyboards'
  const productComparisonSelection = canCompare ? comparisonSelections[product.category] : []
  const productCompareKey = canCompare ? getListingModelKey(product) : null
  const isSelectedForComparison = productComparisonSelection.some((item) => item.compareKey === productCompareKey)
  const comparisonIsFull = productComparisonSelection.length === 2 && !isSelectedForComparison

  return (
    <>
      <dialog
        ref={dialogRef}
        className="product-details-dialog"
        aria-labelledby="product-details-title"
        onClose={() => {
          setImagePreviewOpen(false)
          onClose()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="product-details-content">
          <button
            type="button"
            className="product-details-image product-details-image-trigger"
            aria-label={`${t('View full image')}: ${product.name}`}
            onClick={() => setImagePreviewOpen(true)}
          >
            <ProductImage src={product.image} alt="" />
          </button>
          <div className="product-details-info">
          <div className="product-details-header">
            <p className="eyebrow">{t('PRODUCT DETAILS')}</p>
            <button type="button" className="product-details-close" aria-label={t('Close product details')} onClick={() => dialogRef.current?.close()}>
              <Icon name="close" size={18} />
            </button>
          </div>
          {product.badge && <span className="product-details-badge">{t(product.badge)}</span>}
          <h2 id="product-details-title">{product.name}</h2>
          <div className="product-details-price">
            <strong>{currency} {product.price.toLocaleString('en-US')}</strong>
            {saving > 0 && <del>{currency} {product.oldPrice.toLocaleString('en-US')}</del>}
            {saving > 0 && <span>{t('Save')} {currency} {saving.toLocaleString('en-US')}</span>}
          </div>
          {canCompare && (
            <button
              type="button"
              className={`product-compare-action${isSelectedForComparison ? ' selected' : ''}`}
              aria-pressed={isSelectedForComparison}
              disabled={comparisonIsFull}
              onClick={() => onToggleComparison(product)}
            >
              <Icon name="compare" size={18} />
              {t(isSelectedForComparison ? 'Remove from comparison' : 'Add to comparison')}
            </button>
          )}
          <dl className="product-details-specs">
            <div><dt>{t('Brand')}</dt><dd>{product.brand ?? t('Not specified')}</dd></div>
            <div><dt>{t('Category')}</dt><dd>{t(product.category ?? 'Not specified')}</dd></div>
            <div><dt>{t('Color')}</dt><dd>{t(product.color ?? 'Not specified')}</dd></div>
            <div><dt>{t('Store')}</dt><dd>{product.shop}</dd></div>
            {product.switchType && <div><dt>{t('Switch type')}</dt><dd>{product.switchType}</dd></div>}
            {product.isMagnetic && <div><dt>{t('Magnetic switches')}</dt><dd>{t('Yes')}</dd></div>}
            <div><dt>{t('Rating')}</dt><dd>{product.rating > 0 ? `${product.rating} / 5 (${product.reviews} ${t('reviews')})` : t('No reviews yet')}</dd></div>
          </dl>
          {storeOffers.length > 0 && (
            <section className="product-store-offers" aria-label={t('Available store prices')}>
              <h3>{t('Available store prices')}</h3>
              <div>
                {storeOffers.map((offer) => (
                  <article key={`${offer.shop}-${offer.id}`}>
                    <div className="product-store-offer-details">
                      <strong>{offer.shop}</strong>
                      <span>{offer.name}{offer.color ? ` · ${t(offer.color)}` : ''}</span>
                    </div>
                    <strong className="product-store-offer-price">{offer.currency ?? 'EGP'} {offer.price.toLocaleString('en-US')}</strong>
                    <a href={offer.productUrl} target="_blank" rel="noreferrer">{t('Shop')} <Icon name="arrow" size={14} /></a>
                  </article>
                ))}
              </div>
            </section>
          )}
          {mouseSpecifications.length > 0 && (
            <>
              <h3 className="product-specs-heading">{t('Mouse specifications')}</h3>
              <dl className="product-details-specs mouse-specifications">
                {mouseSpecifications.map(([key, label]) => (
                  <div key={key}><dt>{t(label)}</dt><dd>{product.mouseSpecs[key]}</dd></div>
                ))}
              </dl>
              <p className="product-specs-note">{t('Specifications are based on the product listing and may vary by revision. Grip fit is a general guide based on shape; comfort depends on hand size and preference.')}</p>
            </>
          )}
          {product.category === 'Mice' && mouseSpecifications.length === 0 && (
            <>
              <h3 className="product-specs-heading">{t('Mouse specifications')}</h3>
              <p className="product-specs-note">{t('Detailed specifications are not available for this model yet.')}</p>
            </>
          )}
          </div>
        </div>
      </dialog>
      <dialog
        ref={imagePreviewRef}
        className="product-image-preview-dialog"
        aria-label={`${t('Image preview')}: ${product.name}`}
        onClose={() => setImagePreviewOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <button
          type="button"
          className="product-image-preview-close"
          aria-label={t('Close image preview')}
          onClick={() => imagePreviewRef.current?.close()}
        >
          <Icon name="close" size={20} />
        </button>
        <ProductImage src={product.image} alt={product.name} />
      </dialog>
    </>
  )
}
