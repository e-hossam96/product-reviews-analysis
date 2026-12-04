import { describe, expect, it } from 'vitest'
import type { AspectResult } from './api'
import { chartFinding, scoreBars, scorePosition } from './chart'

const aspect = (name: string, mean: number | null): AspectResult => ({
  aspect: name,
  mean_score: mean,
  mention_count: mean === null ? 0 : 3,
  distribution: {},
})

describe('scorePosition', () => {
  it('maps 1 to 5 onto 0 to 100 percent, with neutral 3 in the middle', () => {
    expect([1, 3, 5].map(scorePosition)).toEqual([0, 50, 100])
  })

  it('stays inside the track for odd input', () => {
    expect(scorePosition(0)).toBe(0)
    expect(scorePosition(9)).toBe(100)
  })
})

describe('scoreBars', () => {
  it('grows bars right of neutral for good scores and left for bad ones', () => {
    const [good, bad] = scoreBars([aspect('screen', 2), aspect('battery', 4.5)])
    expect(good).toMatchObject({ aspect: 'battery', tone: 'above', start: 50, width: 37.5 })
    expect(bad).toMatchObject({ aspect: 'screen', tone: 'below', start: 25, width: 25 })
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
