// Tools that are running on my own server. Only things I checked are live go here.
// Last checked 2026-12-09 with a plain HTTP request to each address.
// Add a tool here and it appears on /tools, in the category counts and in the search.

export type ToolCategory = 'Developer' | 'Productivity' | 'AI'

export interface Tool {
  id: string
  name: string
  description: string
  category: ToolCategory
  tags: string[]
  /** Where the tool lives. Starts with / for a page on this domain. */
  href: string
  /** True when href is a separate app on the same domain (full page load, not the React router). */
  external?: boolean
  access: string
  github?: string
  icon: 'mic' | 'timer' | 'radar' | 'webhook'
}

export const TOOL_CATEGORIES: ToolCategory[] = ['Developer', 'Productivity', 'AI']

export const tools: Tool[] = [
  {
    id: 'hinglish-transcriptor',
    name: 'Hinglish Transcriptor',
    description: 'Turn an audio or video file into Hinglish text. It runs Whisper on my own server and does not keep the audio.',
    category: 'AI',
    tags: ['AI', 'Productivity'],
    href: '/productivity/transcriptor/',
    external: true,
    access: 'Free sign-up',
    icon: 'mic',
  },
  {
    id: 'session-logger',
    name: 'Session Logger',
    description: 'One-click time tracking with billing snapshots and a CSV export you can drop into an invoice.',
    category: 'Productivity',
    tags: ['Productivity', 'Billing'],
    href: '/session-logger/',
    external: true,
    access: 'Login',
    github: 'https://github.com/KulshresthJangid/session-logger',
    icon: 'timer',
  },
  {
    id: 'leadgen-pro',
    name: 'LeadGen Pro',
    description: 'A self-hosted B2B lead finder. A local Mistral 7B model scores each lead and drafts the outreach.',
    category: 'AI',
    tags: ['AI', 'Sales'],
    href: '/drip/',
    external: true,
    access: 'Login',
    icon: 'radar',
  },
  {
    id: 'webhook-proxy',
    name: 'Webhook Proxy',
    description: 'Catch Stripe, Meta and WhatsApp webhooks on a server and forward them to a local machine without opening a port.',
    category: 'Developer',
    tags: ['Developer', 'Webhooks'],
    href: '/projects/webhook-proxy',
    access: 'Case study',
    github: 'https://github.com/KulshresthJangid/webhook-proxy',
    icon: 'webhook',
  },
]
