import type { CSSProperties } from 'react'
import { asset } from '../lib/asset'

interface Props {
  name: string
  alt: string
  /** CSS sizes hint, so the browser can choose the smaller file. */
  sizes?: string
  focus?: string
  eager?: boolean
  portrait?: boolean
  className?: string
  /** Texture close-ups exist in one size only. */
  single?: boolean
  style?: CSSProperties
}

/** A graded photograph as AVIF with WebP fallback. */
export function Picture({ name, alt, sizes = '100vw', focus, eager, portrait, className, single, style }: Props) {
  const [large, small] = portrait ? [1600, 800] : [2400, 1200]
  const set = (ext: 'avif' | 'webp') =>
    single ? asset(name, 'lg', ext) : `${asset(name, 'sm', ext)} ${small}w, ${asset(name, 'lg', ext)} ${large}w`
  return (
    <picture className={className} style={style}>
      {!import.meta.env.VITE_WEBP_ONLY && <source type="image/avif" srcSet={set('avif')} sizes={single ? undefined : sizes} />}
      <img
        src={asset(name, single ? 'lg' : 'sm')}
        srcSet={single ? undefined : set('webp')}
        sizes={single ? undefined : sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        style={focus ? { objectPosition: focus } : undefined}
      />
    </picture>
  )
}
