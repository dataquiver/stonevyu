export type Size = 'lg' | 'sm'

/** Path to an optimised file in public/assets. `name` is e.g. "kitchens/walnut-marble-island". */
export const asset = (name: string, size: Size = 'lg', ext: 'avif' | 'webp' = 'webp') =>
  `./assets/${name}-${size}.${ext}`

export const frame = (sequence: string, index: number) =>
  `./assets/${sequence}/${String(index).padStart(3, '0')}.webp`
