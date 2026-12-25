import type { Reason } from '../content'

/** Line icons drawn for this section. Each stroke is drawn on by scroll through --draw (0..1). */
const paths: Record<Reason['icon'], string[]> = {
  layers: ['M8 40 40 56 72 40', 'M8 52 40 68 72 52', 'M8 28 40 44 72 28 40 12Z', 'M26 20c6 6 8 10 15 11s9 6 14 6'],
  pair: ['M10 16h30v44H10z', 'M46 24h24v44H46z', 'M10 34c9 3 11 9 17 10s8 8 13 9', 'M46 58c6-3 8-10 13-12s7-6 11-7'],
  compass: ['M40 8v10', 'M40 18 20 70', 'M40 18 60 70', 'M14 50c14 12 38 12 52 0', 'M35 18a5 5 0 1 0 10 0 5 5 0 1 0-10 0'],
  route: ['M6 56h42V20H6z', 'M48 32h14l12 13v11H48', 'M16 60a6 6 0 1 0 12 0 6 6 0 1 0-12 0', 'M54 60a6 6 0 1 0 12 0 6 6 0 1 0-12 0', 'M6 32c10 2 14 8 22 8s12 5 20 5'],
}

export function ReasonIcon({ name }: { name: Reason['icon'] }) {
  return (
    <svg className="reason__icon" viewBox="0 0 80 80" aria-hidden="true">
      {paths[name].map((d, i) => (
        <path key={d} d={d} pathLength={1} style={{ ['--i' as string]: i }} />
      ))}
    </svg>
  )
}
