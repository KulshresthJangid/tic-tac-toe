import { useEffect, useState } from 'react'
import { VARIANTS, type VariantMeta } from './pick'

type N = VariantMeta['n']
type Tone = 'b' | 't' | 'a' | 'h' // block outline, thin text bar, accent block, headline bar
type Shape = { x: number; y: number; w: number; h: number; tone: Tone; rx?: number }

const R = (x: number, y: number, w: number, h: number, tone: Tone = 'b', rx = 0): Shape => ({ x, y, w, h, tone, rx })

// Each design is a rough 160 x 90 sketch of its first screen, drawn in its own colours.
// Order matters: shapes are drawn one after another, top of the page first.
interface Sketch {
  bg: string
  ink: string
  accent: string
  shapes: Shape[]
}

function dots(): Shape[] {
  // Design 6: two banks of dots with a mound each, like its dot-matrix hands.
  const out: Shape[] = []
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 15 - r; c++) {
      out.push(R(6 + c * 3.6, 44 + r * 3.4, 1.4, 1.4, 't', 0.7))
      out.push(R(154 - c * 3.6 - 1.4, 44 + r * 3.4, 1.4, 1.4, 't', 0.7))
    }
  }
  return out
}

export const SKETCHES: Record<N, Sketch> = {
  1: {
    bg: '#000000', ink: '#ffffff', accent: '#9B8CFF',
    shapes: [
      R(6, 5, 24, 2, 't'), R(6, 12, 7, 4, 'b'), R(15, 12, 9, 4, 'b'), R(26, 12, 8, 4, 'b'),
      R(6, 24, 62, 8, 'h'), R(6, 35, 50, 8, 'h'),
      R(96, 14, 54, 2, 't'), R(96, 19, 48, 2, 't'), R(96, 24, 52, 2, 't'),
      R(96, 36, 50, 2, 't'), R(96, 41, 44, 2, 't'), R(96, 53, 40, 2, 't'),
      R(6, 54, 80, 0.6, 'b'), R(10, 49, 26, 3, 'a'),
      R(6, 64, 80, 0.6, 'b'), R(10, 59, 22, 3, 't'),
      R(6, 74, 80, 0.6, 'b'), R(10, 69, 30, 3, 't'),
    ],
  },
  2: {
    bg: '#020307', ink: '#F2EDE4', accent: '#8DB4E8',
    shapes: [
      R(6, 5, 34, 2, 't'),
      R(6, 12, 28, 9, 'h'), R(134, 12, 20, 9, 'h'),
      R(6, 24, 22, 2, 't'), R(134, 24, 20, 2, 't'),
      R(56, 14, 48, 56, 'a', 22),
      R(66, 30, 28, 5, 'h'), R(68, 38, 24, 5, 'h'), R(64, 50, 32, 2, 't'), R(66, 55, 28, 2, 't'),
      R(6, 62, 28, 9, 'h'), R(134, 62, 20, 9, 'h'),
      R(6, 74, 26, 2, 't'), R(134, 74, 20, 2, 't'),
    ],
  },
  3: {
    bg: '#edebe6', ink: '#1B1B1B', accent: '#F26B21',
    shapes: [
      R(8, 16, 9, 9, 'a', 2.5), R(20, 17, 24, 2.4, 't'), R(20, 21.5, 16, 2, 't'),
      R(8, 32, 72, 7, 'h'), R(8, 42, 64, 7, 'h'), R(8, 52, 70, 7, 'h'), R(8, 62, 44, 7, 'h'),
      R(8, 74, 18, 6, 'a', 3), R(28, 74, 16, 6, 'b', 3), R(46, 74, 12, 6, 'b', 3),
      R(94, 14, 58, 12, 'b', 3), R(98, 18, 30, 2.4, 't'),
      R(94, 29, 18, 14, 'b', 3), R(115, 29, 18, 14, 'b', 3), R(136, 29, 16, 14, 'b', 3),
      R(94, 46, 58, 28, 'b', 3), R(98, 52, 24, 2, 't'), R(98, 58, 40, 2, 't'), R(98, 64, 34, 2, 't'),
    ],
  },
  4: {
    bg: '#0b0806', ink: '#ffffff', accent: '#FF7A1A',
    shapes: [
      R(6, 5, 22, 2, 't'), R(134, 5, 16, 5, 'b'),
      R(8, 18, 144, 17, 'h'), R(8, 39, 138, 17, 'h'), R(8, 60, 72, 17, 'a'),
      R(6, 84, 22, 2, 't'), R(70, 84, 22, 2, 't'), R(130, 84, 24, 2, 't'),
    ],
  },
  5: {
    bg: '#050402', ink: '#F4EEE6', accent: '#FFB347',
    shapes: [
      R(6, 5, 34, 2, 't'),
      R(10, 28, 38, 26, 'b', 1.5), R(112, 30, 36, 24, 'b', 1.5),
      R(54, 30, 18, 14, 'b', 1), R(88, 30, 18, 14, 'b', 1),
      R(62, 38, 36, 22, 'a', 1.5),
      R(118, 60, 26, 2, 't'), R(122, 65, 22, 2, 't'), R(120, 70, 24, 2, 't'),
      R(58, 66, 44, 8, 'h'), R(48, 77, 64, 2, 't'),
    ],
  },
  6: {
    bg: '#f7f7f5', ink: '#111111', accent: '#5a3fd6',
    shapes: [
      R(56, 5, 48, 7, 'b', 3.5), R(62, 7.5, 10, 2, 't'), R(76, 7.5, 8, 2, 't'),
      R(58, 20, 44, 6, 'h'), R(66, 29, 28, 6, 'h'),
      R(62, 39, 36, 2, 't'),
      R(70, 44, 20, 6, 'a', 3),
      ...dots(),
      R(30, 82, 12, 2, 't'), R(50, 82, 14, 2, 't'), R(72, 82, 10, 2, 't'), R(92, 82, 12, 2, 't'), R(114, 82, 14, 2, 't'),
    ],
  },
  7: {
    bg: '#f7c6b2', ink: '#1D1B2E', accent: '#2c6fe0',
    shapes: [
      R(6, 5, 20, 6, 'h'), R(116, 6, 8, 2, 't'), R(128, 6, 8, 2, 't'), R(140, 4, 14, 6, 'a', 3),
      R(6, 40, 1, 24, 'b'), R(10, 40, 18, 2.4, 'h'), R(10, 47, 22, 2, 't'), R(10, 53, 20, 2, 't'), R(10, 59, 24, 2, 't'),
      R(48, 30, 64, 14, 'h'), R(40, 47, 80, 14, 'h'),
      R(28, 56, 18, 14, 'a', 2), R(114, 40, 18, 14, 'a', 2),
      R(66, 72, 28, 8, 'a', 4),
    ],
  },
}

