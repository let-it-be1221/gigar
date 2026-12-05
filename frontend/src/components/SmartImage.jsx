import { memo, useState } from 'react'

/**
 * Image component that auto-falls-back to a working placeholder image
 * (picsum.photos) if the primary URL fails to load. This is a safety net
 * for the carousel and product cards — if any external Unsplash URL goes
 * 404, the page still looks great.
 *
 * Memoized so the parent re-rendering with the same props doesn't cause
 * this <img> to reload.
 *
 * Usage: <SmartImage src={url} alt="..." className="..." />
 */
function SmartImage({ src, alt = '', className = '', fallbackSeed = 'gigar', ...rest }) {
  const [failed, setFailed] = useState(false)

  const finalSrc = failed
    ? 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=1200'
    : src

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => { if (!failed) setFailed(true) }}
      {...rest}
    />
  )
}

export default memo(SmartImage)
