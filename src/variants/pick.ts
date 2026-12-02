// Picks which of the five portfolio designs a visitor sees at "/".
// - ?v=1..5 forces one (handy for sharing a specific design)
// - otherwise random, never the same design twice in a row for the same browser
// - a new design on every page load (refresh), so repeat visitors see all five
// - headless browsers (the SEO prerender) always get design 1, so the static HTML is deterministic
export interface VariantMeta {
  n: 1 | 2 | 3 | 4 | 5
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
]

const LAST_KEY = 'bwk-design-last'

export function isVariantPath(pathname: string): boolean {
  const p = pathname.replace(/\/+$/, '') || '/'
  return p === '/' || VARIANTS.some((v) => v.path === p)
}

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
  if (forced >= 1 && forced <= 5) return forced as VariantMeta['n']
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
  return next
}
