import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE, works } from '../data/site'
import { useVariantMeta } from './Shared'

const lines = ['BACKEND', 'SYSTEMS', 'CRAFT']

/** Abstract rack-like grid of nodes. Deterministic, no image asset. */
function Grid() {
  const cells = Array.from({ length: 12 * 7 }, (_, i) => i)
  return (
    <svg aria-hidden="true" className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 120 70" preserveAspectRatio="xMidYMid slice">
      {cells.map((i) => {
        const x = (i % 12) * 10 + 5
        const y = Math.floor(i / 12) * 10 + 5
        const on = (i * 7) % 5 === 0
        return (
          <g key={i}>
            <rect x={x - 3.5} y={y - 2} width="7" height="4" rx="0.6" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="0.2" />
            <circle cx={x + 2.2} cy={y} r="0.5" fill={on ? '#FF7A1A' : '#fff'} fillOpacity={on ? 0.95 : 0.2} />
          </g>
        )
      })}
    </svg>
  )
}

export default function V4Type() {
  useVariantMeta('/v4-type')
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    if (!menu) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [menu])

  return (
    <div className="variant-root min-h-screen bg-[#0b0806] text-white font-sans">
      <main>
        <section className="relative h-screen min-h-[560px] overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 85%, rgba(255,122,26,0.38), rgba(11,8,6,0) 60%)' }} />
          <Grid />
          <div aria-hidden="true" className="absolute left-[-10%] right-[-10%] bottom-[14%] h-[60%] rounded-[50%] border-t-2 border-[#FF7A1A]" style={{ boxShadow: '0 -10px 40px rgba(255,122,26,0.45)' }} />
          <header className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-8 py-5 text-[11px] uppercase tracking-widest">
            <h1 className="text-white/60 max-w-[10rem] leading-snug font-normal">{SITE.name} <span className="sr-only">· </span><span className="block">{SITE.role}</span></h1>
            <a href={SITE.links.email} className="text-white/80 hover:text-white">Get in touch</a>
            <span className="flex items-center gap-3">
              <span className="text-white/50">EN</span>
              <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" className="border border-white/40 px-3 py-1.5 hover:bg-white hover:text-black transition-colors">Menu</button>
            </span>
          </header>
          <h2 className="relative z-10 h-full flex flex-col justify-center items-center text-center font-black leading-[0.82] tracking-tighter uppercase text-[clamp(3.2rem,17vw,15rem)]">
            {lines.map((l) => <span key={l} className="block">{l}</span>)}
          </h2>
          <div className="absolute bottom-6 inset-x-5 sm:inset-x-8 z-20 border-t border-white/30 pt-3 grid grid-cols-3 text-[10px] sm:text-[11px] uppercase tracking-widest text-white/75">
            <span>Distributed Systems</span>
            <span className="text-center">Platform &amp; Auth</span>
            <span className="text-right">Product Builds</span>
          </div>
        </section>

        <section id="work" className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
          <h2 className="text-xs uppercase tracking-[0.3em] text-[#FF7A1A]">Work</h2>
          <ol className="mt-8 divide-y divide-white/15 border-y border-white/15">
            {works.map((w, i) => (
              <li key={w.id}>
                <Link to={w.href} className="grid sm:grid-cols-[4rem_1fr_auto] gap-2 sm:gap-6 py-7 group items-baseline">
                  <span className="text-white/35 font-mono text-sm">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block text-3xl sm:text-5xl font-extrabold uppercase tracking-tight group-hover:text-[#FF7A1A] transition-colors">{w.name}</span>
                    <span className="block mt-2 text-white/60 max-w-2xl">{w.problem}</span>
                  </span>
                  <span className="text-[11px] uppercase tracking-widest text-white/45">{w.tag}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[75] bg-[#0b0806] flex flex-col justify-center px-8">
          <button type="button" onClick={() => setMenu(false)} className="absolute top-5 right-5 border border-white/40 px-3 py-1.5 text-[11px] uppercase tracking-widest">Close</button>
          <nav className="text-5xl sm:text-7xl font-black uppercase tracking-tight space-y-2">
            <a href="#work" onClick={() => setMenu(false)} className="block hover:text-[#FF7A1A]">Work</a>
            <Link to="/tools" className="block hover:text-[#FF7A1A]">Tools</Link>
            <Link to="/about" className="block hover:text-[#FF7A1A]">About</Link>
            <a href={SITE.links.github} target="_blank" rel="noopener noreferrer" className="block hover:text-[#FF7A1A]">GitHub ↗</a>
            <a href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer" className="block hover:text-[#FF7A1A]">LinkedIn ↗</a>
          </nav>
        </div>
      )}
    </div>
  )
}
