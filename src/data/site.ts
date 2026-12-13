// One content file for all five designs. Change a fact here and it changes everywhere.
// Rules (from the design briefs): not a freelancer site, no invented numbers, own work only.
import { projects } from './projects'
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '../lib/contact'

export const SITE = {
  name: 'Kulshresth Jangid',
  first: 'Kulshresth',
  role: 'Software Engineer',
  employer: 'Equinix',
  location: 'Jaipur, India',
  positioning: 'Software engineer building and running backend systems: microservices, event-driven pipelines and auth.',
  tagline: 'Code. Systems. Products. Experiments.',
  years: '5+',
  links: {
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    x: 'https://x.com/nerdy_ge3k',
    email: `mailto:${EMAIL}`,
  },
  // Instagram handle not found publicly. Add it here when you want it shown.
  instagram: undefined as string | undefined,
}

export type Cat = 'BACKEND' | 'PLATFORM' | 'AUTH' | 'TOOLS'

export interface Work {
  id: string
  name: string
  /** Short mono descriptor, shown on the right of a row. */
  tag: string
  cat: Cat
  status: string
  summary: string
  stack: string[]
  problem: string
  built: string
  runs: string
  result: string
  href: string
  live?: string
  github?: string
  /** Search-intent title (under 60 chars), meta description (under 155), H1, link anchor, TL;DR and FAQ. */
  seoTitle?: string
  seoDesc?: string
  h1?: string
  anchor?: string
  tldr?: string
  faq?: { q: string; a: string }[]
}

const byId = (id: string) => projects.find((p) => p.id === id)!

function fromProject(id: string, name: string, tag: string, cat: Cat, extra: Pick<Work, 'problem' | 'built' | 'runs' | 'result'>): Work {
  const p = byId(id)
  return {
    id,
    name,
    tag,
    cat,
    status: p.status === 'LIVE' ? 'LIVE' : p.status === 'INTERNAL' ? 'PRODUCTION (EMPLOYER)' : p.status,
    summary: p.shortDescription,
    stack: p.techStack.slice(0, 8),
    href: `/projects/${p.id}`,
    live: p.liveUrl?.startsWith('http') ? p.liveUrl : undefined,
    github: p.githubUrl,
    ...extra,
  }
}