const FILL: Record<Tone, number> = { b: 0.06, t: 0.5, a: 0.32, h: 0.9 }
const DRAW_MS = 420
export const CRAFT_MS = 2300

export default function CraftLoader({ n, onDone }: { n: N; onDone: () => void }) {
  const s = SKETCHES[n]
  const meta = VARIANTS.find((v) => v.n === n)!
  const [leaving, setLeaving] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = reduced ? 500 : CRAFT_MS
  const step = (total - DRAW_MS * 2) / s.shapes.length
  // `?loader=60000` keeps the loader up that long, so the animation can be inspected frame by frame.
  const hold = typeof window === 'undefined' ? 0 : Number(new URLSearchParams(window.location.search).get('loader')) || 0
  const stay = Math.max(total, hold)

  useEffect(() => {
    const out = window.setTimeout(() => setLeaving(true), stay)
    const done = window.setTimeout(onDone, stay + 550)
    return () => {
      clearTimeout(out)
      clearTimeout(done)
    }
  }, [onDone, stay])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading the ${meta.name} design`}
      className="fixed inset-0 z-[100] grid place-items-center transition-opacity duration-[550ms]"
      style={{ background: s.bg, color: s.ink, opacity: leaving ? 0 : 1, pointerEvents: leaving ? 'none' : 'auto' }}
    >
      <style>{`
        @keyframes bwk-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
        @keyframes bwk-fill{from{fill-opacity:0}to{fill-opacity:var(--f)}}
        @keyframes bwk-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      `}</style>
      <div className="w-[min(760px,90vw)]">
        <svg viewBox="0 0 160 90" className="w-full h-auto" aria-hidden="true" shapeRendering="geometricPrecision">
          {s.shapes.map((p, i) => {
            const color = p.tone === 'a' ? s.accent : s.ink
            const delay = reduced ? 0 : i * step
            const dot = p.w < 2 && p.h < 2
            return (
              <rect
                key={i}
                x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx ?? 0}
                pathLength={1}
                fill={color}
                stroke={color}
                strokeOpacity={p.tone === 'b' ? 0.45 : 0.8}
                strokeWidth={p.h < 1 ? 0 : 0.35}
                style={{
                  ['--f' as string]: FILL[p.tone],
                  fillOpacity: reduced ? FILL[p.tone] : 0,
                  strokeDasharray: 1,
                  strokeDashoffset: reduced ? 0 : 1,
                  animation: reduced
                    ? undefined
                    : `bwk-draw ${dot ? 200 : DRAW_MS}ms cubic-bezier(.4,.1,.2,1) ${delay}ms forwards, bwk-fill ${DRAW_MS}ms ease-out ${delay + (dot ? 0 : DRAW_MS * 0.7)}ms forwards`,
                }}
              />
            )
          })}
        </svg>
        <div className="mt-6 flex items-center justify-between font-mono text-[11px] tracking-[0.22em] uppercase" aria-hidden="true">
          <span>Crafting {meta.name}</span>
          <span style={{ opacity: 0.55 }}>{meta.blurb}</span>
        </div>
        <div className="mt-3 h-px overflow-hidden" style={{ background: 'color-mix(in srgb, currentColor 18%, transparent)' }} aria-hidden="true">
          <div className="h-px origin-left" style={{ background: s.accent, animation: `bwk-bar ${total}ms cubic-bezier(.3,.7,.2,1) forwards` }} />
        </div>
      </div>
    </div>
  )
}
