import { useRef, useState } from 'react'
import { FrameSequence, type SequenceHandle } from '../components/FrameSequence'
import { Picture } from '../components/Picture'
import { journey, type Stage } from '../content'
import { frame } from '../lib/asset'
import { prefersReducedMotion } from '../lib/env'
import { clamp, lerp, range, smooth } from '../lib/math'
import { pinnedOffset, scrollToTarget, useScrollProgress } from '../lib/scroll'
import { useNear } from '../lib/useNear'

/** Share of each step's scroll in which it slides over the one before. */
const CUT = 0.34

/** Each step cuts in from a different side, like passes of the saw. */
const cuts = [
  () => 'none',
  (c: number) => `inset(${c}% 0 0 0)`,
  (c: number) => `inset(0 0 0 ${c}%)`,
  (c: number) => `inset(0 0 ${c}% 0)`,
  (c: number) => `inset(0 ${c}% 0 0)`,
  (c: number) => `inset(${c}% 0 0 0)`,
]

export function Journey() {
  return prefersReducedMotion ? <StillJourney /> : <LiveJourney />
}

function LiveJourney() {
  const section = useRef<HTMLElement>(null)
  const scenes = useRef<(HTMLElement | null)[]>([])
  const sequences = useRef<(SequenceHandle | null)[]>([])
  const rail = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const near = useNear(section, '120% 0px')

  useScrollProgress(section, (p) => {
    // The first step needs no entrance and the last gets a moment to rest.
    const at = p * (journey.length - 1 + 0.75) + CUT
    scenes.current.forEach((scene, i) => {
      if (!scene) return
      const enter = smooth(at, i, i + CUT)
      const covered = at > i + 1 + CUT
      scene.style.visibility = (i === 0 || enter > 0) && !covered ? 'visible' : 'hidden'
      if (scene.style.visibility === 'hidden') return
      scene.style.clipPath = i === 0 ? 'none' : cuts[i]((1 - enter) * 100)
      const local = range(at, i, i + 1 + CUT)
      scene.style.setProperty('--zoom', String(lerp(1.16, 1, local)))
      const text = range(at, i + CUT * 0.7, i + CUT * 1.25)
      scene.style.setProperty('--text', String(i === 0 ? 1 : text))
      sequences.current[i]?.seek(range(at, i + 0.05, i + 1 + CUT * 0.6))
    })
    setActive(clamp(Math.floor(at - CUT / 2), 0, journey.length - 1))
    rail.current?.style.setProperty('--along', String(p))
  })

  return (
    <section ref={section} id="journey" className="journey" data-tone="dark" style={{ height: `${journey.length * 120}svh` }}>
      <div className="pin">
        {journey.map((step, i) => (
          <article key={step.name} ref={(el) => void (scenes.current[i] = el)} className={`step step--${step.frame}`} aria-hidden={i !== active}>
            <div className="step__media">
              {step.sequence ? (
                <FrameSequence ref={(el) => void (sequences.current[i] = el)} {...step.sequence} alt={step.alt} active={near} />
              ) : (
                <Picture name={step.image!} alt={step.alt} focus={step.focus} />
              )}
            </div>
            <div className="step__copy">
              {i === 0 && <h2>From Nature to Your Home</h2>}
              <h3>{step.name}</h3>
              <p>{step.text}</p>
            </div>
          </article>
        ))}
        <ol ref={rail} className="rail">
          {journey.map((step, i) => (
            <li key={step.name}>
              <button
                type="button"
                aria-current={i === active ? 'step' : undefined}
                onClick={() =>
                  section.current && scrollToTarget(pinnedOffset(section.current, Math.min(1, (i + 0.08) / (journey.length - 1 + 0.75))))
                }
              >
                {step.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function StillJourney() {
  const still = (step: Stage) =>
    step.sequence ? (
      <img src={frame(step.sequence.folder, Math.floor(step.sequence.frames / 2))} alt={step.alt} loading="lazy" />
    ) : (
      <Picture name={step.image!} alt={step.alt} />
    )
  return (
    <section id="journey" className="journey journey--still" data-tone="dark">
      <h2>From Nature to Your Home</h2>
      <ol>
        {journey.map((step) => (
          <li key={step.name}>
            {still(step)}
            <h3>{step.name}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
