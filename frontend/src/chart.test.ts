import { describe, expect, it } from 'vitest'
import type { AspectResult } from './api'
import { chartFinding, scoreBars, scorePosition, scoreScale } from './chart'

const aspect = (name: string, mean: number | null): AspectResult => ({
  aspect: name,
  mean_score: mean,
  mention_count: mean === null ? 0 : 3,
  distribution: {},
})

const FULL = { min: 1, max: 5 }

describe('scoreScale', () => {
  it('runs from neutral when every aspect is above it, so no half of the chart is empty', () => {
    expect(scoreScale([aspect('a', 4.3), aspect('b', 3.1)])).toEqual({ min: 3, max: 5 })
  })

  it('reaches only as far below neutral as the lowest score', () => {
    expect(scoreScale([aspect('a', 2.2), aspect('b', 3.6)])).toEqual({ min: 2, max: 4 })
    expect(scoreScale([aspect('a', 1), aspect('b', 5)])).toEqual(FULL)
  })

  it('keeps a usable range when every score is neutral or nothing was mentioned', () => {
    expect(scoreScale([aspect('a', 3)])).toEqual({ min: 2, max: 4 })
    expect(scoreScale([aspect('a', null)])).toEqual(FULL)
  })
})

describe('scorePosition', () => {
  it('maps the scale onto 0 to 100 percent', () => {
    expect([1, 3, 5].map((score) => scorePosition(score, FULL))).toEqual([0, 50, 100])
    expect([3, 4, 5].map((score) => scorePosition(score, { min: 3, max: 5 }))).toEqual([0, 50, 100])
  })

  it('stays inside the track for odd input', () => {
    expect(scorePosition(0, FULL)).toBe(0)
    expect(scorePosition(9, FULL)).toBe(100)
  })
})

describe('scoreBars', () => {
  it('grows bars right of neutral for good scores and left for bad ones', () => {
    const [good, bad] = scoreBars([aspect('screen', 2), aspect('battery', 4.5)], FULL)
    expect(good).toMatchObject({ aspect: 'battery', tone: 'above', start: 50, width: 37.5 })
    expect(bad).toMatchObject({ aspect: 'screen', tone: 'below', start: 25, width: 25 })
  })

  it('starts bars at the left edge when every aspect is above neutral', () => {
    const [top, low] = scoreBars([aspect('a', 3.5), aspect('b', 5)])
    expect(top).toMatchObject({ start: 0, width: 100 })
    expect(low).toMatchObject({ start: 0, width: 25 })
  })

  it('sorts by average and puts unmentioned aspects last, without a bar', () => {
    const bars = scoreBars([aspect('price', null), aspect('a', 2), aspect('b', 3), aspect('c', 4)])
    expect(bars.map((bar) => [bar.aspect, bar.tone])).toEqual([
      ['c', 'above'],
      ['b', 'neutral'],
      ['a', 'below'],
      ['price', 'none'],
    ])
    expect(bars[3].width).toBe(0)
  })
})

describe('chartFinding', () => {
  it('names the highest and the lowest aspect', () => {
    expect(chartFinding([aspect('price', 2.2), aspect('battery life', 4.3)])).toBe(
      'Battery life scores highest (4.3), price lowest (2.2)',
    )
  })

  it('handles one aspect, equal scores and no mentions', () => {
    expect(chartFinding([aspect('screen', 4)])).toBe('Screen averages 4.0 out of 5')
    expect(chartFinding([aspect('a', 3), aspect('b', 3)])).toBe(
      'Every aspect averages 3.0 out of 5',
    )
    expect(chartFinding([aspect('a', null)])).toBe('No aspect was mentioned in the reviews')
  })
})
