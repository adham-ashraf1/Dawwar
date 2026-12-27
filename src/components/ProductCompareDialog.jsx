import { useEffect, useRef } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'
import { translate } from '../utils/translations'

export default function ProductCompareDialog({ products, open, onClose, language }) {
  const t = (text) => translate(language, text)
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
    { label: 'Brand', value: (product) => product.brand ?? t('Not specified') },
    { label: 'Color', value: (product) => product.color ?? t('Not specified') },
    { label: 'Category', value: (product) => product.category ?? t('Not specified') },
    { label: 'Store', value: (product) => product.shop },
    { label: 'Rating', value: (product) => product.rating > 0 ? `${product.rating} / 5 (${product.reviews} ${t('reviews')})` : t('No reviews yet') },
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
    .map(([key, label]) => ({ label, value: (product) => product.mouseSpecs?.[key] ?? t('Not listed') }))
  const keyboardSpecificationRows = [
    ...(products.some((product) => product.switchType) ? [{
      label: 'Switch type',
      value: (product) => product.switchType ?? t('Not listed'),
    }] : []),
    ...(products.some((product) => typeof product.isMagnetic === 'boolean') ? [{
      label: 'Magnetic switches',
      value: (product) => t(product.isMagnetic ? 'Yes' : 'No'),
    }] : []),
  ]
  rows.push(...mouseSpecificationRows, ...keyboardSpecificationRows)
  const lowestPrice = Math.min(...products.map((product) => product.price))
  const note = products[0].category === 'Mice'
    ? 'Specifications are based on the product listing and may vary by revision. Grip fit is a general guide based on shape; comfort depends on hand size and preference.'
    : 'Specifications are based on product listings and may vary by model revision.'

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
            <p className="eyebrow">{t('SIDE-BY-SIDE')}</p>
            <h2 id="product-compare-title">{t('Compare your models')}</h2>
          </div>
          <button type="button" className="product-details-close" aria-label={t('Close comparison')} onClick={() => dialogRef.current?.close()}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="product-compare-table-wrap">
          <table className="product-compare-table">
            <thead>
              <tr>
                <th scope="col">{t('Feature')}</th>
                {products.map((product) => (
                  <th scope="col" key={product.compareKey ?? product.id}>
                    <div className="compare-product-heading">
                      <ProductImage src={product.image} alt="" />
                      <strong>{product.name}</strong>
                      <a href={product.productUrl} target="_blank" rel="noreferrer">{t('View at')} {product.shop}</a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{t(row.label)}</th>
                  {products.map((product) => (
                  <td key={product.compareKey ?? product.id} className={row.label === 'Price' && product.price === lowestPrice ? 'compare-price-value best-price' : ''}>{row.value(product)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="product-specs-note">{t(note)}</p>
      </div>
    </dialog>
  )
}
