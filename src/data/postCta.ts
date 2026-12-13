// Call-to-action shown at the end of a blog post. Edit the copy here; each post
// picks a variant and writes its own one-line `hook` in posts.ts.
//
// Rules for the copy: promise a specific, small deliverable, never a guarantee
// ("vulnerability free" is not something anyone can promise), and keep the
// reply-time line below true to what you can actually do.

export type CtaVariant = 'exposure' | 'backend' | 'auth'

export interface CtaConfig {
  eyebrow: string
  /** What the reader gets back. Shown as a short list. */
  gets: string[]
  /** What the reader should put in the email. */
  send: string
  button: string
  /** Subject prefix for the prefilled email. */
  subjectPrefix: string
}

export const CTA_REPLY_PROMISE = 'I reply personally, usually within 2 working days.'

export const ctaVariants: Record<CtaVariant, CtaConfig> = {
  exposure: {
    eyebrow: 'Exposure check',
    gets: [
      'Whether you are affected, in plain words',
      'The patch or workaround for your exact setup',
      'What to check for signs of compromise',
    ],
    send: 'the product, the version and how it is reachable (internet, VPN, internal)',
    button: 'Get my exposure check',
    subjectPrefix: 'Exposure check',
  },
  backend: {
    eyebrow: 'Backend review',
    gets: [
      'The most likely cause, from your logs or code',
      'What I would change first and why',
      'What to measure to know it worked',
    ],
    send: 'the failing endpoint, job or webhook, and what you see when it fails',
    button: 'Ask for a review',
    subjectPrefix: 'Backend review',
  },
  auth: {
    eyebrow: 'Auth review',
    gets: [
      'The gaps in your current login or SSO design',
      'The order I would fix them in',
      'What to test before you ship',
    ],
    send: 'how users sign in today and what you are about to change',
    button: 'Ask for an auth review',
    subjectPrefix: 'Auth review',
  },
}

/** Used when a post sets no `cta`, so every post gets one. */
export const DEFAULT_CTA: { variant: CtaVariant; hook: string } = {
  variant: 'backend',
  hook: 'Have a similar problem in your system? Tell me what you are seeing and I will tell you where I would look first.',
}
