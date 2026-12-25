import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { prefersReducedMotion } from './env'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

let lenis: Lenis | null = null

/** Starts smooth scrolling and ties it to GSAP's clock. Skipped for reduced motion. */
export function startSmoothScroll() {
  if (prefersReducedMotion || lenis) return
  const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
  lenis = instance
  instance.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => instance.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.classList.toggle('is-locked', locked)
}

export function scrollToTarget(target: string | number) {
  const top =
    typeof target === 'number'
      ? target
      : (document.getElementById(target)?.getBoundingClientRect().top ?? 0) + window.scrollY
  if (lenis) lenis.scrollTo(top, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo({ top })
}

/** Scroll position at which `progress` (0..1) of a pinned section is reached. */
export function pinnedOffset(section: HTMLElement, progress: number) {
  const top = section.getBoundingClientRect().top + window.scrollY
  return top + (section.offsetHeight - window.innerHeight) * progress
}

interface ProgressOptions {
  start?: string
  end?: string
}

/**
 * Calls `onProgress` with 0..1 as the element scrolls past. The callback writes
 * styles directly, so scrolling never re-renders React. Everything is a pure
 * function of progress, which is what makes each scene play backwards cleanly.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  { start = 'top top', end = 'bottom bottom' }: ProgressOptions = {},
) {
  const callback = useRef(onProgress)
  useLayoutEffect(() => {
    callback.current = onProgress
  })
  useEffect(() => {
    if (!ref.current) return
    const run = (self: ScrollTrigger) => callback.current(self.progress)
    const trigger = ScrollTrigger.create({ trigger: ref.current, start, end, onUpdate: run, onRefresh: run })
    callback.current(trigger.progress)
    return () => trigger.kill()
  }, [ref, start, end])
}
