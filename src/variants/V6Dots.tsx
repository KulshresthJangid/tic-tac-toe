import { BLOG_URL } from '../lib/seo'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { SITE, works } from '../data/site'
import { useVariantMeta, usePrefersReducedMotion } from './Shared'

// Two hands reach toward each other, drawn live as a black dot-matrix (LED halftone) on a canvas.
// The luminance source is one photo sheet of four hands; each hand periodically dissolves, dot by dot, into a second pose.
const SHEET =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261030_025250_100df7b8-31fd-4614-aa4a-c1b7d5b6b273.png&w=1600&q=85'

type Rect = [number, number, number, number]
const SRC: Record<'LA' | 'RA' | 'LB' | 'RB', Rect> = {
  LA: [0, 0.06, 0.47, 0.4],
  RA: [0.53, 0.06, 0.47, 0.4],
  LB: [0, 0.55, 0.47, 0.4],
  RB: [0.53, 0.55, 0.47, 0.4],
}
const LOOP = 20
const LEVELS = [0, 0.26, 0.52, 0.78, 1]
const INK = '#0d0d0d'

// The hands are drawn in running code instead of dots. Each row scrolls one line of real backend code.
const CODE = [
  '@KafkaListener(topics = "orders", groupId = "billing") public void onOrder(OrderEvent e) { repo.save(e.toEntity()); }',
  'redis.opsForValue().set("session:" + id, token, Duration.ofMinutes(30)); if (!jwt.verify(token)) throw new UnauthorizedException();',
  'kubectl rollout status deployment/auth-service --timeout=120s && kubectl get pods -l app=auth -o wide',
  'server { listen 80; location /api/ { proxy_pass http://127.0.0.1:3002; proxy_set_header X-Forwarded-Proto https; } }',
  '@Transactional public Invoice charge(UUID id) { return gateway.capture(id).orElseThrow(NotFoundException::new); }',
  'producer.send(new ProducerRecord<>("events", key, payload)).get(); consumer.commitSync(); channel.ack(msg);',
  'CREATE INDEX idx_leads_tenant ON leads (tenant_id, created_at DESC); SELECT * FROM sessions WHERE expires_at > now();',
  'channel.consume("pipeline_jobs", async (msg) => { await runPipeline(JSON.parse(msg.content)); channel.ack(msg); });',
].map((l) => l.replace(/ /g, '.') + '..')
const CHARS = Array.from(new Set(CODE.join('').split('')))
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'
// glyph size and ink strength per density level (level 0 is empty)
const GLYPH_SIZE = [0, 0.95, 1.05, 1.15, 1.25]
const GLYPH_ALPHA = [0, 0.55, 0.75, 0.9, 1]

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mixAt = (t: number, on: number, off: number, dur: number) => smooth(on, on + dur, t) * (1 - smooth(off, off + dur, t))
const fract = (x: number) => x - Math.floor(x)
const hash = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453)

