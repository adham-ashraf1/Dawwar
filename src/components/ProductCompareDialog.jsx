import { useEffect, useRef } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'

export default function ProductCompareDialog({ products, open, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && products.length === 2 && !dialog.open) dialog.showModal()
    else if ((!open || products.length !== 2) && dialog.open) dialog.close()
  }, [open, products.length])

  if (!open || products.length !== 2) {
    return <dialog ref={dialogRef} className="product-compare-dialog" onClose={onClose} />
  }

  const rows = [
    { label: 'Price', value: (product) => `${product.currency ?? 'EGP'} ${product.price.toLocaleString('en-US')}` },
    { label: 'Previous price', value: (product) => product.oldPrice > product.price ? `${product.currency ?? 'EGP'} ${product.oldPrice.toLocaleString('en-US')}` : '—' },
    { label: 'Savings', value: (product) => `${product.currency ?? 'EGP'} ${Math.max(0, (product.oldPrice ?? product.price) - product.price).toLocaleString('en-US')}` },
    { label: 'Brand', value: (product) => product.brand ?? 'Not specified' },
    { label: 'Color', value: (product) => product.color ?? 'Not specified' },
    { label: 'Category', value: (product) => product.category ?? 'Not specified' },
    { label: 'Store', value: (product) => product.shop },
    { label: 'Rating', value: (product) => product.rating > 0 ? `${product.rating} / 5 (${product.reviews} reviews)` : 'No reviews yet' },
  ]
  const mouseSpecificationRows = [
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
    .filter(([key]) => products.some((product) => product.mouseSpecs?.[key]))
    .map(([key, label]) => ({ label, value: (product) => product.mouseSpecs?.[key] ?? 'Not listed' }))
  rows.push(...mouseSpecificationRows)
  const lowestPrice = Math.min(...products.map((product) => product.price))

  return (
    <dialog
      ref={dialogRef}
      className="product-compare-dialog"
      aria-labelledby="product-compare-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="product-compare-content">
        <div className="product-compare-header">
          <div>
            <p className="eyebrow">SIDE-BY-SIDE</p>
            <h2 id="product-compare-title">Compare your models</h2>
          </div>
          <button type="button" className="product-details-close" aria-label="Close comparison" onClick={() => dialogRef.current?.close()}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="product-compare-table-wrap">
          <table className="product-compare-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {products.map((product) => (
                  <th scope="col" key={product.id}>
                    <div className="compare-product-heading">
                      <ProductImage src={product.image} alt="" />
                      <strong>{product.name}</strong>
                      <a href={product.productUrl} target="_blank" rel="noreferrer">View at {product.shop}</a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {products.map((product) => (
                    <td key={product.id} className={row.label === 'Price' && product.price === lowestPrice ? 'compare-price-value best-price' : ''}>{row.value(product)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="product-specs-note">Specifications are based on product listings and may vary by revision. Grip fit is a general guide based on shape; comfort depends on hand size and preference.</p>
      </div>
    </dialog>
  )
}
