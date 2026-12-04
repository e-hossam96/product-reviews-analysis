import { describe, expect, it } from 'vitest'
import html from '../index.html?raw'
import css from './index.css?raw'
import { scoreColor } from './format'
import { contrastRatio } from './test/contrast'

const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
const HEX = '(#[0-9a-fA-F]{6})'
const pairs = [
  ...root.matchAll(
    new RegExp(`--([\\w-]+):\\s*light-dark\\(\\s*${HEX}\\s*,\\s*${HEX}\\s*\\)\\s*;`, 'g'),
  ),
]
const THEMES = {
  light: Object.fromEntries(pairs.map((match) => [match[1], match[2]])),
  dark: Object.fromEntries(pairs.map((match) => [match[1], match[3]])),
} as Record<'light' | 'dark', Record<string, string>>

// [text color, background] pairs that really occur in the app: WCAG AA needs 4.5:1
const TEXT_PAIRS: [string, string][] = [
  ['ink', 'paper'],
  ['ink', 'paper-raised'],
  ['ink', 'paper-sunken'], // table rows on hover, tags, warnings
  ['ink-muted', 'paper'],
  ['ink-muted', 'paper-raised'],
  ['ink-muted', 'paper-sunken'], // table header
  ['signal', 'paper-raised'], // links
  ['signal', 'paper'],
  ['signal', 'signal-soft'], // check mark on a selected phrase
  ['ink', 'signal-soft'], // selected phrase, error banner
  ['ink-muted', 'signal-soft'], // count on a selected phrase
  ['on-signal', 'signal'], // current step, primary buttons
  ['on-signal', 'signal-hover'],
  ['data', 'paper-raised'],
]

// [outline or border color, what it sits on]: controls and focus rings need 3:1
const UI_PAIRS: [string, string][] = [
  ['line-strong', 'paper-raised'], // input borders, step markers, secondary buttons
  ['line-strong', 'paper'], // drop zone
  ['signal', 'paper-raised'], // focus ring, selected phrase
  ['signal', 'paper'],
  ['data', 'paper-raised'], // phrase-frequency bars
]

describe.each(['light', 'dark'] as const)('%s theme', (scheme) => {
  const tokens = THEMES[scheme]

  it('defines every color the pairs below rely on', () => {
    const names = new Set([...TEXT_PAIRS, ...UI_PAIRS].flat())
    for (const name of names) {
      expect(tokens[name], `--${name}`).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it.each(TEXT_PAIRS)('%s text on %s is easy to read (4.5:1)', (foreground, background) => {
    expect(contrastRatio(tokens[foreground], tokens[background])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(UI_PAIRS)('%s stands out against %s (3:1)', (outline, background) => {
    expect(contrastRatio(tokens[outline], tokens[background])).toBeGreaterThanOrEqual(3)
  })

  it('keeps every chart bar color visible on the card (paper-raised)', () => {
    for (let mean = 1; mean <= 5.0001; mean += 0.1) {
      expect(
        contrastRatio(scoreColor(mean, scheme), tokens['paper-raised']),
        `mean ${mean.toFixed(1)}`,
      ).toBeGreaterThanOrEqual(3)
    }
    expect(contrastRatio(scoreColor(null, scheme), tokens['paper-raised'])).toBeGreaterThanOrEqual(
      3,
    )
  })
})

describe('theme switching', () => {
  it('follows the system by default, and tells the browser both schemes are supported', () => {
    expect(root).toMatch(/color-scheme:\s*light dark\s*;/)
    expect(html).toMatch(/<meta name="color-scheme" content="light dark"/)
  })

  it('lets a pinned choice override the system', () => {
    expect(css).toMatch(/:root\[data-theme='light'\]\s*\{\s*color-scheme:\s*light;/)
    expect(css).toMatch(/:root\[data-theme='dark'\]\s*\{\s*color-scheme:\s*dark;/)
    expect(html).toContain("localStorage.getItem('reviews-analysis.theme')")
  })

  it('uses the theme for the chart, not the library defaults', () => {
    expect(css).toMatch(/\.recharts-cartesian-axis-tick-value[^{]*\{\s*fill:\s*var\(--ink\)/)
  })
})
