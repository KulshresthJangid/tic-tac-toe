import { BLOG_URL } from '../lib/seo'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE, works } from '../data/site'
import { useVariantMeta, usePrefersReducedMotion } from './Shared'

// Paper-craft slider: five pastel colour fields, folded-paper objects floating at different depths,
// a tall two-line title, a numbered tab list with a progress line, and a 2.5s looping slide transition.
// The objects are cut from sprite sheets (CSS background crops), so no extra image files are needed here.

const sheet = (id: string) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${id}.png&w=1600&q=85`

const SHEETS = {
  s1: sheet('hf_20261111_220652_7971eee8-dbed-4c0c-88a9-cd5772b5afc9'),
  s2: sheet('hf_20261111_220651_df022d4d-2138-4a6e-a7c0-d3292ed6e3af'),
  s3: sheet('hf_20261111_220652_551a1ee3-3deb-4057-bc02-5e070de60636'),
  s4: sheet('hf_20261111_220652_d0ec09b0-b7c1-4601-90ea-dd3f2b6a9284'),
  s5: sheet('hf_20261111_220650_88a4dc53-9985-4ca3-a53d-01ac559c178c'),
}
type SheetKey = keyof typeof SHEETS

/** Crop boxes as percentages of the full sheet: x, y, width, height. */
const CROPS: Record<SheetKey, [number, number, number, number][]> = {
  s1: [[9.18, 8.79, 39.06, 33.98], [63.09, 11.72, 25.2, 31.84], [14.06, 63.09, 25.59, 18.36], [63.48, 63.09, 18.55, 19.14]],
  s2: [[10.94, 8.79, 26.37, 37.89], [53.91, 16.99, 40.63, 31.45], [14.45, 58.79, 24.02, 25.59], [58.59, 62.5, 25.98, 22.07]],
  s3: [[12.11, 3.91, 26.56, 41.8], [58.01, 13.09, 35.35, 28.91], [12.89, 54.1, 25.98, 35.74], [58.01, 63.67, 33.59, 21.68]],
  s4: [[4.3, 5.86, 42.77, 39.65], [55.08, 10.94, 38.28, 33.59], [13.09, 60.16, 28.32, 25.2], [60.35, 58.98, 24.22, 30.08]],
  s5: [[6.25, 10.35, 39.06, 28.52], [59.96, 7.62, 29.88, 33.2], [16.21, 57.23, 25, 28.71], [0, 0, 1, 1]],
}

interface Obj {
  q: number
  /** Width as a percentage of the card width, and home position d (desktop) / m (phone) as % of the viewport. */
  w: number
  d: [number, number]
  m: [number, number]
  sp: number
}
interface Slide {
  sheet: SheetKey
  bg: string
  /** Objects: the first is drawn behind the title, the other two in front of it. */
  objs: [Obj, Obj, Obj]
}

const SLIDES: Slide[] = [
  { sheet: 's1', bg: '#F7C6B2', objs: [{ q: 1, w: 27, d: [23, 13], m: [33, 23], sp: 0.9 }, { q: 0, w: 43, d: [7, 41], m: [2, 51], sp: 1.1 }, { q: 2, w: 31, d: [70, 45], m: [62, 55], sp: 1.2 }] },
  { sheet: 's2', bg: '#B7D3F3', objs: [{ q: 0, w: 27, d: [19, 9], m: [10, 21], sp: 0.9 }, { q: 2, w: 28, d: [11, 47], m: [4, 53], sp: 1.1 }, { q: 1, w: 47, d: [64, 41], m: [46, 54], sp: 1.25 }] },
  { sheet: 's3', bg: '#BEE5D3', objs: [{ q: 0, w: 28, d: [22, 10], m: [30, 20], sp: 0.9 }, { q: 2, w: 29, d: [7, 44], m: [3, 52], sp: 1.1 }, { q: 1, w: 38, d: [68, 43], m: [58, 55], sp: 1.2 }] },
  { sheet: 's4', bg: '#F6E3A1', objs: [{ q: 0, w: 44, d: [24, 7], m: [14, 20], sp: 0.9 }, { q: 2, w: 30, d: [11, 46], m: [4, 52], sp: 1.1 }, { q: 1, w: 40, d: [67, 43], m: [56, 56], sp: 1.3 }] },
  { sheet: 's5', bg: '#CDBBF2', objs: [{ q: 1, w: 30, d: [22, 12], m: [33, 22], sp: 0.9 }, { q: 0, w: 46, d: [8, 41], m: [2, 51], sp: 1.1 }, { q: 2, w: 27, d: [70, 46], m: [62, 56], sp: 1.2 }] },
]

const N = SLIDES.length
const INK = '#1D1B2E'
const items = works.slice(0, N)

/** Two title lines per work: split the name, or pair a single word with its category. */
function titleLines(name: string, cat: string): [string, string] {
  const words = name.replace(/\s*\(.*\)/, '').split(' ')
  if (words.length === 1) return [words[0], cat.toLowerCase()]
  const last = words[words.length - 1]
  return [words.slice(0, -1).join(' '), last]
}

const real = (i: number) => ((i % N) + N) % N
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const power4InOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4)
const power3Out = (t: number) => 1 - (1 - t) ** 3
const quintInOut = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2)
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a)
  const B = hex(b)
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('')
}

interface ObjEl {
  el: HTMLDivElement
  sh: HTMLDivElement
  slide: number
  back: boolean
  idx: number
  w: number
  h: number
  hx: number
  hy: number
  sp: number
  mx: number
  my: number
}
interface TitleEl {
  el: HTMLDivElement
  slide: number
  fs: number
}

export default function V7Folds() {
  useVariantMeta('/v7-folds')
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const goRef = useRef<(i: number) => void>(() => {})
  const pauseRef = useRef<(p: boolean) => void>(() => {})
  const [cur, setCur] = useState(0)
  const [epoch, setEpoch] = useState(0)

  const onChange = useCallback((i: number) => {
    setCur(i)
    setEpoch((e) => e + 1)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage) return

    let W = 0
    let H = 0
    let mobile = false
    let alive = true
    let visible = true
    let alpha = 0
    let goto = 0
    let smooth = 0
    let int = 0
    let drag = false
    let dragStart = 0
    let dragStartSmooth = 0
    let velocity = 0
    let lastGoto = 0
    let lastT = 0
    let tween: { from: number; to: number; t0: number; dur: number; ease: (t: number) => number } | null = null
    let bgFrom = SLIDES[0].bg
    let bgTo = SLIDES[0].bg
    let bgT0 = 0
    let bgDur = 0
    let mouse = { x: 0, y: 0 }
    let timer = 0
    let paused = false
    const objs: ObjEl[] = []
    const titles: TitleEl[] = []

    // --- build the stage once -------------------------------------------------------------
    SLIDES.forEach((s, si) => {
      const lines = titleLines(items[si].name, items[si].cat)
      const mkObj = (oi: number) => {
        const o = s.objs[oi]
        const el = document.createElement('div')
        const sh = document.createElement('div')
        el.style.cssText = `position:absolute;left:0;top:0;background-image:url("${SHEETS[s.sheet]}");background-repeat:no-repeat;pointer-events:none;will-change:transform;display:none`
        sh.style.cssText = 'position:absolute;left:0;top:0;border-radius:50%;background:rgba(29,27,46,.22);filter:blur(14px);pointer-events:none;will-change:transform;display:none'
        stage.appendChild(sh)
        stage.appendChild(el)
        objs.push({ el, sh, slide: si, back: oi === 0, idx: oi, w: 0, h: 0, hx: 0, hy: 0, sp: o.sp, mx: 0, my: 0 })
      }
      mkObj(0)
      const t = document.createElement('div')
      t.setAttribute('aria-hidden', 'true')
      t.style.cssText = `position:absolute;left:0;top:0;color:${INK};font-weight:500;letter-spacing:-0.025em;line-height:1.02;text-align:center;white-space:nowrap;pointer-events:none;will-change:transform;display:none`
      t.innerHTML = `<span style="display:block">${lines[0]}</span><span style="display:block">${lines[1]}</span>`
      stage.appendChild(t)
      titles.push({ el: t, slide: si, fs: 0 })
      mkObj(1)
      mkObj(2)
    })

    const layout = () => {
      W = root.clientWidth
      H = root.clientHeight
      mobile = W <= 820 && H >= W
      const base = mobile ? 0.13125 * W : Math.round(Math.min(0.099 * W, 0.19 * H))
      const cardW = mobile ? 0.78 * W : 0.36 * W
      const tt = H / 2 - 1.36 * base - 0.04 * H
      titles.forEach((t) => {
        const longest = Math.max(...titleLines(items[t.slide].name, items[t.slide].cat).map((l) => l.length))
        t.fs = base * Math.min(1, 8.5 / longest)
        t.el.style.fontSize = `${t.fs}px`
      })
      objs.forEach((o) => {
        const def = SLIDES[o.slide].objs[o.idx]
        const crop = CROPS[SLIDES[o.slide].sheet][def.q]
        const w = (cardW * def.w) / 100
        const h = (w * crop[3]) / crop[2]
        const bs = w / (crop[2] / 100)
        o.w = w
        o.h = h
        o.el.style.width = `${w}px`
        o.el.style.height = `${h}px`
        o.el.style.backgroundSize = `${bs}px ${bs}px`
        o.el.style.backgroundPosition = `${-(crop[0] / 100) * bs}px ${-(crop[1] / 100) * bs}px`
        o.sh.style.width = `${0.62 * w}px`
        o.sh.style.height = `${0.11 * w}px`
        // Desktop: remap the home x to clear the tab list on the left. Phones: keep the objects clear of the title.
        let hx = mobile ? (def.m[0] * W) / 100 : ((20 + 0.76 * def.d[0]) * W) / 100
        let hy = ((mobile ? def.m[1] : def.d[1]) * H) / 100
        if (mobile) {
          hy = o.back ? Math.min(hy, tt - 0.95 * h) : Math.max(hy, tt + 1.45 * base)
          hx = clamp(hx, 0, W - w)
        }
        o.hx = hx
        o.hy = hy
      })
    }

    // --- index control --------------------------------------------------------------------
    const gotoIdx = (target: number) => {
      smooth = real(smooth)
      goto = real(goto)
      let t = target
      if (Math.abs(t - goto) > N / 2) t += t > goto ? -N : N
      if (Math.round(t) === Math.round(goto) && !tween) return
      setIntFrom(t)
      tween = { from: goto, to: t, t0: performance.now(), dur: reduced ? 1 : 2500, ease: power4InOut }
    }
    const setIntFrom = (t: number) => {
      const n = real(Math.round(t))
      if (n !== int) {
        int = n
        onChange(n)
        bgFrom = bgAt(performance.now())
        bgTo = SLIDES[n].bg
        bgT0 = performance.now()
        bgDur = reduced ? 1 : 2500
        restartTimer()
      }
    }
    const bgAt = (now: number) => {
      const t = bgDur ? clamp((now - bgT0) / bgDur) : 1
      return t >= 1 ? bgTo : mixHex(bgFrom, bgTo, bgDur === 2500 ? quintInOut(t) : t)
    }
    const restartTimer = () => {
      window.clearTimeout(timer)
      if (reduced || paused) return
      timer = window.setTimeout(() => {
        if (alive && visible && !drag) gotoIdx(int + 1)
        else restartTimer()
      }, 5000)
    }
    goRef.current = (i: number) => gotoIdx(i)
    pauseRef.current = (p: boolean) => {
      paused = p
      if (p) window.clearTimeout(timer)
      else restartTimer()
    }

    // --- frame ----------------------------------------------------------------------------
    let raf = 0
    const frame = (now: number) => {
      if (!alive) return
      raf = requestAnimationFrame(frame)
      if (!visible) return
      if (tween) {
        const t = clamp((now - tween.t0) / tween.dur)
        goto = lerp(tween.from, tween.to, tween.ease(t))
        smooth = goto
        if (t >= 1) {
          tween = null
          goto = smooth = real(goto)
        }
      } else {
        const k = drag ? 0.1 : 0.05
        const d = goto - smooth
        smooth = Math.abs(d) < 1e-5 ? goto : smooth + d * k
      }
      if (!tween) setIntFrom(smooth)
      stage.style.background = bgAt(now)

      const coeff = mobile ? 1.5 : 1
      const rs = real(smooth)
      const slideN = SLIDES.map((_, i) => {
        let n = i - rs
        if (n > N / 2) n -= N
        if (n < -N / 2) n += N
        return n
      })
      objs.forEach((o) => {
        const n = slideN[o.slide]
        const show = Math.abs(n) < 1
        o.el.style.display = o.sh.style.display = show ? 'block' : 'none'
        if (!show) return
        const dy = n * H * coeff
        const ratio = o.back ? lerp(0.005, 0.01, o.idx / 2) : lerp(0.02, 0.05, o.idx / 2)
        const tx = reduced ? 0 : -mouse.x * ratio
        const ty = reduced ? 0 : -mouse.y * ratio
        o.mx += (tx - o.mx) * 0.05
        o.my += (ty - o.my) * 0.05
        const X = o.hx + o.mx
        const Y = o.hy + dy * o.sp + o.my
        o.el.style.transform = `translate3d(${X}px,${Y}px,0)`
        o.el.style.opacity = String(alpha)
        o.sh.style.transform = `translate3d(${X + 0.19 * o.w}px,${Y + 1.02 * o.h + 0.05 * H}px,0)`
        o.sh.style.opacity = String(alpha * (o.back ? 0.6 : 1))
      })
      titles.forEach((t) => {
        const n = slideN[t.slide]
        const show = Math.abs(n) < 1
        t.el.style.display = show ? 'block' : 'none'
        if (!show) return
        const y = H / 2 - 1.36 * t.fs - (mobile ? 0.04 * H : 0) + n * H * coeff
        t.el.style.left = `${mobile ? 0.5 * W : 0.56 * W}px`
        t.el.style.transform = `translate3d(-50%,${y}px,0)`
        t.el.style.opacity = String(alpha)
      })
    }

    // --- input ----------------------------------------------------------------------------
    // Mouse drags vertically (the slides travel vertically). Touch swipes horizontally so the page can still scroll.
    const proj = (e: PointerEvent) => (e.pointerType === 'mouse' ? e.clientY : e.clientX)
    const down = (e: PointerEvent) => {
      if (tween) return
      drag = true
      dragStart = proj(e)
      dragStartSmooth = smooth
      lastGoto = goto
      lastT = performance.now()
      velocity = 0
      stage.classList.add('cursor-grabbing')
      window.clearTimeout(timer)
    }
    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      mouse = { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H / 2 }
      if (!drag) return
      const span = e.pointerType === 'mouse' ? H * (mobile ? 1.5 : 1) : W
      goto = dragStartSmooth - (proj(e) - dragStart) / span
      const now = performance.now()
      velocity = 0.6 * velocity + 0.4 * ((goto - lastGoto) / Math.max(1, now - lastT))
      lastGoto = goto
      lastT = now
    }
    const up = () => {
      if (!drag) return
      drag = false
      stage.classList.remove('cursor-grabbing')
      const pan = goto - dragStartSmooth
      let n = Math.round(goto + velocity * 200)
      if (real(n) === real(Math.round(dragStartSmooth)) && Math.abs(pan) > 0.3) n = Math.round(dragStartSmooth) + (pan > 0 ? 1 : -1)
      goto = n
      restartTimer()
    }
    const key = (e: KeyboardEvent) => {
      if (!visible) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') gotoIdx(Math.round(goto) + 1)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') gotoIdx(Math.round(goto) - 1)
    }
    stage.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', key)
    const ro = new ResizeObserver(layout)
    ro.observe(root)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) restartTimer()
      else window.clearTimeout(timer)
    })
    io.observe(root)

    // --- entrance: wait for the first sheet, then drift in -------------------------------
    layout()
    bgDur = 0
    stage.style.background = SLIDES[0].bg
    const startIn = () => {
      if (!alive || alpha > 0) return
      const t0 = performance.now()
      const run = () => {
        if (!alive) return
        const t = clamp((performance.now() - t0) / (reduced ? 1 : 2000))
        alpha = clamp((performance.now() - t0) / (reduced ? 1 : 1100))
        goto = smooth = int - 0.45 * (1 - power3Out(t))
        if (t < 1 || alpha < 1) requestAnimationFrame(run)
        else goto = smooth = int
      }
      run()
      restartTimer()
    }
    const probe = new Image()
    probe.onload = probe.onerror = startIn
    probe.src = SHEETS.s1
    const fallback = window.setTimeout(startIn, 2500)
    raf = requestAnimationFrame(frame)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      window.clearTimeout(fallback)
      stage.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', key)
      ro.disconnect()
      io.disconnect()
      stage.replaceChildren()
    }
  }, [onChange, reduced])

  const w = items[cur]
  return (
    <div className="variant-root min-h-screen bg-[#FBFAF8] font-sans" style={{ color: INK }}>
      <main>
        <section ref={rootRef} className="relative h-screen min-h-[660px] overflow-hidden select-none">
          <div ref={stageRef} className="absolute inset-0 cursor-grab touch-pan-y" />

          <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-[clamp(20px,2.9vw,42px)] pt-[clamp(18px,2.5vw,36px)]">
            <h1 className="pointer-events-auto flex items-center gap-2 text-[clamp(15px,1.7vw,25px)] font-medium leading-[0.86] tracking-[-0.01em]">
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M2 20L12 2l10 18z" fill={INK} />
                <path d="M9 20L17 6l5 14z" fill={INK} fillOpacity=".45" />
              </svg>
              <span>
                {SITE.first.toLowerCase()}
                <span className="block">{SITE.name.split(' ')[1].toLowerCase()}</span>
                <span className="sr-only"> · {SITE.role}</span>
              </span>
            </h1>
            <nav aria-label="Primary" className="pointer-events-auto flex items-center gap-[clamp(14px,2.2vw,32px)] pt-1 text-[13px] font-medium">
              <Link to="/projects" className="hover:opacity-60 max-[820px]:hidden">Work</Link>
              <Link to="/tools" className="hover:opacity-60 max-[820px]:hidden">Tools</Link>
              <Link to={BLOG_URL} className="hover:opacity-60 max-[820px]:hidden">Notes</Link>
              <Link to="/about" className="hover:opacity-60 max-[820px]:hidden">About</Link>
              <a href={SITE.links.email} className="whitespace-nowrap rounded-full px-4 py-2 text-[#FAF6F0]" style={{ background: INK }}>Get in touch</a>
            </nav>
          </header>

          {/* tabs: vertical list on desktop, row under the title on phones */}
          <ul aria-label="Work" className="absolute left-[3.2vw] top-1/2 z-10 -translate-y-1/2 pl-[1.5vw] max-[820px]:hidden">
            <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-0.5" style={{ background: 'rgba(29,27,46,.22)' }} />
            {items.map((it, i) => (
              <li key={it.id} className="relative my-[18px]">
                {i === cur && (
                  <span key={epoch} aria-hidden="true" className="absolute -left-[1.5vw] bottom-0 top-0 w-0.5 origin-top" style={{ background: INK, animation: reduced ? undefined : 'foldprog 5s linear forwards', transform: reduced ? 'none' : undefined }} />
                )}
                <button type="button" onClick={() => goRef.current(i)} aria-current={i === cur} className="flex items-baseline gap-3 text-left transition-opacity" style={{ opacity: i === cur ? 1 : 0.62 }}>
                  <span className="text-[11px] opacity-70">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[clamp(15px,1.32vw,20px)] font-medium">{it.name.replace(/\s*\(.*\)/, '')}</span>
                </button>
              </li>
            ))}
          </ul>
          <style>{'@keyframes foldprog{from{transform:scaleY(0)}to{transform:scaleY(1)}}'}</style>

          <div className="absolute inset-x-0 top-[70%] z-10 hidden flex-col items-center gap-5 px-4 max-[820px]:flex">
            <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              {items.map((it, i) => (
                <li key={it.id}>
                  <button type="button" onClick={() => goRef.current(i)} className="text-[13px] font-medium" style={{ opacity: i === cur ? 1 : 0.62 }}>
                    {it.name.replace(/\s*\(.*\)/, '')}
                  </button>
                </li>
              ))}
            </ul>
            <Link to={w.href} className="inline-flex h-[52px] items-center gap-3 rounded-full px-8 text-[15px] font-medium text-[#FAF6F0]" style={{ background: INK }}>
              Discover<span aria-hidden="true">→</span>
            </Link>
          </div>
          <Link
            to={w.href}
            onMouseEnter={() => pauseRef.current(true)}
            onMouseLeave={() => pauseRef.current(false)}
            className="group absolute left-[56%] top-[71%] z-10 inline-flex h-[clamp(48px,4.6vw,66px)] -translate-x-1/2 items-center gap-3 rounded-full px-[clamp(24px,2.6vw,38px)] text-[clamp(14px,1.18vw,17px)] font-medium text-[#FAF6F0] shadow-[0_18px_40px_rgba(29,27,46,.18)] transition-transform duration-500 hover:-translate-y-[3px] max-[820px]:hidden"
            style={{ background: INK }}
          >
            Discover
            <svg width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1.5">
              <path d="M0 6h24M19 1l5 5-5 5" />
            </svg>
          </Link>
          <p className="sr-only" aria-live="polite">{w.name}: {w.summary}</p>
        </section>

        <section id="work" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="text-xs uppercase tracking-[0.3em]" style={{ color: '#6040d0' }}>Work</h2>
          <ol className="mt-8 divide-y border-y" style={{ borderColor: 'rgba(29,27,46,.14)' }}>
            {works.map((it, i) => (
              <li key={it.id} style={{ borderColor: 'rgba(29,27,46,.14)' }}>
                <Link to={it.href} className="group grid items-baseline gap-2 py-7 sm:grid-cols-[4rem_1fr_auto] sm:gap-6">
                  <span className="font-mono text-sm opacity-40">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block text-3xl font-medium tracking-[-0.02em] transition-opacity group-hover:opacity-60 sm:text-4xl">{it.name}</span>
                    <span className="mt-2 block max-w-2xl opacity-60">{it.problem}</span>
                  </span>
                  <span className="text-[11px] uppercase tracking-widest opacity-45">{it.tag}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  )
}
