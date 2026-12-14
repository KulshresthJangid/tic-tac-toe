import { blogPostUrl } from '../lib/seo'
import { Link, Navigate, useParams } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { works } from '../data/site'
import { projects } from '../data/projects'
import { posts } from '../data/posts'
import { isoDate, absoluteUrl, AUTHOR, PUBLISHER } from '../lib/seo'

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const work = works.find((w) => w.id === id)
  const project = projects.find((p) => p.id === id)
  const path = `/projects/${id ?? ''}`
  usePageMeta(
    work ? (work.seoTitle ?? `${work.name} Case Study | Kulshresth Jangid`) : 'Not found | Kulshresth Jangid',
    work ? (work.seoDesc ?? work.summary.slice(0, 150).replace(/\s+\S*$/, '') + '.') : undefined,
    {
      canonical: work ? absoluteUrl(path) : undefined,
      noindex: !work,
      breadcrumbs: work ? [{ name: 'Home', path: '/' }, { name: 'Work', path: '/projects' }, { name: work.name, path }] : undefined,
      jsonLd: work
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'TechArticle',
              headline: work.h1 ?? `${work.name}: case study`,
              description: work.summary,
              url: absoluteUrl(path),
              mainEntityOfPage: absoluteUrl(path),
              image: absoluteUrl('/og-image.png'),
              datePublished: isoDate(project?.datePublished ?? '2026-12-02'),
              dateModified: isoDate(project?.dateModified ?? '2026-12-02'),
              author: AUTHOR,
              publisher: PUBLISHER,
              keywords: work.stack.join(', '),
              inLanguage: 'en',
            },
            {
              '@context': 'https://schema.org',
              '@type': 'SoftwareSourceCode',
              name: work.name,
              description: work.summary,
              url: absoluteUrl(path),
              programmingLanguage: work.stack,
              author: AUTHOR,
              ...(work.github ? { codeRepository: work.github } : {}),
            },
            ...(work.faq
              ? [
                  {
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: work.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
                  },
                ]
              : []),
          ]
        : undefined,
    },
  )
  if (!work) return <Navigate to="/projects" replace />

  const parts: [string, string][] = [
    ['Problem', work.problem],
    ['What I built', work.built],
    ['How it runs', work.runs],
    ['Result', work.result],
  ]
  const related = posts.filter((p) => p.projectId === work.id)
  const arch = project?.architecture?.slice(0, 6) ?? []
  const idx = works.findIndex((w) => w.id === work.id)
  const next = works[(idx + 1) % works.length]

  return (
    <DesignShell>
      <p className="dz-eyebrow">[{work.status}] {work.tag}</p>
      <h1 className="dz-head dz-h1 mt-4">{work.h1 ?? work.name}</h1>
      {work.tldr ? (
        <div className="dz-card mt-8 p-6 max-w-3xl">
          <p className="dz-eyebrow">TL;DR</p>
          <p className="mt-3 text-lg leading-relaxed">{work.tldr}</p>
        </div>
      ) : (
        <p className="mt-6 max-w-3xl dz-muted text-lg leading-relaxed">{work.summary}</p>
      )}
      <p className="mt-5 dz-muted text-sm">{work.stack.join(' · ')}</p>
      <p className="mt-5 flex flex-wrap gap-3 text-sm">
        {work.live && <a className="dz-btn" href={work.live} target="_blank" rel="noopener noreferrer">Live ↗</a>}
        {work.github && <a className="dz-btn" href={work.github} target="_blank" rel="noopener noreferrer">Source ↗</a>}
      </p>

      <dl className="mt-14 space-y-0 border-t dz-line">
        {parts.map(([k, v], i) => (
          <div key={k} className="grid md:grid-cols-[12rem_1fr] gap-2 md:gap-10 py-6 border-b dz-line">
            <dt className="dz-eyebrow">0{i + 1} {k}</dt>
            <dd className="leading-relaxed text-lg">{v}</dd>
          </div>
        ))}
      </dl>

      {arch.length > 0 && (
        <section className="mt-16" aria-labelledby="arch">
          <h2 id="arch" className="dz-eyebrow">Architecture notes</h2>
          <ul className="mt-5 grid md:grid-cols-2 gap-4">
            {arch.map((a) => (
              <li key={a} className="dz-card p-5 text-sm dz-muted leading-relaxed">{a}</li>
            ))}
          </ul>
        </section>
      )}

      {work.faq && (
        <section className="mt-16" aria-labelledby="faq">
          <h2 id="faq" className="dz-eyebrow">Questions</h2>
          <dl className="mt-5 space-y-6 max-w-3xl">
            {work.faq.map((f) => (
              <div key={f.q}>
                <dt className="dz-head text-xl">{f.q}</dt>
                <dd className="mt-2 dz-muted leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="dz-eyebrow">Write-ups</h2>
          <ul className="mt-4 space-y-2">
            {related.map((p) => (
              <li key={p.slug}><Link className="dz-link underline" to={blogPostUrl(p.slug)}>{p.h1}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="More work" className="mt-20 border-t dz-line pt-6 flex justify-between gap-6 text-sm">
        <Link className="dz-link" to="/projects">← All work</Link>
        <Link className="dz-link" to={next.href}>Next: {next.anchor ?? next.name} →</Link>
      </nav>
    </DesignShell>
  )
}
