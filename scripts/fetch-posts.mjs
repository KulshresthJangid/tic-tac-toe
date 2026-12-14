// Pulls the blog posts from the public blog-api into src/data/posts.generated.json (gitignored) before
// dev/build. If the API cannot be reached, falls back to the committed src/data/posts.snapshot.json so a
// deploy never breaks because the blog service is down.
//   node scripts/fetch-posts.mjs             normal (used by predev/prebuild)
//   node scripts/fetch-posts.mjs --snapshot  also refresh the committed snapshot from the API
//   BLOG_API_URL=...                         default https://admin.buildwithkulshresth.com (the tool-admin-blog service)
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data')
const out = path.join(dir, 'posts.generated.json')
const snap = path.join(dir, 'posts.snapshot.json')
const api = (process.env.BLOG_API_URL || 'https://admin.buildwithkulshresth.com').replace(/\/$/, '')
const wantSnapshot = process.argv.includes('--snapshot')

async function fromApi() {
  const res = await fetch(api + '/v1/posts', { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  const data = await res.json()
  if (!Array.isArray(data.posts) || data.posts.length === 0) throw new Error('API returned no posts')
  return { posts: data.posts }
}

let data, source
try {
  data = await fromApi()
  source = 'API ' + api
} catch (e) {
  if (wantSnapshot) { console.error('fetch-posts: cannot refresh snapshot: ' + e.message); process.exit(1) }
  console.warn(`fetch-posts: API unavailable (${e.message}); using the committed snapshot`)
  data = JSON.parse(await readFile(snap, 'utf8'))
  source = 'snapshot'
}
await writeFile(out, JSON.stringify(data))
if (wantSnapshot) await writeFile(snap, JSON.stringify(data, null, 1) + '\n')
console.log(`fetch-posts: ${data.posts.length} posts from ${source}`)
