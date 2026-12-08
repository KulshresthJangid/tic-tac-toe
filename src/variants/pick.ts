import { useSyncExternalStore } from 'react'

// Picks which of the seven portfolio designs a visitor sees at "/".
// - ?v=1..7 forces one (handy for sharing a specific design)
// - otherwise random, never the same design twice in a row for the same browser
// - a new design on every page load (refresh), so repeat visitors see all seven
// - headless browsers (the SEO prerender) always get design 1, so the static HTML is deterministic
export interface VariantMeta {
  n: 1 | 2 | 3 | 4 | 5 | 6 | 7
  path: string
  name: string
  blurb: string
}

export const VARIANTS: VariantMeta[] = [
  { n: 1, path: '/v1-axon', name: 'AXON', blurb: 'Engineering logbook' },
  { n: 2, path: '/v2-metrics', name: 'Metrics', blurb: 'Reliability, measured' },
  { n: 3, path: '/v3-profile', name: 'Profile', blurb: 'Bento profile' },
  { n: 4, path: '/v4-type', name: 'Atelier', blurb: 'Bold typographic' },
  { n: 5, path: '/v5-tunnel', name: 'Tunnel', blurb: 'Project gallery' },
  { n: 6, path: '/v6-dots', name: 'Dots', blurb: 'Dot-matrix hands' },
  { n: 7, path: '/v7-folds', name: 'Folds', blurb: 'Paper-craft slider' },
]

const LAST_KEY = 'bwk-design-last'


function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export function pickVariant(): VariantMeta['n'] {
  if (typeof window === 'undefined') return 1
  const forced = Number(new URLSearchParams(window.location.search).get('v'))
  if (forced >= 1 && forced <= VARIANTS.length) return forced as VariantMeta['n']
  if (navigator.webdriver) return 1
  const last = Number(safe(() => localStorage.getItem(LAST_KEY), null))
  const pool = VARIANTS.map((v) => v.n).filter((n) => n !== last)
  const next = pool[Math.floor(Math.random() * pool.length)]
  safe(() => localStorage.setItem(LAST_KEY, String(next)), null)
  return next
}

/** Shuffle button: pick a different design now. */
export function reshuffle(current: number): VariantMeta['n'] {
  const pool = VARIANTS.map((v) => v.n).filter((n) => n !== current)
  const next = pool[Math.floor(Math.random() * pool.length)]
  safe(() => localStorage.setItem(LAST_KEY, String(next)), null)
  setDesign(next)
  return next
}

// --- Current design, shared by the home page and every inner page ---------------------------
// Chosen once per page load (random), then kept while the visitor clicks around, so a project or
// About page always matches the design they landed on. A full reload picks again.
let chosen: VariantMeta['n'] | undefined
const listeners = new Set<() => void>()

export function getDesign(): VariantMeta['n'] {
  if (!chosen) chosen = pickVariant()
  return chosen
}

export function setDesign(n: VariantMeta['n']) {
  if (chosen === n) return
  chosen = n
  listeners.forEach((l) => l())
}

export function useDesign(): VariantMeta['n'] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getDesign,
    () => 1,
  )
}
