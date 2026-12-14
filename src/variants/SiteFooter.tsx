import { BLOG_URL, blogPostUrl } from '../lib/seo'
import { Link } from 'react-router-dom'
import { SITE, works } from '../data/site'
import { posts } from '../data/posts'

/** Plain crawlable links and a short bio. The designs themselves use buttons, so without this a crawler sees no other page. */
export default function SiteFooter() {
  return (
    <footer className="variant-root bg-[#070707] text-white/70 text-sm border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 md:grid-cols-[1.3fr_0.8fr_1fr_1fr]">
        <div>
          <p className="text-white text-lg">{SITE.name}</p>
          <p className="mt-3 leading-relaxed max-w-md">
            {SITE.name} ({SITE.first}) is a {SITE.role.toLowerCase()} in {SITE.location}. {SITE.positioning} Case studies below are systems I built or ran; the write-ups cover the problem, the design, how it runs and what changed.
          </p>
        </div>
        <nav aria-label="Site">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Site</p>
          <ul className="space-y-2">
            <li><Link className="hover:text-white" to="/about">About</Link></li>
            <li><Link className="hover:text-white" to="/projects">Case studies</Link></li>
            <li><Link className="hover:text-white" to="/tools">Tools</Link></li>
            <li><Link className="hover:text-white" to={BLOG_URL}>Blog</Link></li>
          </ul>
        </nav>
        <nav aria-label="Case studies">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Work</p>
          <ul className="space-y-2">
            {works.filter((w) => w.anchor).map((w) => (
              <li key={w.id}><Link className="hover:text-white" to={w.href}>{w.anchor}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Notes">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Notes</p>
          <ul className="space-y-2">
            {posts.map((p) => (
              <li key={p.slug}><Link className="hover:text-white" to={blogPostUrl(p.slug)}>{p.title}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-xs text-white/45 flex flex-wrap gap-x-5 gap-y-1 justify-center">
        <a href={SITE.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <span>&copy; {new Date().getFullYear()} {SITE.name}</span>
      </div>
    </footer>
  )
}
