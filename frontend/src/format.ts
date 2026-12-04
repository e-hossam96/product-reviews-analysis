export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return 'under a minute'
  }
  return `about ${Math.round(seconds / 60)} min`
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

export function formatScore(mean: number | null, digits = 2): string {
  return mean === null ? '–' : mean.toFixed(digits)
}

/** Share of `total` as a whole percent; "<1%" for a share that is not zero but rounds to it. */
export function formatShare(count: number, total: number): string {
  const percent = total > 0 ? Math.min(100, (count / total) * 100) : 0
  return percent > 0 && percent < 0.5 ? '<1%' : `${Math.round(percent)}%`
}
