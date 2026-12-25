import { useRef } from 'react'
import { useOverlay } from '../components/overlays'
import { Picture } from '../components/Picture'
import { prefersReducedMotion } from '../lib/env'
import { lerp, smooth } from '../lib/math'
import { useScrollProgress } from '../lib/scroll'

/** A showroom door slides open to let the last words in. */
export function FinalCta() {
  const section = useRef<HTMLElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const open = useOverlay()

  useScrollProgress(
    section,
    (p) => {
      if (prefersReducedMotion || !photo.current || !copy.current) return
      const slide = smooth(p, 0.28, 0.82)
      photo.current.style.setProperty('--open', String(slide))
      photo.current.style.setProperty('--zoom', String(lerp(1.25, 1.02, slide)))
      copy.current.style.setProperty('--open', String(smooth(p, 0.5, 0.92)))
    },
    { start: 'top bottom' },
  )

  return (
    <section ref={section} id="contact" className={`cta ${prefersReducedMotion ? 'is-still' : ''}`} data-tone="dark">
      <div className="pin">
        <div ref={photo} className="cta__photo">
          <Picture name="projects/showroom-tall-panels" alt="Tall white and black stone panels in a dim showroom" portrait sizes="100vw" />
        </div>
        <div ref={copy} className="cta__copy">
          <h2>
            <span className="line">
              <span>Let’s Create</span>
            </span>
            <span className="line">
              <span>Something</span>
            </span>
            <span className="line">
              <span>Timeless.</span>
            </span>
          </h2>
          <p>Experience the beauty of exceptional surfaces. Visit our showroom and discover your perfect material.</p>
          <div className="cta__actions">
            <button type="button" className="button" onClick={() => open({ type: 'enquiry', mode: 'quote' })}>
              Request a Quote
            </button>
            <button type="button" className="button button--line" onClick={() => open({ type: 'enquiry', mode: 'visit' })}>
              Visit Our Showroom
            </button>
            <button type="button" className="button button--line" onClick={() => open({ type: 'enquiry', mode: 'contact' })}>
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
