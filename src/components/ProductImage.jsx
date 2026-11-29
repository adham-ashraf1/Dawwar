export default function ProductImage({ src, alt, className }) {
  const fallback = '/product-placeholder.svg'

  return (
    <img
      className={className}
      src={src || fallback}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null
        if (!event.currentTarget.src.endsWith(fallback)) {
          event.currentTarget.src = fallback
        }
      }}
    />
  )
}
