import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'

const EMAIL = 'jangidkulshresth@gmail.com'

const sections = [
  {
    title: 'What I collect',
    body: [
      'This site has no forms or accounts, so it does not collect your name or email. If you email me, I receive what you send.',
      'This site is served through Cloudflare, which records standard technical request data such as IP address, browser and pages requested, and may run privacy focused traffic analytics.',
      'I also use Google Analytics 4 to count page views and clicks on links, so I can see which pages are useful. It records pages visited, approximate location, device and the events listed above, not anything you type. Visitors in Europe are asked before it loads, and it does not run if you decline.',
    ],
  },
  {
    title: 'How I use it',
    body: [
      'I use any details you send only to reply to you. I do not sell your data, share it for advertising, or add you to a mailing list.',
    ],
  },
  {
    title: 'Who else touches it',
    body: [
      'Hosting and delivery run through Cloudflare and my own server. These providers process data only to provide those services.',
    ],
  },
  {
    title: 'Cookies',
    body: [
      'This site does not set advertising cookies. Google Analytics sets its own analytics cookies, and only after you accept if you are in Europe. Third party services such as Cloudflare may set cookies of their own when you use them.',
    ],
  },
  {
    title: 'Keeping and deleting your data',
    body: [
      'I keep emails you send me only as long as they are useful for the conversation. Ask me and I will delete what I hold about you.',
    ],
  },
]

export default function Privacy() {
  usePageMeta(
    'Privacy | Kulshresth Jangid',
    'How this portfolio handles analytics and standard hosting logs.',
    {
      canonical: 'https://buildwithkulshresth.com/privacy',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Privacy', path: '/privacy' }],
    },
  )

  return (
    <DesignShell>
      <div className="max-w-3xl">
        <p className="dz-eyebrow">Legal</p>
        <h1 className="dz-head dz-h1 mt-4">Privacy</h1>
        <p className="mt-6 dz-muted leading-relaxed">Short version: I only collect what you choose to send me, I use it to reply to you, and I do not sell it. Last updated December 2026.</p>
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
