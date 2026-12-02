import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { EMAIL } from '../lib/contact'

const sections = [
  {
    title: 'Using this site',
    body: [
      'This site is my personal engineering portfolio. It is provided for general information and is not an offer of services.',
    ],
  },
  {
    title: 'Results and case studies',
    body: [
      'The figures on this site, such as latency and deployment improvements, come from work I did for past employers. Results elsewhere depend on the system, the data and the goals, so they are examples and not guarantees.',
    ],
  },
  {
    title: 'Limits of liability',
    body: [
      'To the extent the law allows, I am not liable for indirect or consequential losses arising from use of this website.',
    ],
  },
  {
    title: 'Changes',
    body: ['I may update these terms. The date below shows when they last changed.'],
  },
]

export default function Terms() {
  usePageMeta(
    'Terms of Service | Kulshresth Jangid',
    'Terms for using this personal engineering portfolio: content, code samples, links and liability.',
    {
      canonical: 'https://buildwithkulshresth.com/terms',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Terms', path: '/terms' }],
    },
  )

  return (
    <DesignShell>
      <div className="max-w-3xl">
        <p className="dz-eyebrow">Legal</p>
        <h1 className="dz-head dz-h1 mt-4">Terms of Service</h1>
        <p className="mt-6 dz-muted leading-relaxed">Plain language terms for this website. Last updated December 2026.</p>
        <div className="mt-12 space-y-10">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="dz-head text-3xl">{s.title}</h2>
              <div className="mt-3 space-y-3">
                {s.body.map((p) => (
                  <p key={p} className="dz-muted leading-relaxed">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-14 dz-muted">
          Questions: <a href={`mailto:${EMAIL}`} className="dz-accent underline">{EMAIL}</a>
        </p>
      </div>
    </DesignShell>
  )
}
