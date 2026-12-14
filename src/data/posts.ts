// Blog posts. The source of truth is blogDB (MongoDB), served by the tool-admin-blog service and
// edited at admin.buildwithkulshresth.com. `npm run build` / `npm run dev` first run scripts/fetch-posts.mjs, which
// writes posts.generated.json from the public API (falling back to posts.snapshot.json, a
// committed copy, if the API is unreachable). Paragraph text supports `inline code` between
// backticks. Anything attributed to a third party is a description of their public documentation.

import type { CtaVariant } from './postCta'

export type PostBlock =
  | { t: 'h2'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'code'; lang: string; code: string }
  | { t: 'sources'; items: { label: string; url: string }[] }

export interface Post {
  slug: string
  /** <title>, kept under 60 characters. */
  title: string
  /** meta description, kept under 155 characters. */
  description: string
  h1: string
  excerpt: string
  datePublished: string
  dateModified: string
  tags: string[]
  /** The case study this post expands on. */
  projectId: string
  /** End-of-post call to action. Omit to use DEFAULT_CTA. */
  cta?: { variant: CtaVariant; hook: string }
  body: PostBlock[]
}


import generated from './posts.generated.json'

export const posts: Post[] = (generated as { posts: Post[] }).posts

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug)
}
