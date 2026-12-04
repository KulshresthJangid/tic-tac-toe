import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE, metrics, works } from '../data/site'
import { DesignSwitcher, useVariantMeta, usePrefersReducedMotion } from './Shared'

function CountUp({ to, prefix, suffix }: { to: number; prefix: string; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = usePrefersReducedMotion()
  const [n, setN] = useState(reduced ? to : 0)
  useEffect(() => {
    if (reduced) return setN(to)
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min((t - t0) / 1400, 1)
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to, reduced])
  return <span ref={ref}>{prefix}{n}{suffix}</span>
}

const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const pos = ['lg:top-[8%] lg:left-[4%]', 'lg:top-[8%] lg:right-[4%]', 'lg:bottom-[10%] lg:left-[4%]', 'lg:bottom-[10%] lg:right-[4%]']

export default function V2Metrics() {
  useVariantMeta('/v2-metrics')
  return (
    <div className="variant-root min-h-screen text-[#F2EDE4]" style={{ background: 'linear-gradient(#000, #070d1a 60%, #000)' }}>
      <main>
        <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-24 overflow-hidden">
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[24vw] leading-none text-white/[0.035] select-none" style={serif}>
            Kulshresth
          </span>
          <h1 className="absolute top-6 left-6 sm:left-10 text-[11px] tracking-[0.3em] uppercase text-white/60 font-normal">{SITE.name} · {SITE.role}</h1>
          <div className="relative w-full max-w-[420px] rounded-t-[220px] rounded-b-3xl px-8 pt-24 pb-14 text-center z-10" style={{ background: 'linear-gradient(#2F5E9E, #1B3A66)' }}>
            <p className="text-[11px] tracking-[0.3em] uppercase text-white/75">{SITE.role}, {SITE.employer}</p>
            <h2 className="mt-4 text-5xl sm:text-6xl leading-[1.02]" style={serif}>Reliability, measured.</h2>
            <p className="mt-5 text-sm text-white/80 leading-relaxed">{SITE.positioning}</p>
            <p className="mt-6 text-3xl text-white/90 -rotate-3" style={{ ...serif, fontStyle: 'italic' }}>Kulshresth</p>
          </div>
          <ul className="relative z-10 mt-12 grid grid-cols-2 gap-8 w-full max-w-xl lg:absolute lg:inset-0 lg:max-w-none lg:mt-0 lg:block lg:pointer-events-none">
            {metrics.map((m, i) => (
              <li key={m.caption} className={`lg:absolute ${pos[i]} lg:w-60 ${i % 2 ? 'lg:text-right' : ''}`}>
                <p className="text-6xl sm:text-7xl" style={serif}>
                  <CountUp to={m.value} prefix={m.prefix} suffix={m.suffix} />
                </p>
                <p className="mt-1 text-[11px] tracking-[0.2em] uppercase text-white/75">{m.caption}</p>
                <p className="mt-1 text-[11px] text-white/50 leading-snug">{m.source}</p>
              </li>
            ))}
          </ul>
          <p className="relative z-10 mt-10 text-xs text-white/50">Figures from systems I have built or run, taken from my resume.</p>
        </section>

        <section className="max-w-5xl mx-auto px-6 py-24">
          <h2 className="text-4xl sm:text-5xl" style={serif}>Systems behind the numbers</h2>
          <ul className="mt-10 divide-y divide-white/15 border-y border-white/15">
            {works.map((w) => (
              <li key={w.id}>
                <Link to={w.href} className="grid sm:grid-cols-[1fr_auto] gap-2 py-6 group">
                  <span>
                    <span className="block text-3xl group-hover:text-[#8DB4E8] transition-colors" style={serif}>{w.name}</span>
                    <span className="block mt-1 text-sm text-white/65 max-w-xl">{w.problem}</span>
                  </span>
                  <span className="text-[11px] tracking-[0.2em] uppercase text-white/50 sm:text-right">{w.tag}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-16 text-sm text-white/70">
            Get in touch:{' '}
            <a className="underline underline-offset-4" href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            {' · '}
            <a className="underline underline-offset-4" href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </section>
      </main>
      <DesignSwitcher current={2} />
    </div>
  )
}
