import { useRef } from 'react'
import { useOverlay } from '../components/overlays'
import { Picture } from '../components/Picture'
import { projects } from '../content'
import { prefersReducedMotion } from '../lib/env'
import { smooth } from '../lib/math'
import { useScrollProgress } from '../lib/scroll'

/** An uneven gallery: frames open like shutters, and the photos drift inside them. */
export function Projects() {
  const section = useRef<HTMLElement>(null)
  const frames = useRef<(HTMLElement | null)[]>([])
  const open = useOverlay()

  useScrollProgress(
    section,
    () => {
      if (prefersReducedMotion) return
      const vh = window.innerHeight
      frames.current.forEach((el, i) => {
        if (!el) return
        const box = el.getBoundingClientRect()
        if (box.bottom < -100 || box.top > vh + 100) return
        const through = (vh - box.top) / (vh + box.height)
        const closed = (1 - smooth(vh - box.top, vh * 0.04, vh * 0.5)) * 46
        el.style.clipPath = i % 2 ? `inset(${closed}% 0)` : `inset(0 ${closed}%)`
        el.style.setProperty('--drift', `${(through - 0.5) * -11}%`)
      })
    },
    { start: 'top bottom', end: 'bottom top' },
  )

  return (
    <section ref={section} id="projects" className="projects" data-tone="light">
      <header>
        <h2>Featured Projects</h2>
        <p>
          Residences, hotels and workplaces that show what stone can do. These are reference spaces by other architects, chosen as a
          starting point for yours.
        </p>
      </header>
      <ul className="projects__grid">
        {projects.map((project, i) => (
          <li key={project.title} className={project.portrait ? 'is-portrait' : ''}>
            <button type="button" onClick={() => open({ type: 'project', item: project })} aria-label={`View ${project.title}`}>
              <span ref={(el) => void (frames.current[i] = el)} className="projects__frame">
                <Picture name={project.image} alt={project.alt} portrait={project.portrait} sizes="(max-width: 899px) 100vw, 58vw" />
              </span>
            </button>
            <h3>{project.title}</h3>
            <p>{project.kind}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