export const works: Work[] = [
  fromProject('social-saas', 'Kaizex', 'MULTI-TENANT / QUEUES / AI', 'PLATFORM', {
    problem: 'Marketing teams stitch together content tools and chat tools that do not share context.',
    built: 'A multi-tenant platform: knowledge-based chatbots, a visual automation builder, WhatsApp Business and a widget behind one inbox. Built solo.',
    runs: 'Independent Spring Boot workers over RabbitMQ, Redis scheduling, Elasticsearch search. [METRIC: uptime %]',
    result: '[RESULT: add verified outcome]',
  }),
  fromProject('sso-platform', 'Vault SSO', 'OAUTH2 / JWT / RBAC', 'AUTH', {
    problem: 'Several apps needed one sign-in with per-tenant roles, not a login table per app.',
    built: 'An OAuth2 SSO layer that injects org, tenant and role claims into every JWT so downstream services authorise without a lookup.',
    runs: 'Live in front of Kaizex. [METRIC: tokens issued / day]',
    result: '[RESULT: add verified outcome]',
  }),
  fromProject('webhook-proxy', 'Webhook Proxy', 'RELAY / LOCAL DEV / SECURITY', 'TOOLS', {
    problem: 'Testing Stripe and WhatsApp webhooks locally usually means exposing a tunnel you do not control.',
    built: 'A self-hosted relay gateway that receives provider webhooks and forwards them to a local machine.',
    runs: 'Self-hosted on my own server. [METRIC: events relayed]',
    result: '[RESULT: add verified outcome]',
  }),
  fromProject('session-logger', 'Session Logger', 'REACT / EXPRESS / POSTGRES', 'TOOLS', {
    problem: 'Tracking hours across a stopwatch, a notes app and a spreadsheet loses time.',
    built: 'A self-hosted web app: one-click sessions, automatic totals, monthly CSV export.',
    runs: 'Self-hosted. [METRIC: sessions logged]',
    result: '[RESULT: add verified outcome]',
  }),
  fromProject('microservices-migration', 'Monolith to Services', 'STRANGLER FIG / KAFKA', 'BACKEND', {
    problem: 'A single bad release or query could degrade unrelated domains in one monolith.',
    built: 'Event storming, six bounded contexts, strangler-fig extraction behind feature flags, sagas for cross-service flows.',
    runs: 'Kafka between services, Istio for mTLS. Employer system.',
    result: 'MTTR down 28% (figure from my resume).',
  }),
  fromProject('api-performance', 'API Performance', 'MYSQL / REDIS / INDEXING', 'BACKEND', {
    problem: 'Slow endpoints from N+1 queries, weak indexes and a cache that churned.',
    built: 'Query profiling, composite indexes, domain-aligned cache invalidation, async work off the critical path.',
    runs: 'Employer system.',
    result: 'p99 database latency down 40%, cache hit rate 54% to 87% (figures from my resume).',
  }),
  fromProject('cicd-automation', 'Deploy Reliability', 'CANARY / ROLLBACK / CI', 'PLATFORM', {
    problem: 'Releases failed in ways staging did not catch.',
    built: 'A canary pipeline with automated rollback on error-budget burn rate, plus contract tests in CI.',
    runs: 'Employer system.',
    result: 'Deployment failure rate down 30% (figure from my resume).',
  }),
  fromProject('slo-observability', 'SLO Observability', 'PROMETHEUS / GRAFANA', 'PLATFORM', {
    problem: 'Alerts fired on noise and missed slow burns.',
    built: 'SLO definitions, multi-window burn-rate alerts, per-service error-budget dashboards, runbooks.',
    runs: 'Employer system.',
    result: '[RESULT: add verified outcome]',
  }),
  fromProject('leadgen-pro', 'LeadGen Pro (Drip)', 'SCRAPING / LOCAL LLM / NODE', 'TOOLS', {
    problem: 'Finding and qualifying B2B leads by hand is slow, and hosted AI enrichment charges for every lead.',
    built: 'A scraper over GitHub, GitLab, Hacker News and Google search, SHA-256 and fuzzy-match deduplication, and a two-pass local Mistral 7B pipeline (Ollama) that scores leads hot, warm or cold and drafts outreach.',
    runs: 'Self-hosted: a Node.js and Express API with a React dashboard, behind nginx and PM2.',
    result: 'Live as Drip. Daily quota runs, a JWT-authenticated REST API and CSV export, with no per-lead AI cost.',
  }),
  {
    id: 'homelab',
    name: 'Homelab',
    tag: 'NGINX / DOCKER / JENKINS / LOCAL LLM',
    cat: 'PLATFORM',
    status: 'RUNNING',
    summary: 'A private server I run myself: reverse proxy, containers, CI pipelines, a remote dev environment and local models.',
    stack: ['Linux', 'Docker', 'Nginx', 'Jenkins', 'code-server', 'Ollama'],
    problem: 'I did not want infrastructure to stop at cloud dashboards and documentation.',
    built: 'Self-hosted services behind nginx, four Jenkins deploy pipelines, code-server for remote development, local LLMs for experiments.',
    runs: 'Hardware, topology and endpoints are deliberately not published. [PHOTO: add real photos]',
    result: '[RESULT: add verified outcome]',
    href: '/about',
  },
  {
    id: 'tools',
    name: 'Tools',
    tag: 'WEBHOOKS / TRANSCRIPTION / LOGGING / LEADS',
    cat: 'TOOLS',
    status: 'LIVE',
    summary: 'Four small tools I built and run on my own server: a webhook relay, a Hinglish audio transcriber, a session logger and a lead finder.',
    stack: ['FastAPI', 'Node.js', 'Express', 'React', 'PostgreSQL', 'Docker'],
    problem: 'Everyday jobs like testing webhooks or transcribing audio usually mean a hosted service with a fee, or a third party holding your data.',
    built: 'Webhook Proxy, Hinglish Transcriptor, Session Logger and LeadGen Pro (Drip). Each has its own page that says what it does and what it does not.',
    runs: 'Self-hosted on my own server.',
    result: 'Live. Open any of them from the tools page.',
    href: '/tools',
  },
]

