import { BLOG_URL } from '../lib/seo'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'

export default function NotFound() {
  usePageMeta('Page not found | Kulshresth Jangid', 'This page does not exist.', { noindex: true })
  return (
    <DesignShell>
      <p className="dz-eyebrow">404</p>
      <h1 className="dz-head dz-h1 mt-4">Nothing here.</h1>
      <p className="mt-5 dz-muted max-w-xl">That address does not lead anywhere. Try the work, the notes, or start from the home page.</p>
      <p className="mt-8 flex flex-wrap gap-3 text-sm">
        <Link className="dz-btn" to="/">Home</Link>
        <Link className="dz-btn" to="/projects">Work</Link>
        <Link className="dz-btn" to={BLOG_URL}>Notes</Link>
      </p>
    </DesignShell>
  )
}