/** The dot-matrix hands. Starts only after the sheet loads; if it never loads the hero still reads fine without it. */
function DotHands({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let W = 0
    let H = 0
    let DPR = 1
    let step = 7
    let rowStep = 14
    let cols = 0
    let rows = 0
    const tiles: Partial<Record<keyof typeof SRC, HTMLCanvasElement>> = {}
    const mk = () => document.createElement('canvas')
    const fA = mk()
    const fB = mk()
    const cA = fA.getContext('2d', { willReadFrequently: true })
    const cB = fB.getContext('2d', { willReadFrequently: true })
    let atlas: HTMLCanvasElement | null = null
    let gw = 1
    let gh = 1
    let raf = 0
    let visible = true
    let alive = true
    let ready = false
    const t0 = performance.now()

    const resize = () => {
      DPR = Math.min(2, window.devicePixelRatio || 1)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * DPR)
      canvas.height = Math.round(H * DPR)
      step = Math.max(5, W / 205)
      rowStep = step * 2.05
      cols = Math.ceil(W / step)
      rows = Math.ceil(H / rowStep)
      fA.width = fB.width = cols
      fA.height = fB.height = rows
      buildAtlas()
    }

    // Every character is drawn once per level into a sheet, then stamped per cell: much cheaper than fillText.
    const buildAtlas = () => {
      gw = Math.ceil(step * 1.5 * DPR)
      gh = Math.ceil(rowStep * 0.95 * DPR)
      const a = mk()
      a.width = gw * CHARS.length
      a.height = gh * LEVELS.length
      const ac = a.getContext('2d')
      if (!ac) return
      ac.fillStyle = INK
      ac.textAlign = 'center'
      ac.textBaseline = 'middle'
      for (let lv = 1; lv < LEVELS.length; lv++) {
        ac.font = `${lv >= 3 ? 600 : 500} ${Math.round(step * 1.45 * GLYPH_SIZE[lv] * DPR)}px ${MONO}`
        ac.globalAlpha = GLYPH_ALPHA[lv]
        for (let c = 0; c < CHARS.length; c++) ac.fillText(CHARS[c], c * gw + gw / 2, lv * gh + gh / 2)
      }
      atlas = a
    }

    const place = (c: CanvasRenderingContext2D, key: keyof typeof SRC, left: boolean, t: number) => {
      const tile = tiles[key]
      if (!tile) return
      const portrait = H > W
      const ph = left ? 0 : Math.PI
      const a = (2 * Math.PI * t) / LOOP
      const hw = W * (portrait ? 0.66 : 0.53)
      const hh = (hw * (0.4 * 1520)) / (0.47 * 2688)
      const cy = H * (portrait ? 0.66 : 0.54)
      const reach = (0.035 * Math.sin(a + ph) + 0.012 * Math.sin(2 * a + 1.3 + ph)) * W
      const sc = 1 + 0.07 * Math.sin(a + 0.9 + ph)
      const rot = (left ? 1 : -1) * 0.045 * Math.sin(a + 2.1 + ph)
      const x = left ? reach - W * 0.045 : W - hw + W * 0.045 - reach
      const px = left ? x : x + hw
      c.save()
      c.scale(cols / W, rows / H)
      c.translate(px, cy)
      c.rotate(rot)
      c.scale(sc, sc)
      c.translate(-px, -cy)
      c.drawImage(tile, x, cy - hh / 2, hw, hh)
      c.restore()
    }

    const render = (tIn: number) => {
      if (!ready || !cA || !cB || !cols || !rows || !atlas) return
      const t = ((tIn % LOOP) + LOOP) % LOOP
      for (const [c, keys] of [
        [cA, ['LA', 'RA']],
        [cB, ['LB', 'RB']],
      ] as const) {
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.globalCompositeOperation = 'source-over'
        c.fillStyle = '#fff'
        c.fillRect(0, 0, cols, rows)
        // multiply keeps each tile's white background from erasing the other hand
        c.globalCompositeOperation = 'multiply'
        place(c, keys[0] as keyof typeof SRC, true, t)
        place(c, keys[1] as keyof typeof SRC, false, t)
        c.globalCompositeOperation = 'source-over'
      }
      const dA = cA.getImageData(0, 0, cols, rows).data
      const dB = cB.getImageData(0, 0, cols, rows).data

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const mL = mixAt(t, 6.2, 14.6, 1.6)
      const mR = mixAt(t, 2.4, 10.4, 1.6)
      const tick = Math.floor(t * 7)
      const portrait = H > W
      const qx = portrait ? 0.44 : 0.2
      const qy = portrait ? 0.33 : 0.385
      const charIndex = new Map(CHARS.map((c, k) => [c, k]))

      for (let j = 0; j < rows; j++) {
        const glitch = hash(j, tick) > 0.965 ? Math.round((hash(tick, j) - 0.5) * 8) : 0
        const py = (j + 0.5) * rowStep
        const line = CODE[j % CODE.length]
        const off = Math.floor(tIn * (5 + hash(j, 3.3) * 9)) + j * 13
        const ey = (py / H - qy) / 0.085
        for (let i = 0; i < cols; i++) {
          const seed = 0.55 * hash(i, j) + 0.45 * hash(j * 3.1, 7.7)
          const m = i < cols / 2 ? mL : mR
          const si = clamp(i - glitch, 0, cols - 1)
          const idx = (j * cols + si) * 4
          const lum = (seed < m ? dB[idx] : dA[idx]) / 255
          let v = clamp((1 - lum - 0.16) / 0.42)
          if (v <= 0) continue
          if (m > 0.001 && m < 0.999) {
            const d = Math.abs(seed - m)
            if (d < 0.12) {
              v *= d / 0.12
              if (hash(i + tick, j) <= 0.4) v *= 0.3
            }
          }
          v *= 0.86 + 0.14 * Math.sin(t * 3.2 + seed * 40)
          const cx = Math.abs((i + 0.5) / cols - 0.5)
          v *= smooth(0.035, 0.11, cx)
          v *= smooth(0.85, 1.25, Math.hypot(cx / qx, ey))
          let lv = 0
          for (let k = LEVELS.length - 1; k > 0; k--) {
            if (v >= LEVELS[k] - 0.13) {
              lv = k
              break
            }
          }
          if (lv === 0) continue
          const x = (i + 0.5) * step
          const ch = line[(((i + off) % line.length) + line.length) % line.length]
          const ci = charIndex.get(ch) ?? 0
          ctx.drawImage(atlas, ci * gw, lv * gh, gw, gh, x - gw / 2 / DPR, py - gh / 2 / DPR, gw / DPR, gh / DPR)
        }
      }
    }

    const loop = (now: number) => {
      if (!alive) return
      if (visible) render((now - t0) / 1000)
      raf = requestAnimationFrame(loop)
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!alive) return
      const nw = img.naturalWidth
      const nh = img.naturalHeight
      for (const k of Object.keys(SRC) as (keyof typeof SRC)[]) {
        const [fx, fy, fw, fh] = SRC[k]
        const sw = nw * fw
        const sh = nh * fh
        const tw = 420
        const th = Math.round(tw * (sh / sw))
        const tc = mk()
        tc.width = tw
        tc.height = th
        const tctx = tc.getContext('2d')
        if (!tctx) continue
        tctx.imageSmoothingQuality = 'high'
        tctx.drawImage(img, nw * fx, nh * fy, sw, sh, 0, 0, tw, th)
        tiles[k] = tc
      }
      ready = true
      resize()
      if (reduced) render(8)
      else raf = requestAnimationFrame(loop)
    }
    img.src = SHEET

    resize()
    const onResize = () => {
      resize()
      if (ready && reduced) render(8)
    }
    window.addEventListener('resize', onResize)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(canvas)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      io.disconnect()
    }
  }, [reduced])

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full block" />
}

