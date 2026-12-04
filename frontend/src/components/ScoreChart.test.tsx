import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { AspectResult } from '../api'
import { ScoreChart } from './ScoreChart'

const aspect = (name: string, mean: number | null, mentions: number): AspectResult => ({
  aspect: name,
  mean_score: mean,
  mention_count: mentions,
  distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
})

const ASPECTS = [aspect('screen', 2, 3), aspect('battery life', 4.5, 4), aspect('price', null, 0)]
const renderChart = (aspects = ASPECTS) =>
  render(<ScoreChart aspects={aspects} source="Source: 7 of 7 uploaded reviews" />)

const rows = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLElement>('.score-row:not(.score-axis)'),
]

describe('ScoreChart', () => {
  it('titles the chart with its finding and names the source', () => {
    renderChart()
    expect(
      screen.getByRole('heading', {
        name: 'Battery life scores highest (4.5), screen lowest (2.0)',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Source: 7 of 7 uploaded reviews')).toBeInTheDocument()
  })

  it('sorts aspects by score and draws a bar only for the mentioned ones', () => {
    const { container } = renderChart()
    expect(rows(container).map((row) => row.querySelector('.score-label')?.textContent)).toEqual([
      'battery life',
      'screen',
      'price',
    ])
    expect(container.querySelectorAll('.score-bar')).toHaveLength(2)
  })

  it('grows good scores right of neutral and bad scores left of it', () => {
    const { container } = renderChart([aspect('great', 5, 2), aspect('awful', 1, 2)])
    const [good, bad] = rows(container)
    expect(good).toHaveAttribute('data-tone', 'above')
    expect(good.querySelector('.score-bar')).toHaveStyle({ left: '50%', width: '50%' })
    expect(bad).toHaveAttribute('data-tone', 'below')
    expect(bad.querySelector('.score-bar')).toHaveStyle({ left: '0%', width: '50%' })
  })

  it('runs the axis from neutral when every aspect is above it', () => {
    const { container } = renderChart([aspect('sound', 5, 2), aspect('battery', 4, 2)])
    expect(container.querySelector('.score-baseline')).toHaveStyle({ left: '0%' })
    expect(rows(container)[1].querySelector('.score-bar')).toHaveStyle({ left: '0%', width: '50%' })
    expect([...container.querySelectorAll('.score-tick')].map((tick) => tick.textContent)).toEqual([
      '3',
      '4',
      '5',
    ])
    expect(screen.queryByText('Below neutral')).not.toBeInTheDocument()
  })

  it('labels each bar with its average, and says when an aspect was not mentioned', () => {
    const { container } = renderChart()
    expect(rows(container).map((row) => row.querySelector('.score-value')?.textContent)).toEqual([
      '4.5',
      '2.0',
      'not mentioned',
    ])
  })

  it('describes every value for screen readers', () => {
    renderChart()
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Average score for each aspect, from 1 to 5: battery life 4.5, screen 2.0, price not mentioned',
    )
  })

  it('shows the exact average and the mentions on hover', async () => {
    const { container } = renderChart()
    await userEvent.hover(rows(container)[1])
    expect(container.querySelector('.chart-tooltip')).toHaveTextContent(
      'screenAverage 2.00 out of 53 mentions',
    )
  })
})
