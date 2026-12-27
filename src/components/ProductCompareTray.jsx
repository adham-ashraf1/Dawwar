import Icon from './Icon'
import ProductImage from './ProductImage'
import { translate } from '../utils/translations'

export default function ProductCompareTray({ products, category, language, onRemove, onClear, onCompare }) {
  const t = (text) => translate(language, text)
  if (products.length === 0) return null

  return (
    <aside className="product-compare-tray" aria-label={t('Product comparison selection')}>
      <div className="product-compare-tray-heading">
        <strong><Icon name="compare" size={20} />{t('Compare selected products')}</strong>
        <span role="status" aria-live="polite">{products.length} / 2 {t('selected')} · {t(category)}</span>
      </div>
      <div className="product-compare-tray-items">
        {products.map((product) => (
          <div className="product-compare-tray-item" key={product.compareKey}>
            <ProductImage src={product.image} alt="" />
            <span>{product.name}</span>
            <button
              type="button"
              aria-label={`${t('Remove from comparison')}: ${product.name}`}
              onClick={() => onRemove(product)}
            >
              <Icon name="close" size={15} />
            </button>
          </div>
        ))}
        {products.length === 1 && (
          <div className="product-compare-tray-empty">
            <Icon name="compare" size={18} />
            <span>{t('Add one more model')}</span>
          </div>
        )}
      </div>
      <div className="product-compare-tray-actions">
        <button type="button" className="product-compare-tray-clear" onClick={onClear}>
          {t('Clear')}
        </button>
        <button
          type="button"
          className="product-compare-tray-open"
          disabled={products.length !== 2}
          onClick={onCompare}
        >
          <Icon name="compare" size={17} />
          {t('Compare now')}
        </button>
      </div>
    </aside>
  )
}
