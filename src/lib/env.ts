/** Facts about the visitor's device that decide how much motion and detail we use. */
const query = (q: string) => window.matchMedia(q).matches

export const prefersReducedMotion = query('(prefers-reduced-motion: reduce)')
export const isCompact = () => query('(max-width: 899px)')

export const hasWebGL = (() => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
})()

/** The still version of a section is shown for reduced motion or without WebGL. */
export const useStillScenes = prefersReducedMotion || !hasWebGL
