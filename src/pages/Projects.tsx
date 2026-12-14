import { blogPostUrl } from '../lib/seo'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { works } from '../data/site'
import { posts } from '../data/posts'

export default function Projects() {
  usePageMeta(
    'Work and Case Studies | Kulshresth Jangid',
    'Systems Kulshresth Jangid built or ran: Kaizex, Vault SSO, LeadGen Pro, a webhook proxy, API performance, canary deploys, SLO observability and a homelab.',
    {
      canonical: 'https://buildwithkulshresth.com/projects',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Work', path: '/projects' }],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Case studies by Kulshresth Jangid',
        itemListElement: works.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.name, url: `https://buildwithkulshresth.com${w.href}` })),
      },
    },
  )
  return (
    <DesignShell>
      <p className="dz-eyebrow">Work</p>
      <h1 className="dz-head dz-h1 mt-4">Systems I built. How they run.</h1>
      <ul className="mt-12 border-t dz-line">
        {works.map((w, i) => (
          <li key={w.id} className="border-b dz-line">
            <Link to={w.href} className="grid sm:grid-cols-[3rem_1fr_auto] gap-2 sm:gap-6 py-6 group items-baseline">
              <span className="dz-muted text-sm">{String(i + 1).padStart(2, '0')}</span>
              <span>
                <span className="dz-head text-2xl sm:text-4xl group-hover:text-[color:var(--accent)] transition-colors">{w.name}</span>
                <span className="block mt-2 dz-muted max-w-2xl">{w.anchor ? <>{w.anchor}. </> : null}{w.problem}</span>
              </span>
              <span className="dz-muted text-[11px] uppercase tracking-widest">{w.tag}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="dz-head text-2xl sm:text-3xl mt-16">Notes behind the case studies</h2>
      <ul className="mt-6 border-t dz-line">
        {posts.map((p) => (
          <li key={p.slug} className="border-b dz-line py-5">
            <Link to={blogPostUrl(p.slug)} className="dz-link text-lg">{p.title}</Link>
            <span className="block mt-1 dz-muted max-w-2xl">{p.excerpt}</span>
          </li>
        ))}
      </ul>
    </DesignShell>
  )
}
