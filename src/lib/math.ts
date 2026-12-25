export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Progress of `v` through the range a to b, clamped to 0..1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))

/** As `range`, eased at both ends. */
export const smooth = (v: number, a: number, b: number) => {
  const t = range(v, a, b)
  return t * t * (3 - 2 * t)
}

/** Fades in over a..b and out over c..d. */
export const window4 = (v: number, a: number, b: number, c: number, d: number) => smooth(v, a, b) * (1 - smooth(v, c, d))