// Search-intent copy for the case studies Search Console shows impressions for. Facts come from projects.ts.
const SEO: Record<string, Partial<Work>> = {
  'leadgen-pro': {
    seoTitle: 'LeadGen Pro: Self-Hosted B2B Lead Generation Tool',
    seoDesc: 'LeadGen Pro (Drip) scrapes GitHub, GitLab and Hacker News, dedupes leads and scores them with a local Mistral 7B model. No per-lead AI cost.',
    h1: 'LeadGen Pro: a self-hosted B2B lead generation tool',
    anchor: 'LeadGen Pro (Drip): self-hosted lead generation',
    tldr: 'LeadGen Pro, running as Drip, is a self-hosted B2B lead generation tool I built. It scrapes GitHub, GitLab, Hacker News and Google search, removes duplicate contacts, then a local Mistral 7B model (via Ollama) scores each lead hot, warm or cold and drafts outreach, so there is no per-lead AI cost.',
    faq: [
      { q: 'What is LeadGen Pro?', a: 'A self-hosted B2B lead generation tool. It scrapes public sources, deduplicates contacts and uses a local AI model to qualify, score and write outreach for each lead.' },
      { q: 'Does Drip have an API?', a: 'Yes. Drip has a JWT-authenticated REST API with rate limiting, used by its dashboard for lead management, scraping control and AI enrichment.' },
      { q: 'Does it cost anything per lead?', a: 'There is no per-lead AI cost. Mistral 7B runs locally through Ollama, so volume is limited by hardware and scraping rate limits, not by an API bill.' },
      { q: 'How are duplicate leads handled?', a: 'Exact matches use a SHA-256 email fingerprint, and near matches use Levenshtein fuzzy matching on name and domain. Deduplication runs before AI enrichment.' },
    ],
  },
  'session-logger': {
    seoTitle: 'Session Logger: Time Tracker with Billing and Reports',
    seoDesc: 'Session Logger is a self-hosted time tracker: one-click sessions, automatic billing calculation and monthly exports. React, Express and Postgres.',
    h1: 'Session Logger: a self-hosted time tracker',
    anchor: 'Session Logger: self-hosted time tracker',
  },
  'social-saas': {
    seoTitle: 'Kaizex: Multi-Tenant SaaS Platform Case Study',
    seoDesc: 'Kaizex case study: a multi-tenant Spring Boot and Next.js platform with a visual automation builder, WhatsApp and website chat, and RBAC.',
    h1: 'Kaizex: a multi-tenant SaaS platform case study',
    anchor: 'Kaizex: multi-tenant chatbot and automation platform',
  },
  'microservices-migration': {
    seoTitle: 'Monolith to Microservices Migration Case Study',
    seoDesc: 'A monolith to microservices migration case study: event storming, 6 bounded contexts, strangler fig cutover, Kafka sagas, MTTR down 28%.',
    h1: 'Monolith to microservices migration: a case study',
    anchor: 'Monolith to microservices migration case study',
    tldr: 'I led a monolith to microservices migration at Rampwin. Event storming produced 6 bounded contexts before any code moved. Services were extracted with the strangler fig pattern behind feature flags, talk over Kafka, and use sagas for cross-service transactions. MTTR dropped 28% because a failure now stays inside one domain.',
    faq: [
      { q: 'How do you start a monolith to microservices migration?', a: 'Agree the domain boundaries first. I ran event storming to find 6 bounded contexts and defined the service contracts before extracting any code.' },
      { q: 'How was the cutover done without downtime?', a: 'With the strangler fig pattern: new services took traffic through feature-flag routing at the Nginx layer while the monolith stayed live until each consumer was verified.' },
      { q: 'How are transactions handled across services?', a: 'Distributed sagas with compensating actions replaced the monolith’s single database transaction for checkout and order flows, with idempotent retries.' },
      { q: 'What changed after the migration?', a: 'Mean time to recovery dropped 28%, and a failure in one domain can no longer cascade into unrelated ones.' },
    ],
  },
  'cicd-automation': {
    seoTitle: 'CI/CD Case Study: Canary Deploys and Auto-Rollback',
    seoDesc: 'A CI/CD case study: canary releases, Prometheus burn-rate rollback in under 60 seconds and Pact contract tests. Deployment failures down 30%.',
    h1: 'CI/CD case study: canary deploys with automatic rollback',
    anchor: 'CI/CD case study: canary deploys and auto-rollback',
    tldr: 'I redesigned a deployment pipeline at Equinix around canary releases (5% to 25% to 100%) with gates on live error rate and p99 latency. A Prometheus burn-rate alert triggers a Kubernetes rollout undo in under 60 seconds, and Pact contract tests block breaking API changes in CI. Deployment failure rate fell 30%.',
    faq: [
      { q: 'What does the CI/CD pipeline do?', a: 'Build, test, scan and deploy from a Jenkins shared library, then a canary release that ramps 5% to 25% to 100% with hold gates at each step.' },
      { q: 'How does automatic rollback work?', a: 'A Prometheus alert on the canary’s error-budget burn rate calls a webhook that runs a Kubernetes rollout undo. Rollback went from about 12 minutes by hand to under 60 seconds.' },
      { q: 'How are breaking API changes caught?', a: 'Pact contract tests run on every commit for both provider and consumer, so a breaking change blocks the merge before staging.' },
    ],
  },
  'slo-observability': {
    seoTitle: 'SLO Observability Case Study: Burn-Rate Alerting',
    seoDesc: 'An SLO observability case study: SLO definitions, multi-window burn-rate alerts, per-service error budgets and runbooks for on-call.',
    h1: 'SLO observability: burn-rate alerting in practice',
    anchor: 'SLO burn-rate alerting case study',
  },
  'api-performance': {
    seoTitle: 'API Performance Case Study: p99 Latency Down 40%',
    seoDesc: 'An API performance case study: N+1 query removal, composite indexes and Redis cache redesign. p99 database latency down 40%, cache hits 54% to 87%.',
    h1: 'API performance case study: cutting p99 latency',
    anchor: 'API performance and p99 latency case study',
  },
  'sso-platform': { anchor: 'Vault SSO: multi-tenant OAuth2 and JWT' },
}
works.forEach((w) => Object.assign(w, SEO[w.id] ?? {}))

