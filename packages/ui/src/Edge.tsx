import type { CSSProperties } from 'react'

const vars = (from: string, to?: string) => ({ '--from': from, background: to }) as CSSProperties

/** A bakery-box frill. `from` is the colour above the edge, `to` the colour below. */
export function Scallop({ from, to }: { from: string; to?: string }) {
  return (
    <div
      className="edge edge-scallop"
      style={{ ...vars(from), backgroundColor: to }}
      aria-hidden="true"
    />
  )
}

const BITE: [number, number, number][] = [
  [64, 0, 32], [94.7, 4.3, 9], [89.1, 18.2, 9], [77.6, 27.9, 9], [64, 31, 9],
  [50.4, 27.9, 9], [38.9, 18.2, 9], [33.3, 4.3, 9], [120, 22, 5], [133, 36, 3.5],
]

function BiteMark({ end }: { end?: boolean }) {
  return (
    <svg className={end ? 'edge-mark edge-mark-end' : 'edge-mark'} width="160" height="48" viewBox="0 0 160 48">
      {BITE.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </svg>
  )
}

/** Two bites out of the section above, echoing the bite in the logo's "C". */
export function Bite({ from, to }: { from: string; to: string }) {
  return (
    <div className="edge edge-bite" style={vars(from, to)} aria-hidden="true">
      <BiteMark />
      <BiteMark end />
    </div>
  )
}
