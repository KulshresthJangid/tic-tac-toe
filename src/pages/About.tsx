import { usePageMeta } from '../hooks/usePageMeta'
import DesignShell from '../design/DesignShell'
import { SITE, arsenal, experience, explore } from '../data/site'

export default function About() {
  usePageMeta(
    'About Kulshresth Jangid | Software Engineer in Jaipur',
    'Software engineer in Jaipur with 5+ years of backend work: microservices, event-driven systems, auth, reliability and a self-hosted homelab.',
    { canonical: 'https://buildwithkulshresth.com/about', breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }] },
  )
  return (
    <DesignShell>
      <p className="dz-eyebrow">About</p>
      <h1 className="dz-head dz-h1 mt-4 max-w-4xl">I build backend systems, and I run my own.</h1>
      <div className="mt-8 max-w-2xl space-y-4 dz-muted leading-relaxed text-lg">
        <p>
          I am {SITE.name}, a {SITE.role.toLowerCase()} in {SITE.location}, currently at {SITE.employer}. {SITE.years} years in, most of my work has been the server side: services that talk to each other, the data behind them, and what happens when something breaks at 3 a.m.
        </p>
        <p>
          I like knowing how a system behaves under load, so I run a homelab: a private server with nginx, Docker, Jenkins pipelines, a remote dev environment and local language models. Kaizex and Vault SSO are products I built and run on it.
        </p>
        <p>Outside the terminal I lift and run. It keeps the rest of the week honest.</p>
      </div>

      <section className="mt-20" aria-labelledby="exp">
        <h2 id="exp" className="dz-eyebrow">Experience</h2>
        <ol className="mt-6 space-y-10">
          {experience.map((e) => (
            <li key={e.org} className="grid md:grid-cols-[14rem_1fr] gap-4 md:gap-10 border-t dz-line pt-6">
              <div>
                <p className="dz-head text-2xl">{e.org}</p>
                <p className="dz-muted text-sm mt-1">{e.role}</p>
                <p className="dz-muted text-xs mt-1">{e.years} · {e.where}</p>
              </div>
              <ul className="space-y-2 dz-muted leading-relaxed list-disc pl-5">
                {e.notes.map((n) => <li key={n}>{n}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20" aria-labelledby="stack">
        <h2 id="stack" className="dz-eyebrow">Day to day</h2>
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {arsenal.map((g) => (
            <div key={g.group} className="dz-card p-5">
              <p className="dz-head text-xl">{g.group}</p>
              <p className="dz-muted mt-2 text-sm">{g.items.join(' · ')}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 dz-muted text-sm">Currently exploring: {explore.join(', ')}.</p>
      </section>
    </DesignShell>
  )
}
