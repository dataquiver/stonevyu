import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { marbles } from '../content'
import { asset } from '../lib/asset'
import { useStillScenes } from '../lib/env'
import { clamp, lerp, smooth } from '../lib/math'
import { pinnedOffset, scrollToTarget, useScrollProgress } from '../lib/scroll'
import { useNear } from '../lib/useNear'
import { MarbleStage } from '../three/MarbleStage'

// Scroll 0..1 maps to this range of stones; the slack at both ends lets the first arrive and the last rest.
const FIRST = -0.7
const LAST = marbles.length - 1 + 0.3
const toPosition = (p: number) => lerp(FIRST, LAST, p)
const toProgress = (index: number) => (index - FIRST) / (LAST - FIRST)

const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [parse(a), parse(b)]
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(' ')})`
}

export function MarbleExperience() {
  return useStillScenes ? <StillMarble /> : <LiveMarble />
}

function LiveMarble() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const stage = useRef<MarbleStage>(null)
  const plates = useRef<(HTMLDivElement | null)[]>([])
  const position = useRef(FIRST)
  const [active, setActive] = useState(0)
  const [polished, setPolished] = useState(true)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const near = useNear(section)

  useEffect(() => {
    if (!near) return
    const scene = new MarbleStage(canvas.current!, marbles.map((m) => m.image))
    stage.current = scene
    scene.setPosition(position.current)
    scene.load().catch(console.error)
    return () => {
      stage.current = null
      scene.dispose()
    }
  }, [near])

  useScrollProgress(section, (p) => {
    const at = toPosition(p)
    position.current = at
    stage.current?.setPosition(at)
    const from = clamp(Math.floor(at), 0, marbles.length - 1)
    const to = Math.min(from + 1, marbles.length - 1)
    const blend = smooth(at - from, 0.36, 0.64)
    const index = blend > 0.5 ? to : from
    setActive(index)
    if (pin.current) {
      pin.current.style.backgroundColor = mix(marbles[from].ground, marbles[to].ground, blend)
      pin.current.style.color = marbles[index].ink
    }
    section.current?.setAttribute('data-tone', marbles[index].ink === '#171512' ? 'light' : 'dark')
    plates.current.forEach((plate, i) => {
      if (!plate) return
      const t = at - i
      const shown = Math.abs(t) < 0.52
      plate.style.visibility = shown ? 'visible' : 'hidden'
      if (!shown) return
      const letters = plate.querySelectorAll<HTMLElement>('.letter')
      letters.forEach((letter, l) => {
        const delay = (l / letters.length) * 0.14
        const enter = 1 - smooth(t, -0.42 + delay, -0.2 + delay)
        const leave = smooth(t, 0.22 + delay, 0.38 + delay)
        letter.style.transform = `translate3d(0, ${(enter - leave) * 124}%, 0)`
      })
      const note = plate.querySelector<HTMLElement>('p')!
      note.style.opacity = String(smooth(t, -0.28, -0.12) * (1 - smooth(t, 0.2, 0.32)))
    })
  })

  const grab = (e: PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, y: e.clientY }
    if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId)
  }
  const turn = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current) {
      stage.current?.setSpin((e.clientX - drag.current.x) / 260, (e.clientY - drag.current.y) / 500)
    } else if (e.pointerType === 'mouse') {
      stage.current?.setSpin((e.clientX / innerWidth - 0.5) * 0.35, (e.clientY / innerHeight - 0.5) * 0.12)
    }
  }
  const release = () => {
    drag.current = null
    stage.current?.setSpin(0, 0)
  }

  return (
    <section ref={section} id="marble" className="marble" data-tone="dark" style={{ height: `${marbles.length * 115}svh` }}>
      <div ref={pin} className="pin marble__pin">
        <canvas
          ref={canvas}
          className="media marble__canvas"
          role="img"
          aria-label={`Slab of ${marbles[active].name}`}
          onPointerDown={grab}
          onPointerMove={turn}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
        />
        <h2 className="marble__heading">Six stones, up close</h2>
        {marbles.map((m, i) => (
          <div key={m.name} ref={(el) => void (plates.current[i] = el)} className="marble__plate" aria-hidden={i !== active}>
            <h3 aria-label={m.name}>
              {[...m.name].map((letter, l) => (
                <span key={l} className="mask" aria-hidden="true">
                  <span className="letter">{letter}</span>
                </span>
              ))}
            </h3>
            <p>{m.note}</p>
          </div>
        ))}
        <div className="marble__controls">
          <div className="finish" role="group" aria-label="Surface finish">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={polished === value}
                onClick={() => {
                  setPolished(value)
                  stage.current?.setPolished(value)
                }}
              >
                {value ? 'Polished' : 'Honed'}
              </button>
            ))}
          </div>
          <ul className="marble__index">
            {marbles.map((m, i) => (
              <li key={m.name}>
                <button
                  type="button"
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => section.current && scrollToTarget(pinnedOffset(section.current, toProgress(i)))}
                >
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function StillMarble() {
  return (
    <section id="marble" className="marble marble--still" data-tone="dark">
      <h2>Six stones, up close</h2>
      <ul>
        {marbles.map((m) => (
          <li key={m.name} style={{ backgroundColor: m.ground, color: m.ink }}>
            <img src={asset(m.image, 'sm')} alt={`Slab of ${m.name}`} loading="lazy" />
            <h3>{m.name}</h3>
            <p>{m.note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
