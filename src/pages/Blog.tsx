import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { posts } from '../data/posts'
import { absoluteUrl, AUTHOR } from '../lib/seo'

export default function Blog() {
  usePageMeta(
    'Notes | Kulshresth Jangid',
    'Technical notes from real backend projects: webhook relays, SLO burn-rate alerting and multi-tenant OIDC, with code and the numbers behind them.',
    {
      canonical: absoluteUrl('/blog'),
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Notes', path: '/blog' }],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Notes by Kulshresth Jangid',
        url: absoluteUrl('/blog'),
        author: AUTHOR,
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.h1, url: absoluteUrl(`/blog/${p.slug}`), datePublished: p.datePublished, dateModified: p.dateModified })),
      },
    },
  )
  return (
    <DesignShell>
      <p className="dz-eyebrow">Notes</p>
      <h1 className="dz-head dz-h1 mt-4">Engineering notes.</h1>
      <p className="mt-5 dz-muted max-w-2xl">Write-ups from systems I built, with code and the numbers behind them. More coming.</p>
      <ul className="mt-12 border-t dz-line">
        {posts.map((p) => (
          <li key={p.slug} className="border-b dz-line">
            <Link to={`/blog/${p.slug}`} className="block py-7 group">
              <span className="dz-muted text-xs">{p.datePublished} · {p.tags.slice(0, 3).join(' · ')}</span>
              <span className="block dz-head text-2xl sm:text-4xl mt-2 group-hover:text-[color:var(--accent)] transition-colors">{p.h1}</span>
              <span className="block mt-2 dz-muted max-w-2xl">{p.excerpt}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DesignShell>
  )
}
