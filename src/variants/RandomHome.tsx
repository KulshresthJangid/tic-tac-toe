import { lazy, Suspense, useEffect, useState } from 'react'
import { VARIANTS, getDesign } from './pick'
import SiteFooter from './SiteFooter'

// One design per visit, so load only the chosen one. Mobile visitors were downloading every design.
const MAP = {
  1: lazy(() => import('./V1Axon')),
  2: lazy(() => import('./V2Metrics')),
  3: lazy(() => import('./V3Profile')),
  4: lazy(() => import('./V4Type')),
  5: lazy(() => import('./V5Tunnel')),
  6: lazy(() => import('./V6Dots')),
  7: lazy(() => import('./V7Folds')),
} as const
const LOADER_MS = 1700

/** Full-screen "crafting" loader. The chosen design renders underneath, so it is ready when the loader lifts. */
function Loader({ onDone }: { onDone: () => void }) {
  const [tick, setTick] = useState(0)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ms = reduced ? 500 : LOADER_MS
    const cycle = window.setInterval(() => setTick((t) => t + 1), 260)
    const out = window.setTimeout(() => setLeaving(true), ms)
    const done = window.setTimeout(onDone, ms + 450)
    return () => {
      clearInterval(cycle)
      clearTimeout(out)
      clearTimeout(done)
    }
  }, [onDone])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] grid place-items-center bg-[#050505] text-white transition-opacity duration-[450ms]"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? 'none' : 'auto' }}
    >
      <style>{`@keyframes bwk-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes bwk-spin{to{transform:rotate(360deg)}}`}</style>
      <div className="w-[min(320px,80vw)] text-center font-mono">
        <div className="mx-auto mb-8 relative w-14 h-14" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border border-white/15" />
          <span className="absolute inset-0 rounded-full border-t-2 border-[#9B8CFF]" style={{ animation: 'bwk-spin 0.9s linear infinite' }} />
          <span className="absolute inset-3 rounded-full border-b-2 border-[#FFB347]" style={{ animation: 'bwk-spin 1.4s linear infinite reverse' }} />
        </div>
        <p className="text-sm tracking-[0.25em] uppercase">
          Crafting your design<span aria-hidden="true">{'.'.repeat((tick % 3) + 1)}</span>
        </p>
        <div className="mt-6 h-px bg-white/15 overflow-hidden">
          <div className="h-px bg-[#9B8CFF] origin-left" style={{ animation: `bwk-bar ${LOADER_MS}ms cubic-bezier(.3,.7,.2,1) forwards` }} />
        </div>
        <ul className="mt-5 flex justify-center gap-2" aria-hidden="true">
          {VARIANTS.map((v, i) => (
            <li key={v.n} className="w-2 h-2 rounded-sm transition-colors" style={{ background: i === tick % VARIANTS.length ? '#9B8CFF' : 'rgba(255,255,255,0.18)' }} />
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-white/40 h-4" aria-hidden="true">{VARIANTS[tick % VARIANTS.length].blurb}</p>
      </div>
    </div>
  )
}

/** "/" shows one of the seven designs at random (see pick.ts), behind a short loader. */
export default function RandomHome() {
  const [n] = useState(getDesign)
  // Headless browsers (the SEO prerender) skip the loader so the static HTML has real content.
  const [loading, setLoading] = useState(() => typeof navigator !== 'undefined' && !navigator.webdriver)
  const V = MAP[n]
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-[#070707]" />}>
        <V />
        <SiteFooter />
      </Suspense>
      {loading && <Loader onDone={() => setLoading(false)} />}
    </>
  )
}
