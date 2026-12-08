import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { usePageMeta } from '../hooks/usePageMeta'
import ToolsShell, { GithubMark, ToolIcon } from '../components/ToolsShell'
import { toolById, tools } from '../data/tools'

const CARD_R = 'rounded-[min(calc(var(--radius)*1.4),28px)]'
const BTN_R = 'rounded-[min(calc(var(--radius)*0.6),14px)]'

export default function ToolDetail() {
  const { id } = useParams<{ id: string }>()
  const tool = toolById(id)
  const path = `/tools/${id ?? ''}`
  usePageMeta(
    tool ? tool.seoTitle : 'Tool not found | Kulshresth Jangid',
    tool ? tool.seoDesc : undefined,
    {
      canonical: tool ? `https://buildwithkulshresth.com${path}` : undefined,
      noindex: !tool,
      breadcrumbs: tool ? [{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: tool.name, path }] : undefined,
      jsonLd: tool
        ? {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.name,
            description: tool.seoDesc,
            url: `https://buildwithkulshresth.com${path}`,
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Web',
            datePublished: tool.datePublished,
            dateModified: tool.dateModified,
            author: { '@type': 'Person', name: 'Kulshresth Jangid', url: 'https://buildwithkulshresth.com/' },
            ...(tool.github ? { codeRepository: tool.github } : {}),
          }
        : undefined,
    },
  )
  if (!tool) return <Navigate to="/tools" replace />

  const others = tools.filter((t) => t.id !== tool.id)
  const primary = `tl-solid inline-flex items-center gap-2.5 px-6 py-3.5 font-medium ${BTN_R}`
  const ghost = `tl-hair tl-fill-hover border inline-flex items-center gap-2.5 px-6 py-3.5 font-medium transition-colors ${BTN_R}`

  return (
    <ToolsShell>
      <main className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20">
        <Link to="/tools" className="inline-flex items-center gap-2 text-sm tl-soft hover:text-[color:var(--accent)] transition-colors">
          <ArrowLeft size={16} /> All tools
        </Link>

        <div className="mt-8 grid lg:grid-cols-[1fr_340px] gap-12">
          <div>
            <span className="tl-fill tl-hair border inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm tl-soft">
              <span className="dz-accent"><ToolIcon name={tool.icon} size={16} /></span> / tools / {tool.id}
            </span>
            <h1 className="dz-head mt-7 text-[clamp(2rem,5vw,3.6rem)]" style={{ lineHeight: 1.06 }}>{tool.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg tl-soft leading-relaxed">{tool.intro}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {tool.openHref && (
                <a href={tool.openHref} className={primary}>Open the tool <ArrowUpRight size={16} /></a>
              )}
              {tool.caseStudy && (
                <Link to={`/projects/${tool.caseStudy}`} className={tool.openHref ? ghost : primary}>Read the case study</Link>
              )}
              {tool.github && (
                <a href={tool.github} target="_blank" rel="noopener noreferrer" className={ghost}><GithubMark size={18} /> Source on GitHub</a>
              )}
            </div>

            <h2 className="dz-head mt-16 text-2xl sm:text-3xl">What it does</h2>
            <ul className="mt-5 grid gap-3 max-w-2xl">
              {tool.what.map((x) => (
                <li key={x} className="flex gap-3 leading-relaxed">
                  <span className="dz-accent mt-[0.55em] w-1.5 h-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)' }} />
                  <span>{x}</span>
                </li>
              ))}
            </ul>

            <h2 className="dz-head mt-14 text-2xl sm:text-3xl">How it works</h2>
            <ul className="mt-5 grid gap-3 max-w-2xl">
              {tool.how.map((x) => (
                <li key={x} className="flex gap-3 leading-relaxed tl-soft">
                  <span className="mt-[0.55em] w-1.5 h-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)' }} />
                  <span>{x}</span>
                </li>
              ))}
            </ul>

            <h2 className="dz-head mt-14 text-2xl sm:text-3xl">Good to know</h2>
            <ul className="mt-5 grid gap-3 max-w-2xl">
              {tool.goodToKnow.map((x) => (
                <li key={x} className="flex gap-3 leading-relaxed tl-soft">
                  <span className="mt-[0.55em] w-1.5 h-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)' }} />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside aria-label="At a glance" className="lg:pt-14">
            <div className={`tl-hair border p-6 ${CARD_R}`} style={{ background: 'var(--card)' }}>
              <p className="dz-eyebrow">At a glance</p>
              <dl className="mt-5 grid gap-5 text-[15px]">
                <div><dt className="tl-faint text-sm">Category</dt><dd className="mt-1">{tool.category}</dd></div>
                <div><dt className="tl-faint text-sm">Who can use it</dt><dd className="mt-1">{tool.access}</dd></div>
                <div>
                  <dt className="tl-faint text-sm">Built with</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {tool.stack.map((s) => <span key={s} className="tl-fill rounded-full px-3 py-1 text-[13px] tl-soft">{s}</span>)}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <h2 className="dz-head mt-20 text-2xl sm:text-3xl">More tools</h2>
        <ul className="mt-6 grid sm:grid-cols-3 gap-5">
          {others.map((t) => (
            <li key={t.id}>
              <Link to={`/tools/${t.id}`} className={`group tl-hair tl-hair-hover flex gap-4 border p-5 transition-colors ${CARD_R}`} style={{ background: 'var(--card)' }}>
                <span className="dz-accent mt-1 shrink-0"><ToolIcon name={t.icon} size={22} /></span>
                <span className="min-w-0">
                  <span className="dz-head block text-lg" style={{ lineHeight: 1.2 }}>{t.name}</span>
                  <span className="block mt-1 text-sm tl-soft leading-relaxed">{t.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </ToolsShell>
  )
}