const STACK = [
  { n: 'Java', d: 'M3 15c0-7 5-12 14-12-1 9-6 14-13 13l-1 2-2-1z' },
  { n: 'Spring Boot', d: 'M10 1l8 4.5v9L10 19l-8-4.5v-9zM10 6l-4 2.3v4.4L10 15l4-2.3V8.3z' },
  { n: 'Kafka', d: 'M1 5q4.5-3 9 0t9 0v3q-4.5 3-9 0t-9 0zm0 7q4.5-3 9 0t9 0v3q-4.5 3-9 0t-9 0z' },
  { n: 'Redis', d: 'M10 1a9 9 0 110 18 9 9 0 010-18zm0 3a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 110 6 3 3 0 010-6z' },
  { n: 'Kubernetes', d: 'M1 17L7 6l3 5 3-7 6 13z' },
  { n: 'Nginx', d: 'M10 1l9 4-9 4-9-4zm-9 8l9 4 9-4v3l-9 4-9-4zm0 5l9 4 9-4v2l-9 4-9-4z' },
]

export default function V6Dots() {
  useVariantMeta('/v6-dots')
  const reduced = usePrefersReducedMotion()
  return (
    <div className="variant-root min-h-screen bg-[#f7f7f5] text-[#111] font-sans">
      <main>
        <section className="relative h-screen min-h-[660px] overflow-hidden">
          <DotHands reduced={reduced} />

          <header className="relative z-[3] flex items-center justify-center gap-[clamp(18px,2.6vw,40px)] pt-9 text-[13.5px] max-md:justify-between max-md:px-[18px] max-md:pt-[22px]">
            <h1 className="flex items-center gap-2 mr-2.5 text-[15px] font-semibold tracking-[-0.01em]">
              <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true">
                <path d="M2 0h4v18H2zM7 9c3-1 5-4 6-9h3c-1 5-3 8-6 9 3 1 5 4 6 9h-3c-1-5-3-8-6-9z" />
              </svg>
              {SITE.name}
              <span className="sr-only"> · {SITE.role}</span>
            </h1>
            <nav aria-label="Primary" className="flex items-center gap-[clamp(18px,2.6vw,40px)] max-md:hidden">
              <Link to="/projects" className="text-[#3a3a3a] hover:text-black transition-colors">Work</Link>
              <Link to="/tools" className="text-[#3a3a3a] hover:text-black transition-colors">Tools</Link>
              <Link to={BLOG_URL} className="text-[#3a3a3a] hover:text-black transition-colors">Notes</Link>
              <Link to="/about" className="text-[#3a3a3a] hover:text-black transition-colors">About</Link>
              <a href={SITE.links.github} target="_blank" rel="noopener noreferrer" className="text-[#3a3a3a] hover:text-black transition-colors">GitHub</a>
            </nav>
            <a href={SITE.links.email} className="ml-2.5 rounded-full bg-[#111] px-[21px] py-2.5 font-medium text-white transition-transform hover:-translate-y-px max-md:ml-0">
              Get in touch
            </a>
          </header>

          <div className="absolute left-1/2 top-[24.5%] z-[3] w-[min(92vw,720px)] -translate-x-1/2 text-center max-md:top-[20%]">
            <h2 className="font-medium leading-[1.04] tracking-[-0.035em] text-[clamp(38px,3.75vw,68px)]">
              <span className="block text-[#9a9a9a]">Backend systems,</span>
              <span className="block">built to last.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[340px] text-[clamp(13px,1.02vw,15.5px)] leading-[1.4] text-[#7b7b7b]">
              Microservices, event-driven pipelines and auth, built and run end to end.
            </p>
            <div className="group relative mt-[clamp(34px,3.6vw,52px)] inline-block">
              <span
                aria-hidden="true"
                className="absolute inset-x-[10%] -bottom-1.5 h-4 rounded-[50%] opacity-85 blur-[9px] transition-all duration-300 group-hover:-bottom-[9px] group-hover:opacity-100 group-hover:blur-[12px]"
                style={{ background: 'linear-gradient(90deg,#ffcf5a,#7dffa8,#5ad7ff,#9b7bff,#ff6fd8,#ffb36b)' }}
              />
              <a href="#work" className="relative inline-block rounded-full bg-[#111] px-5 py-[11px] text-[13.5px] font-medium text-white transition-transform duration-300 group-hover:-translate-y-px">
                See the work
              </a>
            </div>
          </div>

          <ul className="absolute inset-x-0 bottom-[clamp(28px,6vh,64px)] z-[3] flex flex-wrap items-center justify-center gap-x-[clamp(26px,4.6vw,66px)] gap-y-3.5 px-4 text-[clamp(13px,1.18vw,17px)] font-medium tracking-[-0.01em] text-[#8d8d8d]" aria-label="Stack">
            {STACK.map((s) => (
              <li key={s.n} className="flex items-center gap-[7px]">
                <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={s.d} /></svg>
                {s.n}
              </li>
            ))}
          </ul>
        </section>

        <section id="work" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="text-xs uppercase tracking-[0.3em] text-[#5a3fd6]">Work</h2>
          <ol className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {works.map((w, i) => (
              <li key={w.id}>
                <Link to={w.href} className="group grid items-baseline gap-2 py-7 sm:grid-cols-[4rem_1fr_auto] sm:gap-6">
                  <span className="font-mono text-sm text-black/35">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block text-3xl font-medium tracking-[-0.03em] transition-colors group-hover:text-[#5a3fd6] sm:text-4xl">{w.name}</span>
                    <span className="mt-2 block max-w-2xl text-black/55">{w.problem}</span>
                  </span>
                  <span className="text-[11px] uppercase tracking-widest text-black/40">{w.tag}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  )
}
