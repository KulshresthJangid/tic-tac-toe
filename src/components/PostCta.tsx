import { EMAIL } from '../lib/contact'
import { CTA_REPLY_PROMISE, ctaVariants, type CtaVariant } from '../data/postCta'

interface Props {
  slug: string
  title: string
  variant: CtaVariant
  /** Post-specific headline: names the reader's situation. */
  hook: string
}

export default function PostCta({ slug, title, variant, hook }: Props) {
  const c = ctaVariants[variant]
  const subject = `${c.subjectPrefix}: ${title}`
  const body = `Hi Kulshresth,\n\nI read "${title}".\n\nWhat I would like checked:\n\nDetails (${c.send}):\n`
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return (
    <aside
      aria-label={c.eyebrow}
      className="dz-card p-6 sm:p-8 mt-10 space-y-4"
      style={{
        borderColor: 'var(--accent)',
        borderLeftWidth: 4,
        // Tint layered over --card, which is a gradient in one design, so no color-mix on it.
        background: 'linear-gradient(color-mix(in srgb, var(--accent) 8%, transparent), color-mix(in srgb, var(--accent) 8%, transparent)), var(--card)',
      }}
    >
      <p className="dz-eyebrow">{c.eyebrow}</p>
      <p className="dz-head text-2xl sm:text-3xl leading-snug">{hook}</p>
      <ul className="space-y-1.5 dz-muted">
        {c.gets.map((g) => (
          <li key={g} className="flex gap-2"><span className="dz-accent" aria-hidden="true">→</span><span>{g}</span></li>
        ))}
      </ul>
      <p className="dz-muted text-sm">Email me {c.send}.</p>
      <div className="flex flex-wrap items-center gap-4">
        <a
          href={href}
          data-cta={`post-cta-${slug}`}
          className="inline-block px-5 py-2.5 font-semibold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: 'calc(var(--radius) * 2)' }}
        >
          {c.button}
        </a>
        <span className="dz-muted text-sm">{CTA_REPLY_PROMISE}</span>
      </div>
    </aside>
  )
}
