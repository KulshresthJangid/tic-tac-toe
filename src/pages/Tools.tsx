import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Code2, LayoutGrid, Play, Search, Sparkles, Timer } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePageMeta } from '../hooks/usePageMeta'
import ToolsShell, { GithubMark, ToolIcon } from '../components/ToolsShell'
import { SITE } from '../data/site'
import { tools, TOOL_CATEGORIES, type ToolCategory } from '../data/tools'

const CAT_ICON: Record<ToolCategory, ReactNode> = {
  Developer: <Code2 size={18} />,
  Productivity: <Timer size={18} />,
  AI: <Sparkles size={18} />,
}

const CARD_R = 'rounded-[min(calc(var(--radius)*1.4),28px)]'
const BTN_R = 'rounded-[min(calc(var(--radius)*0.6),14px)]'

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
        itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `https://buildwithkulshresth.com/tools/${t.id}` })),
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

  return (
    <ToolsShell>
      <main>
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-center">
          <div className="sm:pl-12">
            <span className="tl-fill tl-hair border inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm tl-soft">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--fg)' }} /> / tools
            </span>
            <h1 className="dz-head mt-8 text-[clamp(2.4rem,6vw,4.5rem)]" style={{ lineHeight: 1.05 }}>
              A collection of useful tools I build and <span className="dz-accent">use.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg tl-soft leading-relaxed">
              Small products that run on my own server. Each one solves a problem I had, and you can open the ones that are public.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#all-tools" className={`tl-solid inline-flex items-center gap-2.5 px-6 py-3.5 font-medium ${BTN_R}`}>
                <Play size={15} fill="currentColor" /> Explore tools
              </a>
              <a
                href={SITE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className={`tl-hair tl-fill-hover border inline-flex items-center gap-2.5 px-6 py-3.5 font-medium transition-colors ${BTN_R}`}
              >
                <GithubMark size={18} /> View on GitHub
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
                className="tl-hair absolute border"
                style={{
                  left: c.l,
                  top: c.t,
                  width: c.w,
                  height: c.h,
                  opacity: c.o,
                  borderRadius: 'min(calc(var(--radius) * 1.7), 34px)',
                  transform: `perspective(900px) rotateY(-24deg) rotateZ(${c.r}deg)`,
                  background: 'linear-gradient(150deg, color-mix(in srgb, var(--fg) 13%, transparent), color-mix(in srgb, var(--fg) 3%, transparent) 55%, color-mix(in srgb, var(--accent) 14%, transparent))',
                  boxShadow: i === 2 ? 'inset 0 -2px 0 color-mix(in srgb, var(--accent) 60%, transparent), 0 30px 70px rgba(0,0,0,0.25)' : '0 20px 50px rgba(0,0,0,0.15)',
                }}
              >
                {i === 2 && (
                  <span className="dz-accent absolute inset-0 grid place-items-center">
                    <Code2 size={64} strokeWidth={1.4} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section id="all-tools" className="border-t tl-hair">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid lg:grid-cols-[260px_1fr] gap-10">
            <aside aria-label="Categories" className="min-w-0">
              <h2 className="dz-head text-2xl">Categories</h2>
              <div className="mt-5 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
                {(['All', ...cats] as (ToolCategory | 'All')[]).map((c) => {
                  const on = cat === c
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCat(c)}
                      aria-pressed={on}
                      className={`flex items-center justify-between gap-6 px-4 py-3 text-left whitespace-nowrap transition-colors ${BTN_R} ${on ? 'tl-on' : 'tl-soft tl-fill-hover hover:text-[color:var(--fg)]'}`}
                    >
                      <span className="flex items-center gap-3">
                        {c === 'All' ? <LayoutGrid size={18} /> : CAT_ICON[c]}
                        {c === 'All' ? 'All Tools' : c}
                      </span>
                      <span className="text-sm tl-faint">{counts[c]}</span>
                    </button>
                  )
                })}
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <h2 className="dz-head text-3xl">{cat === 'All' ? 'All Tools' : cat}</h2>
                  <p className="mt-2 tl-soft">{tools.length} tools running on my server. More get added here when they go live.</p>
                </div>
                <label className={`tl-fill tl-hair border flex items-center gap-3 px-4 py-3 w-full sm:w-80 focus-within:border-[color:var(--accent)] ${BTN_R}`}>
                  <Search size={18} className="tl-soft" />
                  <input
                    ref={input}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search tools..."
                    aria-label="Search tools"
                    className="flex-1 min-w-0 bg-transparent outline-none placeholder:opacity-50"
                  />
                  <kbd className="tl-fill hidden sm:block rounded-md px-2 py-0.5 text-xs tl-faint">⌘K</kbd>
                </label>
              </div>

              <ul className="mt-8 grid sm:grid-cols-2 gap-5">
                {shown.map((t) => (
                  <li key={t.id}>
                    <Link
                      to={`/tools/${t.id}`}
                      className={`group tl-hair tl-hair-hover relative flex gap-5 border p-6 transition-colors ${CARD_R}`}
                      style={{ background: 'var(--card)' }}
                    >
                      <span className="tl-fill tl-hair dz-accent grid place-items-center w-[72px] h-[72px] shrink-0 border rounded-[min(calc(var(--radius)*0.9),18px)]">
                        <ToolIcon name={t.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="dz-head block text-xl pr-7" style={{ lineHeight: 1.2 }}>{t.name}</span>
                        <span className="block mt-1.5 text-[15px] leading-relaxed tl-soft">{t.description}</span>
                        <span className="mt-4 flex flex-wrap gap-2">
                          {t.tags.map((tag) => (
                            <span key={tag} className="tl-fill rounded-full px-3.5 py-1 text-[13px] tl-soft">{tag}</span>
                          ))}
                          <span className="tl-hair rounded-full border px-3.5 py-1 text-[13px] tl-faint">{t.access}</span>
                        </span>
                      </span>
                      <ArrowUpRight size={18} className="tl-soft absolute top-6 right-6 group-hover:text-[color:var(--accent)] transition-colors" />
                    </Link>
                  </li>
                ))}
              </ul>
              {shown.length === 0 && <p className="mt-10 tl-soft">No tool matches "{q}". Clear the search to see all {tools.length}.</p>}
            </div>
          </div>
        </section>
      </main>
    </ToolsShell>
  )
}
