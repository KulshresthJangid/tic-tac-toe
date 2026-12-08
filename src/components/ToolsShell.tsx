import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mic, Radar, Timer, Webhook } from 'lucide-react'
import LogoMark from './LogoMark'
import { SITE } from '../data/site'
import type { Tool } from '../data/tools'
import { VARIANTS, setDesign, useDesign } from '../variants/pick'
import { themeVars } from '../design/theme'

export function ToolIcon({ name, size = 26 }: { name: Tool['icon']; size?: number }) {
  if (name === 'mic') return <Mic size={size} />
  if (name === 'timer') return <Timer size={size} />
  if (name === 'radar') return <Radar size={size} />
  return <Webhook size={size} />
}

export function GithubMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

function XMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/tools', label: 'Tools' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

/** Header, footer and colours for /tools and /tools/<id>. Layout is fixed; colours, fonts and corner radius follow the design the visitor landed on. */
export default function ToolsShell({ children }: { children: ReactNode }) {
  const n = useDesign()
  const circle = 'hidden sm:grid place-items-center w-10 h-10 rounded-full tl-soft hover:text-[color:var(--fg)] tl-fill-hover transition-colors'
  return (
    <div
      className="dz variant-root overflow-x-hidden"
      style={{ ...themeVars(n), background: 'radial-gradient(1200px 600px at 78% 8%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 60%), var(--bg)' }}
    >
      <header className="border-b tl-hair">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label={`${SITE.name}, home`}>
            <LogoMark size={32} />
            <span className="text-base sm:text-lg font-semibold tracking-tight">buildwithkulshresth</span>
          </Link>
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV.map((l) => {
              const on = l.to === '/tools'
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={on ? 'page' : undefined}
                  className={`px-5 py-2.5 text-[15px] transition-colors rounded-[min(calc(var(--radius)*0.6),14px)] ${on ? 'tl-on' : 'tl-soft hover:text-[color:var(--fg)]'}`}
                >
                  {l.label}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <a className={circle} href={SITE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GithubMark /></a>
            <a className={circle} href={SITE.links.x} target="_blank" rel="noopener noreferrer" aria-label="X"><XMark /></a>
            <a
              href={SITE.links.email}
              className="tl-solid ml-1 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-[15px] font-medium whitespace-nowrap rounded-[min(calc(var(--radius)*0.6),14px)]"
            >
              Get in touch <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <nav aria-label="Primary mobile" className="md:hidden flex gap-1 overflow-x-auto px-5 pb-3 text-sm">
          {NAV.map((l) => (
            <Link key={l.to} to={l.to} className={`px-3 py-1.5 whitespace-nowrap rounded-[min(calc(var(--radius)*0.5),10px)] ${l.to === '/tools' ? 'tl-on' : 'tl-soft'}`}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>

      {children}

      <footer className="border-t tl-hair">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-5 text-sm tl-faint">
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <span>{SITE.name}</span>
            <Link className="hover:text-[color:var(--fg)]" to="/projects">Case studies</Link>
            <Link className="hover:text-[color:var(--fg)]" to="/privacy">Privacy</Link>
            <Link className="hover:text-[color:var(--fg)]" to="/terms">Terms</Link>
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Switch design">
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
        </div>
      </footer>
    </div>
  )
}
