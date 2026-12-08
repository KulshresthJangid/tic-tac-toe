import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { VARIANTS, setDesign } from './pick'
import { usePageMeta } from '../hooks/usePageMeta'
import type { Work } from '../data/site'

export function useVariantMeta(path: string) {
  const v = VARIANTS.find((x) => x.path === path)
  useEffect(() => {
    if (v) setDesign(v.n)
  }, [v])
  usePageMeta(
    'Kulshresth Jangid | Software Engineer · Backend & Systems',
    'Kulshresth Jangid, software engineer in Jaipur. Backend systems, microservices, auth and a self-hosted homelab. Case studies and notes.',
    {
      canonical: 'https://buildwithkulshresth.com/',
    },
  )
}

interface CaseProps {
  work: Work | null
  onClose: () => void
  className?: string
  accent?: string
  children?: ReactNode
}

/** Full-screen case study using Problem, What I built, How it runs, Result. */
export function CaseStudy({ work, onClose, className = 'bg-black text-white', accent = '#9B8CFF' }: CaseProps) {
  useEffect(() => {
    if (!work) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [work, onClose])
  if (!work) return null
  const parts: [string, string][] = [
    ['Problem', work.problem],
    ['What I built', work.built],
    ['How it runs', work.runs],
    ['Result', work.result],
  ]
  return (
    <div role="dialog" aria-modal="true" aria-label={work.name} className={`fixed inset-0 z-[80] overflow-y-auto ${className}`}>
      <div className="max-w-3xl mx-auto px-6 py-16">
        <button type="button" onClick={onClose} className="fixed top-5 right-5 p-2 border border-current/30 rounded-full" aria-label="Close case study">
          <X size={18} />
        </button>
        <p className="font-mono text-xs tracking-widest" style={{ color: accent }}>
          [{work.status}] {work.tag}
        </p>
        <h2 className="mt-3 text-4xl sm:text-6xl font-light uppercase tracking-tight">{work.name}</h2>
        <p className="mt-5 text-lg opacity-75 leading-relaxed">{work.summary}</p>
        <dl className="mt-10 space-y-8">
          {parts.map(([k, v], i) => (
            <div key={k} className="grid sm:grid-cols-[9rem_1fr] gap-2 sm:gap-6 border-t border-current/15 pt-5">
              <dt className="font-mono text-xs uppercase tracking-widest" style={{ color: accent }}>
                0{i + 1} {k}
              </dt>
              <dd className="leading-relaxed opacity-90">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 font-mono text-xs opacity-60">{work.stack.join(' · ')}</p>
        <div className="mt-8 flex flex-wrap gap-4 font-mono text-sm underline underline-offset-4">
          {work.id !== 'homelab' && <Link to={work.href}>Full write-up</Link>}
          {work.live && (
            <a href={work.live} target="_blank" rel="noopener noreferrer">
              Live ↗
            </a>
          )}
          {work.github && (
            <a href={work.github} target="_blank" rel="noopener noreferrer">
              Source ↗
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export function usePrefersReducedMotion() {
  const [r, setR] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setR(m.matches)
    const f = () => setR(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return r
}
