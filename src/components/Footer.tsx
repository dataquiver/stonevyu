import { collections, nav, site } from '../content'
import { scrollToTarget } from '../lib/scroll'
import { useOverlay } from './overlays'

export function Footer() {
  const open = useOverlay()
  return (
    <footer className="footer" data-tone="dark">
      <div className="footer__top">
        <p className="footer__line">
          Luxury tiles, natural marble, granite
          <br />
          and surface solutions.
        </p>
        <nav aria-label="Sections">
          <h2>Explore</h2>
          {nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget(n.id)
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Collections">
          <h2>Collections</h2>
          {collections.map((c) => (
            <button key={c.id} type="button" onClick={() => open({ type: 'collection', item: c })}>
              {c.name}
            </button>
          ))}
        </nav>
        <nav aria-label="Contact">
          <h2>Talk to us</h2>
          <button type="button" onClick={() => open({ type: 'enquiry', mode: 'quote' })}>
            Request a quote
          </button>
          <button type="button" onClick={() => open({ type: 'enquiry', mode: 'visit' })}>
            Visit our showroom
          </button>
          <button type="button" onClick={() => open({ type: 'enquiry', mode: 'contact' })}>
            Contact us
          </button>
        </nav>
      </div>
      <p className="footer__name" aria-hidden="true">
        {site.name}
      </p>
      <div className="footer__base">
        <span>StoneVyu is a concept brand.</span>
        <button type="button" onClick={() => open({ type: 'credits' })}>
          Photo and film credits
        </button>
      </div>
    </footer>
  )
}
