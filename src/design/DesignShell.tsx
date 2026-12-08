import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { SITE } from '../data/site'
import { VARIANTS, setDesign, useDesign } from '../variants/pick'
import { themeVars } from './theme'

const NAV = [
  { to: '/projects', label: 'Work' },
  { to: '/tools', label: 'Tools' },
  { to: '/blog', label: 'Notes' },
  { to: '/about', label: 'About' },
]

/** Header, footer and theme for every inner page. The look follows the design the visitor landed on. */
export default function DesignShell({ children }: { children: ReactNode }) {
  const n = useDesign()
  return (
    <div className="dz variant-root" style={themeVars(n)}>
      <header className="sticky top-0 z-40 backdrop-blur border-b dz-line" style={{ background: 'color-mix(in srgb, var(--bg) 82%, transparent)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-6">
          <Link to="/" className="dz-head text-base sm:text-lg" aria-label={`${SITE.name}, home`}>
            {SITE.name}
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-5 text-sm">
            {NAV.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'dz-accent' : 'dz-muted dz-link')}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">{children}</main>

      <footer className="border-t dz-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 grid gap-8 sm:grid-cols-[1.4fr_1fr] text-sm">
          <div>
            <p className="dz-head text-xl">{SITE.name}</p>
            <p className="mt-2 dz-muted max-w-md leading-relaxed">
              {SITE.role} in {SITE.location}. {SITE.positioning}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 dz-muted">
              <a className="dz-link" href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a className="dz-link" href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a className="dz-link" href={SITE.links.email}>Email</a>
              <Link className="dz-link" to="/privacy">Privacy</Link>
              <Link className="dz-link" to="/terms">Terms</Link>
            </p>
          </div>
          <div>
            <p className="dz-eyebrow">Design</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Switch design">
              {VARIANTS.map((v) => (
                <button
                  key={v.n}
                  type="button"
                  onClick={() => setDesign(v.n)}
                  aria-pressed={v.n === n}
                  className="dz-btn text-xs"
                  style={v.n === n ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}
                >
                  0{v.n} {v.name}
                </button>
              ))}
            </div>
            <Link to="/" className="inline-block mt-4 dz-muted dz-link">← Back to the home design</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
