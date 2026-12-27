export default function ProductImage({ src, alt, className, fallbackSrc = '/product-placeholder.svg' }) {
  return (
    <img
      className={className}
      src={src || fallbackSrc}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null
        if (!event.currentTarget.src.endsWith(fallbackSrc)) {
          event.currentTarget.src = fallbackSrc
        }
      }}
    />
  )
}
