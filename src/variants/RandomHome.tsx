import { lazy, Suspense, useState } from 'react'
import { getDesign } from './pick'
import CraftLoader from './CraftLoader'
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
/** "/" shows one of the seven designs at random (see pick.ts), behind a short loader. */
export default function RandomHome() {
  const [n] = useState(getDesign)
  // Headless browsers (the SEO prerender) skip the loader so the static HTML has real content.
  // `?loader` forces it on in automated browsers, so the animation can be tested and screenshotted.
  const [loading, setLoading] = useState(
    () => typeof navigator !== 'undefined' && (!navigator.webdriver || new URLSearchParams(window.location.search).has('loader')),
  )
  const V = MAP[n]
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-[#070707]" />}>
        <V />
        <SiteFooter />
      </Suspense>
      {loading && <CraftLoader n={n} onDone={() => setLoading(false)} />}
    </>
  )
}
