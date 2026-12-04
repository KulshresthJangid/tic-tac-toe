import { useEffect, useMemo, useRef, useState } from 'react'
import { CATS, SITE, works, type Cat, type Work } from '../data/site'
import { CaseStudy, DesignSwitcher, useVariantMeta, usePrefersReducedMotion } from './Shared'

const ACCENT = '#9B8CFF'

/** Services as nodes, events as pulses travelling along the edges. Still frame under reduced motion. */
function Graph({ focus }: { focus: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()
  const focusRef = useRef(focus)
  focusRef.current = focus

  const net = useMemo(() => {
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const nodes = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), z: rnd() }))
    const edges: [number, number][] = []
    nodes.forEach((a, i) =>
      nodes
        .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
        .filter((o) => o.j > i)
        .sort((p, q) => p.d - q.d)
        .slice(0, 2)
        .forEach((o) => edges.push([i, o.j])),
    )
    return { nodes, edges }
  }, [])

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let raf = 0
    let w = 0
    let h = 0
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = c.clientWidth
      h = c.clientHeight
      c.width = w * dpr
      c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    window.addEventListener('resize', fit)
    const pulses = net.edges.slice(0, 18).map((_, i) => ({ e: i, t: (i * 0.37) % 1, v: 0.002 + (i % 5) * 0.0008 }))
    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h)
      const shift = focusRef.current * 0.015
      const pos = net.nodes.map((n) => ({
        x: (n.x * 0.7 + 0.3 + Math.sin(time / 4000 + n.z * 6 + shift) * 0.01) * w,
        y: (n.y + Math.cos(time / 5000 + n.z * 6) * 0.012) * h,
        z: n.z,
      }))
      ctx.lineWidth = 1
      net.edges.forEach(([a, b]) => {
        ctx.strokeStyle = 'rgba(255,255,255,0.09)'
        ctx.beginPath()
        ctx.moveTo(pos[a].x, pos[a].y)
        ctx.lineTo(pos[b].x, pos[b].y)
        ctx.stroke()
      })
      pos.forEach((p, i) => {
        ctx.fillStyle = i % 9 === focusRef.current % 9 ? ACCENT : 'rgba(255,255,255,0.45)'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 1.4 + p.z * 1.6, 0, 7)
        ctx.fill()
      })
      pulses.forEach((p) => {
        if (!reduced) p.t = (p.t + p.v) % 1
        const [a, b] = net.edges[p.e]
        ctx.fillStyle = ACCENT
        ctx.beginPath()
        ctx.arc(pos[a].x + (pos[b].x - pos[a].x) * p.t, pos[a].y + (pos[b].y - pos[a].y) * p.t, 2, 0, 7)
        ctx.fill()
      })
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
    }
  }, [net, reduced])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full opacity-70" />
}

export default function V1Axon() {
  useVariantMeta('/v1-axon')
  const [cat, setCat] = useState<'ALL' | Cat>('ALL')
  const [open, setOpen] = useState<Work | null>(null)
  const [hover, setHover] = useState(0)
  const list = works.filter((w) => cat === 'ALL' || w.cat === cat)

  return (
    <div className="variant-root relative min-h-screen bg-black text-white/90 font-mono text-[13px]">
      <Graph focus={hover} />
      <main className="relative z-10 grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-x-16 gap-y-16 px-6 sm:px-10 py-8 max-w-[1500px] mx-auto">
        <section>
          <header className="mb-10">
            <h1 className="tracking-[0.2em] text-white uppercase font-normal">
              {SITE.name}
              <span className="sr-only"> · </span>
              <span className="block text-white/50">{SITE.role}</span>
            </h1>
          </header>
          <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter projects">
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className="px-3 py-1.5 border transition-colors"
                style={cat === c ? { borderColor: ACCENT, color: ACCENT } : { borderColor: 'rgba(255,255,255,0.15)' }}
              >
                {c}
              </button>
            ))}
          </div>
          <h2 className="font-sans font-light uppercase tracking-tight text-4xl sm:text-6xl lg:text-7xl leading-[0.95] mb-12 text-white">
            Systems I built.<br />
            <span className="text-white/45">How they run.</span>
          </h2>
          <ul className="border-t border-white/15">
            {list.map((w, i) => (
              <li key={w.id} className="border-b border-white/15">
                <button
                  type="button"
                  onClick={() => setOpen(w)}
                  onMouseEnter={() => setHover(i + 1)}
                  onFocus={() => setHover(i + 1)}
                  className="w-full grid grid-cols-[2.5rem_1fr] sm:grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-4 text-left opacity-70 hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                >
                  <span className="text-white/40">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-sans uppercase font-medium tracking-wide text-base sm:text-lg text-white">{w.name}</span>
                  <span className="hidden sm:block text-[11px] text-white/50 text-right">{w.tag}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-10 lg:pt-24 max-w-md">
          <Block label="ABOUT">
            {SITE.positioning} {SITE.years} years, most of it on the server side. Currently {SITE.role} at {SITE.employer}, based in {SITE.location}.
          </Block>
          <Block label="FOCUS">Distributed systems, auth, observability, and the boring parts that keep things running.</Block>
          <Block label="CURRENTLY">Building Kaizex and Vault SSO. Running a homelab. Trying local LLMs.</Block>
          <Block label="CODE + LIFT">Lifting and running keep the rest of the week honest.</Block>
          <Block label="CONTACT">
            <a className="underline underline-offset-4 block" href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a className="underline underline-offset-4 block" href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a className="underline underline-offset-4 block" href={SITE.links.x} target="_blank" rel="noopener noreferrer">X ↗</a>
          </Block>
        </aside>
      </main>
      <CaseStudy work={open} onClose={() => setOpen(null)} className="bg-black text-white font-mono" accent={ACCENT} />
      <DesignSwitcher current={1} />
    </div>
  )
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 tracking-widest" style={{ color: ACCENT }}>[{label}]</p>
      <div className="leading-relaxed text-white/75">{children}</div>
    </div>
  )
}
