import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAnalytics } from '../lib/analytics'
import ConsentBanner from '../components/ConsentBanner'

/** Private tools keep the plain site chrome. Every public page brings its own design (see src/design/DesignShell.tsx). */
const PRIVATE = ['/admin', '/ai-ml', '/dsa']

/** Scroll to #anchors on route changes, which React Router does not do by itself. */
function useHashScroll() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 })
      return
    }
    const id = hash.slice(1)
    let tries = 0
    const tick = () => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else if (tries++ < 20) window.setTimeout(tick, 50)
    }
    tick()
  }, [pathname, hash])
}

export default function MainLayout({ children }: { children: ReactNode }) {
  useHashScroll()
  useAnalytics()
  const { pathname } = useLocation()
  const isPrivate = PRIVATE.some((p) => pathname === p || pathname.startsWith(p + '/') || pathname.startsWith(p + '-'))

  if (!isPrivate) {
    return (
      <>
        {children}
        <ConsentBanner />
      </>
    )
  }
  return (
    <div className="grain min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">{children}</main>
    </div>
  )
}
