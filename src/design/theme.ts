import type { CSSProperties } from 'react'
import type { VariantMeta } from '../variants/pick'

type N = VariantMeta['n']

const SANS = 'Inter, "Inter Fallback", system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'
const SERIF = '"Instrument Serif", Georgia, serif'

interface Tokens {
  bg: string
  fg: string
  muted: string
  line: string
  card: string
  accent: string
  /** Text colour on a solid accent button; chosen for readable contrast in each design. */
  onAccent: string
  radius: string
  body: string
  head: string
  weight: string
  transform: string
  tracking: string
  /** Heading size scale for page titles. */
  h1: string
}

/** One token set per design. Inner pages read these as CSS variables, so every page matches the design it was reached from. */
export const THEMES: Record<N, Tokens> = {
  1: { bg: '#000000', fg: 'rgba(255,255,255,0.9)', muted: 'rgba(255,255,255,0.55)', line: 'rgba(255,255,255,0.15)', card: 'rgba(255,255,255,0.03)', accent: '#9B8CFF', onAccent: '#000000', radius: '0px', body: MONO, head: SANS, weight: '300', transform: 'uppercase', tracking: '-0.02em', h1: 'clamp(2.4rem,6vw,4.6rem)' },
  2: { bg: '#04070f', fg: '#F2EDE4', muted: 'rgba(242,237,228,0.62)', line: 'rgba(255,255,255,0.14)', card: 'rgba(47,94,158,0.16)', accent: '#8DB4E8', onAccent: '#04070f', radius: '20px', body: SANS, head: SERIF, weight: '400', transform: 'none', tracking: '-0.01em', h1: 'clamp(2.8rem,7vw,5.2rem)' },
  3: { bg: '#EDEBE6', fg: '#1B1B1B', muted: 'rgba(0,0,0,0.55)', line: 'rgba(0,0,0,0.12)', card: '#FFFFFF', accent: '#F26B21', onAccent: '#1B1B1B', radius: '24px', body: SANS, head: SANS, weight: '500', transform: 'none', tracking: '-0.03em', h1: 'clamp(2.4rem,5.5vw,4.2rem)' },
  4: { bg: '#0b0806', fg: '#FFFFFF', muted: 'rgba(255,255,255,0.6)', line: 'rgba(255,255,255,0.2)', card: 'rgba(255,255,255,0.04)', accent: '#FF7A1A', onAccent: '#0b0806', radius: '0px', body: SANS, head: SANS, weight: '900', transform: 'uppercase', tracking: '-0.045em', h1: 'clamp(2.6rem,9vw,7rem)' },
  5: { bg: '#050403', fg: '#F4EEE6', muted: 'rgba(244,238,230,0.6)', line: 'rgba(255,255,255,0.14)', card: 'linear-gradient(160deg,#1a1612,#0a0807)', accent: '#FFB347', onAccent: '#050403', radius: '8px', body: SANS, head: SERIF, weight: '400', transform: 'none', tracking: '-0.01em', h1: 'clamp(2.8rem,7vw,5.4rem)' },
  6: { bg: '#f7f7f5', fg: '#111111', muted: 'rgba(17,17,17,0.55)', line: 'rgba(0,0,0,0.12)', card: '#FFFFFF', accent: '#5a3fd6', onAccent: '#FFFFFF', radius: '16px', body: SANS, head: SANS, weight: '500', transform: 'none', tracking: '-0.035em', h1: 'clamp(2.4rem,5.5vw,4.4rem)' },
  7: { bg: '#FBFAF8', fg: '#1D1B2E', muted: 'rgba(29,27,46,0.6)', line: 'rgba(29,27,46,0.14)', card: '#FFFFFF', accent: '#6040d0', onAccent: '#FFFFFF', radius: '22px', body: SANS, head: SANS, weight: '500', transform: 'none', tracking: '-0.02em', h1: 'clamp(2.4rem,5.5vw,4.2rem)' },
}

export function themeVars(n: N): CSSProperties {
  const t = THEMES[n]
  return {
    '--bg': t.bg,
    '--fg': t.fg,
    '--muted': t.muted,
    '--line': t.line,
    '--card': t.card,
    '--accent': t.accent,
    '--on-accent': t.onAccent,
    '--radius': t.radius,
    '--body-font': t.body,
    '--head-font': t.head,
    '--head-weight': t.weight,
    '--head-transform': t.transform,
    '--head-tracking': t.tracking,
    '--h1': t.h1,
  } as CSSProperties
}

export const isLight = (n: N) => n === 3 || n === 6 || n === 7
