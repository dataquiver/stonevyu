import { useEffect, useRef } from 'react'
import { Picture } from '../components/Picture'
import { roomNotes } from '../content'
import { prefersReducedMotion, useStillScenes } from '../lib/env'
import { lerp, range, smooth, window4 } from '../lib/math'
import { scrollToTarget, useScrollProgress } from '../lib/scroll'
import { HANDOVER, PrologueStage } from '../three/PrologueStage'

const headline = ['More Than', 'Tiles & Marble.', 'It’s a Lifestyle.']

function HeroCopy() {
  return (
    <>
      <h1 className="hero__title">
        {headline.map((line, i) => (
          <span key={line} className="line">
            <span style={{ transitionDelay: `${0.25 + i * 0.12}s` }}>{line}</span>
          </span>
        ))}
      </h1>
      <div className="hero__aside">
        <p>Discover extraordinary surfaces that transform spaces into timeless expressions of luxury.</p>
        <button type="button" className="button" onClick={() => scrollToTarget('collections')}>
          Explore Collections
        </button>
      </div>
    </>
  )
}

/** Scene one, the standing slab, and scene two, stone becoming a room. */
export function Prologue({ onReady }: { onReady: () => void }) {
  return useStillScenes ? <StillPrologue /> : <LivePrologue onReady={onReady} />
}

function LivePrologue({ onReady }: { onReady: () => void }) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const notes = useRef<(HTMLParagraphElement | null)[]>([])
  const stage = useRef<PrologueStage>(null)

  useEffect(() => {
    const scene = new PrologueStage(canvas.current!)
    stage.current = scene
    scene.load().catch(console.error)
    // The preloader lifts once the stone itself has been drawn.
    const timer = window.setInterval(() => {
      if (!scene.isReady) return
      window.clearInterval(timer)
      onReady()
    }, 60)
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pointermove', move)
      scene.dispose()
    }
  }, [onReady])

  useScrollProgress(section, (p) => {
    stage.current?.setProgress(p)
    const h = range(p, 0, HANDOVER)
    const t = range(p, HANDOVER, 1)

    if (hero.current) {
      const leave = smooth(h, 0.12, 0.46)
      hero.current.style.setProperty('--leave', String(leave))
      hero.current.style.visibility = leave === 1 ? 'hidden' : 'visible'
    }
    if (title.current) {
      const arrive = smooth(h, 0.84, 1)
      const leave = smooth(t, 0.09, 0.22)
      title.current.style.setProperty('--arrive', String(arrive))
      title.current.style.setProperty('--leave', String(leave))
      title.current.style.visibility = arrive > 0 && leave < 1 ? 'visible' : 'hidden'
    }
    notes.current.forEach((note, i) => {
      if (!note) return
      const { from, to } = roomNotes[i]
      const seen = window4(t, from, from + 0.035, to - 0.02, to + 0.015)
      note.style.opacity = String(seen)
      note.style.transform = `translateY(${(1 - seen) * 14}px)`
    })
    if (view.current) {
      // The finished room steps back into a frame on the pale page of the next section.
      const frame = smooth(t, 0.88, 1)
      view.current.style.clipPath = `inset(${lerp(0, 9, frame)}% ${lerp(0, 5, frame)}% ${lerp(0, 9, frame)}% ${lerp(0, 5, frame)}%)`
    }
    section.current?.classList.toggle('is-framed', t > 0.8)
  })

  return (
    <section ref={section} id="top" className="prologue" data-tone="dark">
      <div className="pin">
        <div ref={view} className="prologue__view">
          <canvas ref={canvas} className="media" aria-hidden="true" />
        </div>
        <div ref={hero} className="hero">
          <HeroCopy />
        </div>
        <h2 ref={title} className="prologue__title">
          <span>From Stone</span>
          <span>to Masterpiece</span>
        </h2>
        <div className="prologue__notes">
          {roomNotes.map((note, i) => (
            <p key={note.text} ref={(el) => void (notes.current[i] = el)}>
              {note.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

function StillPrologue() {
  return (
    <>
      <section id="top" className="hero hero--still" data-tone="dark" data-still={prefersReducedMotion ? 'motion' : 'webgl'}>
        <img className="hero__slab" src="./assets/hero/white-marble-gold-veins-sm.webp" alt="White marble slab with golden veins" />
        <HeroCopy />
      </section>
      <section className="still-room" data-tone="dark">
        <h2>From Stone to Masterpiece</h2>
        <p>One slab becomes a floor, and the floor becomes a room to live in.</p>
        <Picture
          name="interiors/marble-floor-living-room"
          alt="Living room with a polished white marble floor, marble walls and tall glass doors"
          portrait
          sizes="100vw"
        />
      </section>
    </>
  )
}
