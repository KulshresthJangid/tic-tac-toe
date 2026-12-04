import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE, arsenal, explore, timeline, works } from '../data/site'
import { DesignSwitcher, useVariantMeta } from './Shared'

const steps = [
  { t: 'Design', d: 'Draw the boundaries and the contracts first. Event storming before code, so the services have reasons to be separate.' },
  { t: 'Build', d: 'Small services, clear ownership, tests at the edges. Contract tests in CI so a breaking change fails a pull request, not a release.' },
  { t: 'Ship', d: 'Canary rollouts with automatic rollback, so a bad release hurts a few requests instead of everyone.' },
  { t: 'Observe', d: 'SLOs and burn-rate alerts that wake someone for real problems, plus runbooks for the 3 a.m. version of me.' },
]

const card = 'rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-transform'

export default function V3Profile() {
  useVariantMeta('/v3-profile')
  const [step, setStep] = useState(0)
  const cur = works[0]
  return (
    <div className="variant-root min-h-screen bg-[#EDEBE6] text-[#1B1B1B] font-sans">
      <main className="max-w-6xl mx-auto px-5 py-14 sm:py-20">
        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F26B21] grid place-items-center text-white text-3xl font-semibold" aria-hidden="true">K</div>
              <h1 className="text-base font-medium leading-tight">{SITE.name} <span className="sr-only">· </span><span className="block text-sm font-normal text-black/50">{SITE.role}</span></h1>
            </div>
            <h2 className="mt-7 text-4xl sm:text-5xl xl:text-6xl font-medium tracking-tight leading-[1.05]">
              Hi, I&apos;m {SITE.first}, a {SITE.role.toLowerCase()} at {SITE.employer}.{' '}
              <span className="text-black/40">I build and run backend systems: microservices, event pipelines and auth.</span>
            </h2>
            <p className="mt-6 max-w-xl text-black/60 leading-relaxed">
              {SITE.years} years of backend work. I like knowing how a system behaves when it is under load, and I run my own server at home to keep that knowledge honest.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm">
              <a className="px-5 py-2.5 rounded-full bg-[#1B1B1B] text-white hover:bg-[#F26B21] transition-colors" href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a className="px-5 py-2.5 rounded-full bg-white border border-black/10 hover:border-black/40 transition-colors" href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a className="px-5 py-2.5 rounded-full bg-white border border-black/10 hover:border-black/40 transition-colors" href={SITE.links.email}>Email</a>
            </div>
          </div>

          <div className="space-y-5">
            <div className={card}>
              <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-black/45">
                <span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-[#22c55e] animate-ping opacity-60" /><span className="relative w-2 h-2 rounded-full bg-[#22c55e]" /></span>
                Right now
              </p>
              <p className="mt-3 text-lg font-medium">{SITE.role} at {SITE.employer}</p>
              <p className="text-sm text-black/55">{SITE.location} · building Kaizex and Vault SSO on the side</p>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                [SITE.years, 'years in backend'],
                [String(timeline.length), 'engineering roles'],
                [String(works.length), 'systems to read'],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-3xl font-medium">{v}</dd>
                  <p className="text-[11px] text-black/45 mt-1 leading-tight">{l}</p>
                </div>
              ))}
            </dl>
            <div className={card}>
              <p className="text-xs uppercase tracking-widest text-black/45 mb-3">Day to day</p>
              <div className="space-y-2.5">
                {arsenal.map((g) => (
                  <div key={g.group} className="grid grid-cols-[4.5rem_1fr] gap-2 text-sm items-baseline">
                    <span className="text-black/40 text-xs">{g.group}</span>
                    <span>{g.items.slice(0, 4).join(' · ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <section className={card} aria-label="Experience">
            <h2 className="text-xs uppercase tracking-widest text-black/45 mb-5">Experience</h2>
            <ol className="space-y-5 border-l border-black/15 ml-1">
              {timeline.map((t) => (
                <li key={t.org} className="relative pl-5">
                  <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#1B1B1B]" />
                  <p className="font-medium">{t.org}</p>
                  <p className="text-sm text-black/55">{t.role}</p>
                  <p className="text-xs text-black/40 mt-0.5">{t.years}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={card} aria-label="Currently">
            <h2 className="text-xs uppercase tracking-widest text-black/45 mb-5">Currently</h2>
            <p className="text-xl font-medium">{cur.name}</p>
            <p className="text-sm text-black/55 mt-1">{cur.summary.slice(0, 120)}...</p>
            <div className="mt-5 h-1.5 rounded-full bg-black/10" role="img" aria-label="In active development">
              <div className="h-full w-2/3 rounded-full bg-[#F26B21]" />
            </div>
            <Link to={cur.href} className="inline-block mt-5 text-sm underline underline-offset-4">Read the case study</Link>
          </section>

          <section className={card} aria-label="Exploring">
            <h2 className="text-xs uppercase tracking-widest text-black/45 mb-5">Exploring</h2>
            <ul className="flex flex-wrap gap-2">
              {explore.map((e) => (
                <li key={e} className="px-3 py-1.5 rounded-full bg-[#F6F4EF] text-sm">{e}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-black/55">Code + lift: engineering by day, strength training and running to reset.</p>
          </section>

          <section className={`${card} md:col-span-2`} aria-label="Selected work">
            <h2 className="text-xs uppercase tracking-widest text-black/45 mb-3">Selected work</h2>
            <ul className="divide-y divide-black/10">
              {works.slice(0, 5).map((w) => (
                <li key={w.id}>
                  <Link to={w.href} className="flex justify-between gap-4 py-3 hover:text-[#F26B21] transition-colors">
                    <span className="font-medium">{w.name}</span>
                    <span className="text-xs text-black/45 self-center text-right">{w.tag}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${card} bg-[#F6F4EF]`} aria-label="How I work">
            <h2 className="text-xs uppercase tracking-widest text-black/45 mb-4">How I work</h2>
            <div role="tablist" aria-label="Steps" className="grid grid-cols-4 gap-1 p-1 rounded-full bg-black/[0.07]">
              {steps.map((s, i) => (
                <button
                  key={s.t}
                  role="tab"
                  id={`hw-${i}`}
                  aria-selected={step === i}
                  aria-controls="hw-panel"
                  tabIndex={step === i ? 0 : -1}
                  onClick={() => setStep(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') setStep((step + 1) % 4)
                    if (e.key === 'ArrowLeft') setStep((step + 3) % 4)
                  }}
                  className={`rounded-full py-1.5 text-xs transition-colors ${step === i ? 'bg-white shadow-sm' : 'text-black/55'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div id="hw-panel" role="tabpanel" aria-labelledby={`hw-${step}`} className="mt-5">
              <p className="text-lg font-medium">{step + 1}. {steps[step].t}</p>
              <p className="mt-2 text-sm text-black/60 leading-relaxed">{steps[step].d}</p>
            </div>
          </section>
        </div>

        <p className="mt-10 text-sm text-black/60">
          Currently: {SITE.role} at {SITE.employer}, {SITE.location} ·{' '}
          <a className="underline underline-offset-4" href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a> ·{' '}
          <a className="underline underline-offset-4" href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </p>
      </main>
      <DesignSwitcher current={3} dark={false} />
    </div>
  )
}