export const CATS: ('ALL' | Cat)[] = ['ALL', 'BACKEND', 'PLATFORM', 'AUTH', 'TOOLS']

/** Numbers below come from Kulshresth's own published resume copy (see src/pages/About.tsx). Confirm before relying on them. */
export const metrics = [
  { value: 40, prefix: '-', suffix: '%', caption: 'p99 database latency', source: 'API performance work, CarDekho, 2022-2024' },
  { value: 28, prefix: '-', suffix: '%', caption: 'mean time to recovery', source: 'Monolith to services, Rampwin, 2024-2025' },
  { value: 87, prefix: '', suffix: '%', caption: 'cache hit rate (from 54%)', source: 'Redis invalidation redesign, CarDekho' },
  { value: 30, prefix: '-', suffix: '%', caption: 'deployment failure rate', source: 'Canary pipeline, Equinix, 2025' },
]

export const timeline = [
  { role: 'Senior Software Engineer', org: 'Equinix', years: '2025 - now' },
  { role: 'Senior Software Engineer', org: 'Rampwin', years: '2024 - 2025' },
  { role: 'Backend Engineer', org: 'CarDekho', years: '2022 - 2024' },
]

export const explore = ['Local LLMs', 'System design', 'Kubernetes', 'Event-driven systems', 'Developer tooling']

export const arsenal = [
  { group: 'Languages', items: ['Java', 'TypeScript', 'Node.js', 'Python', 'Go'] },
  { group: 'Backend', items: ['Spring Boot', 'Express', 'Kafka', 'RabbitMQ', 'REST'] },
  { group: 'Data', items: ['MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'DynamoDB'] },
  { group: 'Platform', items: ['Docker', 'Kubernetes', 'Nginx', 'Jenkins', 'GitHub Actions'] },
]

/** Roles, from the resume copy that was already public on this site. Confirm before relying on any figure. */
export const experience = [
  {
    role: 'Senior Software Engineer',
    org: 'Equinix',
    years: 'Jun 2025 - present',
    where: 'Remote, India',
    notes: [
      'Rewrote the Spring Boot data-access layer with targeted query work and composite indexes: MySQL p99 latency down 40%, API latency down 35%.',
      'Built a canary deployment pipeline that rolls back automatically on error-budget burn rate: deployment failure rate down 30%.',
      'Added Pact contract tests to CI so breaking API changes fail the pull request, not the release.',
      'Led incident response and postmortems; wrote runbooks covering 12 failure modes.',
    ],
  },
  {
    role: 'Senior Software Engineer',
    org: 'Rampwin',
    years: 'Dec 2024 - May 2025',
    where: 'Jaipur, India',
    notes: [
      'Led a monolith-to-microservices migration: event storming into 6 bounded contexts, strangler-fig cutover behind feature flags.',
      'MTTR down 28% because failures stay inside one domain.',
      'Designed saga orchestration for checkout and order flows with compensating transactions and idempotent retries.',
      'Tuned MongoDB under heavy writes: compound indexes, write concern, read-replica routing.',
    ],
  },
  {
    role: 'Backend Engineer',
    org: 'CarDekho',
    years: 'Jan 2022 - Nov 2024',
    where: 'Jaipur, India',
    notes: [
      'Built a chatbot automation system on a branching decision engine; weekly engagement up 20%.',
      'Removed N+1 queries, redesigned indexes and the Redis strategy: p99 database latency down 40%.',
      'Raised the Redis cache hit rate from 54% to 87% with domain-aligned invalidation.',
      'Led a zero-downtime LMS migration using dual writes and a progressive cutover.',
    ],
  },
]
