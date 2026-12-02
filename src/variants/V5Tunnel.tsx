import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE, works } from '../data/site'
import { DesignSwitcher, useVariantMeta, usePrefersReducedMotion } from './Shared'

const ACCENT = '#FFB347'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }

/** Generated title cards. No screenshots are bundled yet, so each card is typography, not a fake photo. */
function Card({ i, active, onClick }: { i: number; active: boolean; onClick: () => void }) {
  const w = works[i]
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      onClick={onClick}
      className="w-full h-full text-left p-5 flex flex-col justify-between border"
      style={{
        background: 'linear-gradient(160deg, #1a1612, #0a0807)',
        borderColor: active ? ACCENT : 'rgba(255,255,255,0.12)',
        boxShadow: active ? `0 0 40px ${ACCENT}33` : 'none',
      }}
    >
      <span className="font-mono text-[10px] tracking-widest text-white/45">{String(i + 1).padStart(2, '0')} / {w.cat}</span>
      <span className="text-3xl leading-none text-white" style={serif}>{w.name}</span>
      <span className="font-mono text-[10px] text-white/50 leading-snug">{w.stack.slice(0, 4).join(' · ')}</span>
    </button>
  )
}

function Tunnel({ sel, setSel }: { sel: number; setSel: (n: number) => void }) {
  const gap = 340
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ perspective: '900px', perspectiveOrigin: '50% 45%' }}>
      <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: `translateZ(${sel * gap}px)`, transition: 'transform 900ms cubic-bezier(.2,.7,.2,1)' }}>
        {works.map((_, i) => {
          const side = i % 4
          const base = `translate(-50%,-50%) translateZ(${-i * gap}px)`
          const t = [
            `${base} translateX(-360px) rotateY(70deg)`,
            `${base} translateX(360px) rotateY(-70deg)`,
            `${base} translateY(-230px) rotateX(-70deg)`,
            `${base} translateY(230px) rotateX(70deg)`,
          ][side]
          return (
            <div key={i} className="absolute left-1/2 top-[45%] w-[300px] h-[190px]" style={{ transform: t, transformStyle: 'preserve-3d' }}>
              <Card i={i} active={i === sel} onClick={() => setSel(i)} />
            </div>
          )
        })}
      </div>
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 20%, #050403 80%)' }} />
      <div className="absolute left-1/2 bottom-[30%] -translate-x-1/2 w-2 h-5 rounded-full" style={{ background: ACCENT, boxShadow: `0 0 18px ${ACCENT}` }} />
    </div>
  )
}

export default function V5Tunnel() {
  useVariantMeta('/v5-tunnel')
  const reduced = usePrefersReducedMotion()
  const [wide, setWide] = useState(false)
  const [sel, setSel] = useState(0)
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)')
    setWide(m.matches)
    const f = () => setWide(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  useEffect(() => {
    if (!wide || reduced) return
    const f = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') setSel((s) => Math.min(s + 1, works.length - 1))
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') setSel((s) => Math.max(s - 1, 0))
    }
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [wide, reduced])

  // Scroll wheel and trackpad walk the tunnel. At either end (or once the page itself is scrolled) the page scrolls normally.
  const last = useRef(-1000)
  const selRef = useRef(sel)
  selRef.current = sel
  useEffect(() => {
    if (!wide || reduced) return
    const onWheel = (e: WheelEvent) => {
      if (window.scrollY > 4) return
      const dir = Math.sign(e.deltaY)
      const cur = selRef.current
      if (!dir || (dir > 0 && cur >= works.length - 1) || (dir < 0 && cur <= 0)) return
      e.preventDefault()
      const now = performance.now()
      if (now - last.current < 650 || Math.abs(e.deltaY) < 4) return
      last.current = now
      setSel(cur + dir)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [wide, reduced])

  const w = works[sel]
  const useTunnel = wide && !reduced

  return (
    <div className="variant-root relative min-h-screen bg-[#050403] text-white">
      <main className={useTunnel ? 'relative h-screen overflow-hidden' : 'max-w-3xl mx-auto px-5 py-16'}>
        <h1 className={useTunnel ? 'absolute top-6 left-8 z-10 text-[11px] tracking-[0.3em] uppercase text-white/70' : 'text-[11px] tracking-[0.3em] uppercase text-white/70 mb-8'}>
          {SITE.name} · {SITE.role}
        </h1>
        {useTunnel ? (
          <>
            <Tunnel sel={sel} setSel={setSel} />
            <div className="absolute left-0 right-0 bottom-[8%] z-10 text-center px-6">
              <p className="font-mono text-xs text-white/55">{String(sel + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')}</p>
              <div className="mx-auto mt-2 h-px w-48 bg-white/15"><div className="h-px transition-all duration-700" style={{ width: `${((sel + 1) / works.length) * 100}%`, background: ACCENT }} /></div>
              <p className="mt-4 text-5xl sm:text-7xl" style={serif}>{w.name}</p>
              <p className="mt-2 text-sm text-white/60 max-w-xl mx-auto">{w.problem}</p>
              <p className="mt-3 font-mono text-[10px] text-white/35">Scroll, use ↑ ↓, or click a name</p>
              <p className="mt-4 font-mono text-sm flex justify-center gap-8">
                <Link to={w.href} style={{ color: ACCENT }}>Step inside →</Link>
                {w.live && <a href={w.live} target="_blank" rel="noopener noreferrer" className="text-white/70">Open in a new tab ↗</a>}
              </p>
            </div>
            <ul className="absolute right-8 top-1/2 -translate-y-1/2 z-10 space-y-2 text-right" aria-label="Projects">
              {works.map((p, i) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setSel(i)} aria-current={i === sel} className="text-sm transition-colors" style={{ color: i === sel ? ACCENT : 'rgba(255,255,255,0.45)' }}>
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <ul className="space-y-4">
            {works.map((p) => (
              <li key={p.id} className="border border-white/15 p-5 rounded-lg" style={{ background: 'linear-gradient(160deg,#1a1612,#0a0807)' }}>
                <p className="font-mono text-[10px] tracking-widest text-white/45">{p.cat}</p>
                <p className="mt-1 text-3xl" style={serif}>{p.name}</p>
                <p className="mt-2 text-sm text-white/65">{p.problem}</p>
                <p className="mt-4 font-mono text-sm flex gap-6">
                  <Link to={p.href} style={{ color: ACCENT }}>Step inside →</Link>
                  {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="text-white/70">Open in a new tab ↗</a>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
      <DesignSwitcher current={5} />
    </div>
  )
}
