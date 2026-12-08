import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Code2, LayoutGrid, Mic, Play, Radar, Search, Sparkles, Timer, Webhook } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePageMeta } from '../hooks/usePageMeta'
import LogoMark from '../components/LogoMark'
import { SITE } from '../data/site'
import { tools, TOOL_CATEGORIES, type Tool, type ToolCategory } from '../data/tools'

const ICONS: Record<Tool['icon'], ReactNode> = {
  mic: <Mic size={26} />,
  timer: <Timer size={26} />,
  radar: <Radar size={26} />,
  webhook: <Webhook size={26} />,
}

const CAT_ICON: Record<ToolCategory, ReactNode> = {
  Developer: <Code2 size={18} />,
  Productivity: <Timer size={18} />,
  AI: <Sparkles size={18} />,
}

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/tools', label: 'Tools' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

const GOLD = '#e4d3ad'

function Github({ size = 20 }: { size?: number }) {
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

export default function Tools() {
  usePageMeta(
    'Tools I Built and Run Live | Kulshresth Jangid',
    'Tools Kulshresth Jangid built and runs on his own server: a Hinglish transcriber, a time tracker, a lead finder and a webhook proxy.',
    {
      canonical: 'https://buildwithkulshresth.com/tools',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Tools by Kulshresth Jangid',
        itemListElement: tools.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.name,
          url: t.href.startsWith('/') ? `https://buildwithkulshresth.com${t.href}` : t.href,
        })),
      },
    },
  )

  const [cat, setCat] = useState<ToolCategory | 'All'>('All')
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: tools.length }
    for (const t of tools) c[t.category] = (c[t.category] ?? 0) + 1
    return c
  }, [])
  const cats = TOOL_CATEGORIES.filter((c) => counts[c])

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return tools.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false
      if (!needle) return true
      return `${t.name} ${t.description} ${t.tags.join(' ')}`.toLowerCase().includes(needle)
    })
  }, [cat, q])

  const circleBtn = 'hidden sm:grid w-10 h-10 grid place-items-center rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors'

  return (
    <div className="min-h-screen overflow-x-hidden text-[#efe8da]" style={{ background: 'radial-gradient(1200px 600px at 78% 8%, rgba(228,211,173,0.07), transparent 60%), #0a0a0b' }}>
      <header className="border-b border-white/[0.07]">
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
                  className={`px-5 py-2.5 rounded-xl text-[15px] transition-colors ${on ? 'bg-white/[0.08] text-white' : 'text-white/65 hover:text-white'}`}
                >
                  {l.label}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <a className={circleBtn} href={SITE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={20} /></a>
            <a className={circleBtn} href={SITE.links.x} target="_blank" rel="noopener noreferrer" aria-label="X"><XMark /></a>
            <a
              href={SITE.links.email}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl px-4 sm:px-5 py-2.5 text-[15px] font-medium text-[#141312] whitespace-nowrap"
              style={{ background: '#f1e9da' }}
            >
              Get in touch <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <nav aria-label="Primary mobile" className="md:hidden flex gap-1 overflow-x-auto px-5 pb-3 text-sm">
          {NAV.map((l) => (
            <Link key={l.to} to={l.to} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${l.to === '/tools' ? 'bg-white/[0.08] text-white' : 'text-white/60'}`}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-center">
          <div className="sm:pl-12">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/65">
              <span className="w-1.5 h-1.5 rounded-full bg-[#efe8da]" /> / tools
            </span>
            <h1 className="mt-8 text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
              A collection of useful tools I build and <span style={{ color: GOLD }}>use.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg text-white/55 leading-relaxed">
              Small products that run on my own server. Each one solves a problem I had, and you can open the ones that are public.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#all-tools"
                className="inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 font-medium text-[#141312]"
                style={{ background: '#f1e9da' }}
              >
                <Play size={15} fill="currentColor" /> Explore tools
              </a>
              <a
                href={SITE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 px-6 py-3.5 font-medium text-white/90 hover:bg-white/[0.05] transition-colors"
              >
                <Github size={18} /> View on GitHub
              </a>
            </div>
          </div>

          <div aria-hidden="true" className="relative hidden lg:block h-[380px]">
            {[
              { l: '58%', t: '20%', w: 210, h: 300, o: 0.35, r: -6 },
              { l: '36%', t: '12%', w: 220, h: 320, o: 0.6, r: -9 },
              { l: '8%', t: '2%', w: 250, h: 340, o: 1, r: -12 },
            ].map((c, i) => (
              <div
                key={i}
                className="absolute rounded-[34px] border border-white/15"
                style={{
                  left: c.l,
                  top: c.t,
                  width: c.w,
                  height: c.h,
                  opacity: c.o,
                  transform: `perspective(900px) rotateY(-24deg) rotateZ(${c.r}deg)`,
                  background: 'linear-gradient(150deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03) 55%, rgba(228,211,173,0.10))',
                  boxShadow: i === 2 ? `0 30px 80px rgba(0,0,0,0.55), inset 0 -2px 0 rgba(228,211,173,0.55)` : '0 20px 50px rgba(0,0,0,0.4)',
                }}
              >
                {i === 2 && (
                  <span className="absolute inset-0 grid place-items-center" style={{ color: GOLD }}>
                    <Code2 size={64} strokeWidth={1.4} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section id="all-tools" className="border-t border-white/[0.07]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid lg:grid-cols-[260px_1fr] gap-10">
            <aside aria-label="Categories" className="min-w-0">
              <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
              <div className="mt-5 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
                {(['All', ...cats] as (ToolCategory | 'All')[]).map((c) => {
                  const on = cat === c
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCat(c)}
                      aria-pressed={on}
                      className={`flex items-center justify-between gap-6 rounded-xl px-4 py-3 text-left whitespace-nowrap transition-colors ${on ? 'bg-white/[0.08] text-white' : 'text-white/60 hover:text-white hover:bg-white/[0.04]'}`}
                    >
                      <span className="flex items-center gap-3">
                        {c === 'All' ? <LayoutGrid size={18} /> : CAT_ICON[c]}
                        {c === 'All' ? 'All Tools' : c}
                      </span>
                      <span className="text-sm text-white/45">{counts[c]}</span>
                    </button>
                  )
                })}
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <h2 className="text-3xl font-semibold tracking-tight">{cat === 'All' ? 'All Tools' : cat}</h2>
                  <p className="mt-2 text-white/55">
                    {tools.length} tools running on my server. More get added here when they go live.
                  </p>
                </div>
                <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 w-full sm:w-80 focus-within:border-white/30">
                  <Search size={18} className="text-white/55" />
                  <input
                    ref={input}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search tools..."
                    aria-label="Search tools"
                    className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-white/40"
                  />
                  <kbd className="hidden sm:block rounded-md bg-white/[0.07] px-2 py-0.5 text-xs text-white/50">⌘K</kbd>
                </label>
              </div>

              <ul className="mt-8 grid sm:grid-cols-2 gap-5">
                {shown.map((t) => {
                  const body = (
                    <>
                      <span className="grid place-items-center w-[72px] h-[72px] shrink-0 rounded-2xl bg-white/[0.05] border border-white/[0.06]" style={{ color: GOLD }}>
                        {ICONS[t.icon]}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xl font-semibold tracking-tight pr-7">{t.name}</span>
                        <span className="block mt-1.5 text-[15px] leading-relaxed text-white/55">{t.description}</span>
                        <span className="mt-4 flex flex-wrap gap-2">
                          {t.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-white/[0.06] px-3.5 py-1 text-[13px] text-white/70">{tag}</span>
                          ))}
                          <span className="rounded-full border border-white/10 px-3.5 py-1 text-[13px] text-white/45">{t.access}</span>
                        </span>
                      </span>
                      <ArrowUpRight size={18} className="absolute top-6 right-6 text-white/55 group-hover:text-white transition-colors" />
                    </>
                  )
                  const cls = 'group relative flex gap-5 rounded-3xl border border-white/[0.09] bg-white/[0.025] p-6 hover:border-white/25 hover:bg-white/[0.045] transition-colors'
                  return (
                    <li key={t.id}>
                      {t.external ? (
                        <a href={t.href} className={cls}>{body}</a>
                      ) : (
                        <Link to={t.href} className={cls}>{body}</Link>
                      )}
                    </li>
                  )
                })}
              </ul>
              {shown.length === 0 && <p className="mt-10 text-white/55">No tool matches "{q}". Clear the search to see all {tools.length}.</p>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/50">
          <span>{SITE.name}</span>
          <Link className="hover:text-white" to="/projects">Case studies</Link>
          <Link className="hover:text-white" to="/privacy">Privacy</Link>
          <Link className="hover:text-white" to="/terms">Terms</Link>
        </div>
      </footer>
    </div>
  )
}
