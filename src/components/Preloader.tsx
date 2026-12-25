import { useEffect, useState } from 'react'
import { site } from '../content'

/** Covers the first moments while the hero stone is loading. */
export function Preloader({ done }: { done: boolean }) {
  const [gone, setGone] = useState(done)
  useEffect(() => {
    if (!done || gone) return
    const timer = window.setTimeout(() => setGone(true), 1300)
    return () => window.clearTimeout(timer)
  }, [done, gone])
  if (gone) return null
  return (
    <div className={`preloader ${done ? 'is-done' : ''}`} role="status" aria-label="Loading">
      <span className="preloader__name">{site.name}</span>
      <span className="preloader__line" />
    </div>
  )
}
