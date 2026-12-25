import { useRef, useState } from 'react'
import { Picture } from '../components/Picture'
import { ReasonIcon } from '../components/ReasonIcon'
import { reasons } from '../content'
import { prefersReducedMotion } from '../lib/env'
import { clamp, range, smooth } from '../lib/math'
import { useScrollProgress } from '../lib/scroll'

const isPortrait = (image: string) => image === 'marble/dark-slab-edges'

/** Four reasons beside a pinned photograph that is re-cut as each one passes. */
export function WhyUs() {
  const section = useRef<HTMLElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const photos = useRef<(HTMLDivElement | null)[]>([])
  const [counts, setCounts] = useState(() => reasons.map((r) => (prefersReducedMotion ? r.count : 0)))

  useScrollProgress(
    section,
    () => {
      if (prefersReducedMotion) return
      const vh = window.innerHeight
      const seen = items.current.map((item) => {
        const box = item!.getBoundingClientRect()
        return clamp((vh - box.top) / (vh * 0.62))
      })
      seen.forEach((value, i) => items.current[i]!.style.setProperty('--draw', String(range(value, 0.3, 1))))
      photos.current.forEach((photo, i) => {
        if (!photo || i === 0) return
        const cut = 1 - smooth(seen[i], 0.35, 0.95)
        photo.style.clipPath = i % 2 ? `inset(0 0 0 ${cut * 100}%)` : `inset(${cut * 100}% 0 0 0)`
        photo.style.setProperty('--zoom', String(1 + cut * 0.14))
      })
      setCounts((previous) => {
        const next = reasons.map((r, i) => Math.round(r.count * range(seen[i], 0.45, 1)))
        return next.every((n, i) => n === previous[i]) ? previous : next
      })
    },
    { start: 'top bottom', end: 'bottom top' },
  )

  return (
    <section ref={section} id="why" className={`why ${prefersReducedMotion ? 'is-still' : ''}`} data-tone="light">
      <h2>Why choose StoneVyu</h2>
      <div className="why__grid">
        <div className="why__photos" aria-hidden="true">
          {reasons.map((r, i) => (
            <div key={r.title} ref={(el) => void (photos.current[i] = el)}>
              <Picture name={r.image} alt="" portrait={isPortrait(r.image)} sizes="50vw" />
            </div>
          ))}
        </div>
        <ul className="why__list">
          {reasons.map((r, i) => (
            <li key={r.title} ref={(el) => void (items.current[i] = el)} className="reason">
              <Picture name={r.image} alt={r.alt} portrait={isPortrait(r.image)} className="reason__photo" />
              <ReasonIcon name={r.icon} />
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <p className="reason__count" aria-label={`${r.count} ${r.unit}`}>
                <span>{counts[i]}</span> {r.unit}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
