import { useEffect, useRef } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'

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

export default function ProductDetailsDialog({ product, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (product && !dialog.open) dialog.showModal()
    else if (!product && dialog.open) dialog.close()
  }, [product])

  if (!product) {
    return <dialog ref={dialogRef} className="product-details-dialog" onClose={onClose} />
  }

  const currency = product.currency ?? 'EGP'
  const saving = Math.max(0, (product.oldPrice ?? product.price) - product.price)
  const mouseSpecifications = mouseSpecificationFields
    .filter(([key]) => product.mouseSpecs?.[key])

  return (
    <dialog
      ref={dialogRef}
      className="product-details-dialog"
      aria-labelledby="product-details-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="product-details-content">
        <div className="product-details-image">
          <ProductImage src={product.image} alt={product.name} />
        </div>
        <div className="product-details-info">
          <div className="product-details-header">
            <p className="eyebrow">PRODUCT DETAILS</p>
            <button type="button" className="product-details-close" aria-label="Close product details" onClick={() => dialogRef.current?.close()}>
              <Icon name="close" size={18} />
            </button>
          </div>
          {product.badge && <span className="product-details-badge">{product.badge}</span>}
          <h2 id="product-details-title">{product.name}</h2>
          <div className="product-details-price">
            <strong>{currency} {product.price.toLocaleString('en-US')}</strong>
            {saving > 0 && <del>{currency} {product.oldPrice.toLocaleString('en-US')}</del>}
            {saving > 0 && <span>Save {currency} {saving.toLocaleString('en-US')}</span>}
          </div>
          <dl className="product-details-specs">
            <div><dt>Brand</dt><dd>{product.brand ?? 'Not specified'}</dd></div>
            <div><dt>Category</dt><dd>{product.category ?? 'Not specified'}</dd></div>
            <div><dt>Color</dt><dd>{product.color ?? 'Not specified'}</dd></div>
            <div><dt>Store</dt><dd>{product.shop}</dd></div>
            {product.switchType && <div><dt>Switch type</dt><dd>{product.switchType}</dd></div>}
            {product.isMagnetic && <div><dt>Magnetic switches</dt><dd>Yes</dd></div>}
            <div><dt>Rating</dt><dd>{product.rating > 0 ? `${product.rating} / 5 (${product.reviews} reviews)` : 'No reviews yet'}</dd></div>
          </dl>
          {mouseSpecifications.length > 0 && (
            <>
              <h3 className="product-specs-heading">Mouse specifications</h3>
              <dl className="product-details-specs mouse-specifications">
                {mouseSpecifications.map(([key, label]) => (
                  <div key={key}><dt>{label}</dt><dd>{product.mouseSpecs[key]}</dd></div>
                ))}
              </dl>
              <p className="product-specs-note">Specifications are based on the product listing and may vary by revision. Grip fit is a general guide based on shape; comfort depends on hand size and preference.</p>
            </>
          )}
          <a className="product-details-deal" href={product.productUrl} target="_blank" rel="noreferrer">
            View at {product.shop} <Icon name="arrow" size={17} />
          </a>
        </div>
      </div>
    </dialog>
  )
}
