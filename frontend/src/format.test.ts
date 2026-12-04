import { describe, expect, it } from 'vitest'
import { formatDuration, formatShare, plural } from './format'

describe('formatDuration', () => {
  it('says "under a minute" below one minute', () => {
    expect(formatDuration(0)).toBe('under a minute')
    expect(formatDuration(59)).toBe('under a minute')
  })

  it('rounds to whole minutes', () => {
    expect(formatDuration(60)).toBe('about 1 min')
    expect(formatDuration(250)).toBe('about 4 min')
  })
})

describe('plural', () => {
  it('adds an s unless the count is one', () => {
    expect(plural(1, 'review')).toBe('1 review')
    expect(plural(0, 'review')).toBe('0 reviews')
    expect(plural(3, 'mention')).toBe('3 mentions')
  })
})

describe('formatShare', () => {
  it('gives a whole percent of the total', () => {
    expect(formatShare(31, 100)).toBe('31%')
    expect(formatShare(1, 3)).toBe('33%')
    expect(formatShare(6, 6)).toBe('100%')
  })

  it('never shows a non-zero share as 0%', () => {
    expect(formatShare(1, 1000)).toBe('<1%')
    expect(formatShare(0, 10)).toBe('0%')
  })
})
