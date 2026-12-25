import { ArrowUpRight } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, type PointerEvent } from 'react'
import { useOverlay } from '../components/overlays'
import { Picture } from '../components/Picture'
import { collections, type Collection } from '../content'
import { prefersReducedMotion } from '../lib/env'
import { useScrollProgress } from '../lib/scroll'

/** Vertical scroll drives a horizontal walk along seven large panels. */
export function Collections() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const images = useRef<HTMLElement[]>([])
  const travel = useRef(0)

  useEffect(() => {
    if (prefersReducedMotion || !track.current || !section.current) return
    const root = section.current
    const row = track.current
    const measure = () => {
      travel.current = Math.max(0, row.scrollWidth - document.documentElement.clientWidth)
      root.style.height = `calc(100svh + ${travel.current}px)`
      images.current = [...row.querySelectorAll<HTMLElement>('.panel__image')]
      ScrollTrigger.refresh()
    }
    measure()
    let width = window.innerWidth
    const onResize = () => {
      // Phones fire resize when the address bar moves; only width matters here.
      if (window.innerWidth === width) return
      width = window.innerWidth
      measure()
    }
    window.addEventListener('resize', onResize)
    document.fonts.ready.then(measure)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useScrollProgress(section, (p) => {
    if (prefersReducedMotion || !track.current) return
    const x = travel.current * p
    track.current.style.transform = `translate3d(${-x}px, 0, 0)`
    const vw = window.innerWidth
    images.current.forEach((image) => {
      const panel = image.closest<HTMLElement>('.panel')!
      const centre = (panel.offsetLeft + panel.offsetWidth / 2 - x) / vw - 0.5
      if (Math.abs(centre) < 1.2) image.style.transform = `translate3d(${centre * -5}%, 0, 0) scale(1.14)`
    })
  })

  return (
    <section ref={section} id="collections" className={`collections ${prefersReducedMotion ? 'is-still' : ''}`} data-tone="light">
      <div className="pin">
        <div ref={track} className="collections__track">
          <header className="collections__intro">
            <h2>Explore Our Collections</h2>
            <p>Seven families of surface. Walk along them, and stop at the one your room has been waiting for.</p>
          </header>
          {collections.map((item) => (
            <Panel key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Panel({ item }: { item: Collection }) {
  const open = useOverlay()
  const card = useRef<HTMLButtonElement>(null)

  const tilt = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    e.currentTarget.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${y * -5}deg)`
  }
  const rest = () => {
    if (card.current) card.current.style.transform = ''
  }
  const explore = () => open({ type: 'collection', item })

  return (
    <article className="panel">
      <button ref={card} type="button" className="panel__card" onPointerMove={tilt} onPointerLeave={rest} onClick={explore} tabIndex={-1} aria-hidden="true">
        <span className="panel__zoom">
          <Picture name={item.image} alt="" focus={item.focus} portrait={item.image.includes('hexagon')} sizes="(max-width: 899px) 84vw, 60vw" className="panel__image" />
        </span>
        <span className="panel__swatch">
          <Picture name={item.texture} alt="" single />
        </span>
      </button>
      <div className="panel__copy">
        <h3>{item.name}</h3>
        <p>{item.short}</p>
        <button type="button" className="text-button" onClick={explore} aria-label={`Explore ${item.name}`}>
          Explore <ArrowUpRight size={18} strokeWidth={1.5} />
        </button>
      </div>
    </article>
  )
}
