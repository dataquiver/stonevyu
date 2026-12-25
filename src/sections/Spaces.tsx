import { useEffect, useRef, useState } from 'react'
import { Picture } from '../components/Picture'
import { spaces } from '../content'
import { useStillScenes } from '../lib/env'
import { clamp } from '../lib/math'
import { pinnedOffset, scrollToTarget, useScrollProgress } from '../lib/scroll'
import { useNear } from '../lib/useNear'
import { SpacesStage } from '../three/SpacesStage'

// A little extra scroll at the end lets the last room rest before the page moves on.
const SPAN = spaces.length - 1 + 0.4

export function Spaces() {
  return useStillScenes ? <StillSpaces /> : <LiveSpaces />
}

function LiveSpaces() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<SpacesStage>(null)
  const position = useRef(0)
  const [active, setActive] = useState(0)
  const near = useNear(section)

  useEffect(() => {
    if (!near) return
    const scene = new SpacesStage(canvas.current!, spaces)
    stage.current = scene
    scene.setPosition(position.current)
    scene.load().catch(console.error)
    return () => {
      stage.current = null
      scene.dispose()
    }
  }, [near])

  useScrollProgress(section, (p) => {
    position.current = clamp(p * SPAN, 0, spaces.length - 1)
    stage.current?.setPosition(position.current)
    setActive(Math.floor(position.current + 0.28))
  })

  return (
    <section ref={section} id="spaces" className="spaces" data-tone="dark" style={{ height: `${spaces.length * 125}svh` }}>
      <div className="pin">
        <canvas ref={canvas} className="media" role="img" aria-label={spaces[active].alt} />
        <div className="spaces__plate">
          <h2>Designed for Every Space</h2>
          <ul>
            {spaces.map((space, i) => (
              <li key={space.name} className={i === active ? 'is-active' : ''}>
                <button
                  type="button"
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => section.current && scrollToTarget(pinnedOffset(section.current, Math.min(1, (i + 0.05) / SPAN)))}
                >
                  {space.name}
                </button>
                <div className="spaces__text">
                  <p>{space.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function StillSpaces() {
  return (
    <section id="spaces" className="spaces spaces--still" data-tone="dark">
      <h2>Designed for Every Space</h2>
      {spaces.map((space) => (
        <figure key={space.name}>
          <Picture name={space.image} alt={space.alt} />
          <figcaption>
            <h3>{space.name}</h3>
            <p>{space.text}</p>
          </figcaption>
        </figure>
      ))}
    </section>
  )
}
