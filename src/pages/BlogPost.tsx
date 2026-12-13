import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { getPost, type PostBlock } from '../data/posts'
import { projects } from '../data/projects'
import { isoDate, absoluteUrl, AUTHOR, PUBLISHER } from '../lib/seo'
import PostCta from '../components/PostCta'
import { DEFAULT_CTA } from '../data/postCta'
import NotFound from './NotFound'

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="px-1.5 py-0.5 text-[0.9em] dz-accent" style={{ background: 'var(--card)', fontFamily: '"JetBrains Mono", monospace' }}>{part}</code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

function Block({ block }: { block: PostBlock }) {
  switch (block.t) {
    case 'h2':
      return <h2 className="dz-head text-3xl pt-6">{block.text}</h2>
    case 'p':
      return <p className="dz-muted leading-relaxed text-lg"><Inline text={block.text} /></p>
    case 'ul':
      return (
        <ul className="list-disc pl-6 space-y-2 dz-muted leading-relaxed text-lg">
          {block.items.map((item) => <li key={item}><Inline text={item} /></li>)}
        </ul>
      )
    case 'sources':
      return (
        <ul className="list-disc pl-6 space-y-2 dz-muted leading-relaxed">
          {block.items.map((it) => (
            <li key={it.url}><a className="dz-link" href={it.url} target="_blank" rel="noopener noreferrer">{it.label}</a></li>
          ))}
        </ul>
      )
    case 'code':
      return (
        <pre className="dz-card overflow-x-auto p-4 text-xs leading-relaxed">
          <code style={{ fontFamily: '"JetBrains Mono", monospace' }} data-lang={block.lang}>{block.code}</code>
        </pre>
      )
  }
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const post = slug ? getPost(slug) : undefined
  const path = post ? `/blog/${post.slug}` : '/blog'
  usePageMeta(post?.title ?? 'Post not found | Kulshresth Jangid', post?.description, {
    canonical: post ? absoluteUrl(path) : undefined,
    noindex: !post,
    og: post ? { title: post.title, description: post.description, type: 'article' } : undefined,
    breadcrumbs: post ? [{ name: 'Home', path: '/' }, { name: 'Notes', path: '/blog' }, { name: post.h1, path }] : undefined,
    jsonLd: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: post.h1,
          description: post.description,
          url: absoluteUrl(path),
          mainEntityOfPage: absoluteUrl(path),
          image: absoluteUrl('/og-image.png'),
          datePublished: isoDate(post.datePublished),
          dateModified: isoDate(post.dateModified),
          author: AUTHOR,
          publisher: PUBLISHER,
          keywords: post.tags.join(', '),
          inLanguage: 'en',
        }
      : undefined,
  })
  if (!post) return <NotFound />
  const project = projects.find((p) => p.id === post.projectId)
  return (
    <DesignShell>
      <article className="max-w-3xl space-y-6">
        <p className="dz-eyebrow">Notes</p>
        <h1 className="dz-head dz-h1" style={{ fontSize: 'clamp(2.2rem,5vw,3.8rem)' }}>{post.h1}</h1>
        <p className="dz-muted text-sm">
          By {AUTHOR.name} · Published <time dateTime={post.datePublished}>{post.datePublished}</time>
          {post.dateModified !== post.datePublished && <> · Updated <time dateTime={post.dateModified}>{post.dateModified}</time></>}
        </p>
        {post.body.map((b, i) => <Block key={i} block={b} />)}
        <PostCta slug={post.slug} title={post.title} variant={(post.cta ?? DEFAULT_CTA).variant} hook={(post.cta ?? DEFAULT_CTA).hook} />
        {project && (
          <aside className="dz-card p-5 mt-10 text-sm dz-muted">
            This note expands on the <Link className="dz-accent underline" to={`/projects/${project.id}`}>{project.title.split(':')[0]} case study</Link>.
          </aside>
        )}
        <Link className="inline-block dz-muted dz-link text-sm" to="/blog">← All notes</Link>
      </article>
    </DesignShell>
  )
}
