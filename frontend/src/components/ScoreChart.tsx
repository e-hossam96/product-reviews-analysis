import { useState } from 'react'
import type { AspectResult } from '../api'
import { NEUTRAL_SCORE, chartFinding, scoreBars, scorePosition, type ScoreBar } from '../chart'
import { plural } from '../format'

const TICKS = [
  { score: 1, label: '1 negative' },
  { score: 2, label: '2' },
  { score: 3, label: '3 neutral' },
  { score: 4, label: '4' },
  { score: 5, label: '5 positive' },
]

const describeBar = (bar: ScoreBar) =>
  bar.mean === null ? `${bar.aspect} not mentioned` : `${bar.aspect} ${bar.mean.toFixed(1)}`

/** Average score per aspect as horizontal bars that diverge from the neutral score:
 *  teal (chart-2) to the right for above neutral, orange (chart-1) to the left for below.
 *  Sorted by score, labelled directly, titled with what the numbers say. */
export function ScoreChart({ aspects, source }: { aspects: AspectResult[]; source: string }) {
  const bars = scoreBars(aspects)
  const scored = bars.filter((bar) => bar.mean !== null)
  const [top, bottom] = [scored[0], scored[scored.length - 1]]
  const [active, setActive] = useState<string | null>(null)

  return (
    <figure className="chart-figure">
      <h4 className="chart-title">{chartFinding(aspects)}</h4>
      <p className="chart-sub">
        Average score per aspect, from 1 (negative) to 5 (positive). Bars start at {NEUTRAL_SCORE},
        the neutral score.
      </p>
      <div className="chart-legend" aria-hidden="true">
        <span>
          <i className="above" />
          Above neutral
        </span>
        <span>
          <i className="below" />
          Below neutral
        </span>
      </div>
      <div
        className="score-chart"
        role="img"
        aria-label={`Average score for each aspect, from 1 to 5: ${bars.map(describeBar).join(', ')}`}
        onMouseLeave={() => setActive(null)}
      >
        {bars.map((bar) => {
          const highlight = bar === top || bar === bottom
          const end = bar.tone === 'below' ? bar.start : bar.start + bar.width
          return (
            <div
              key={bar.aspect}
              className="score-row"
              data-tone={bar.tone}
              onMouseEnter={() => setActive(bar.aspect)}
            >
              <span className="score-label">{bar.aspect}</span>
              <span className="score-track">
                <span className="score-baseline" />
                {bar.mean !== null && (
                  <span
                    className="score-bar"
                    style={{ left: `${bar.start}%`, width: `${bar.width}%` }}
                  />
                )}
                <span
                  className={highlight ? 'score-value on' : 'score-value'}
                  style={
                    bar.tone === 'below'
                      ? { right: `calc(${100 - end}% + 8px)` }
                      : { left: `calc(${end}% + 8px)` }
                  }
                >
                  {bar.mean === null ? 'not mentioned' : bar.mean.toFixed(1)}
                </span>
                {active === bar.aspect && (
                  <span className="chart-tooltip" style={{ left: `${end}%` }}>
                    <strong>{bar.aspect}</strong>
                    <span>
                      {bar.mean === null
                        ? 'Not mentioned'
                        : `Average ${bar.mean.toFixed(2)} out of 5`}
                    </span>
                    <span>{plural(bar.mentions, 'mention')}</span>
                  </span>
                )}
              </span>
            </div>
          )
        })}
        <div className="score-row score-axis" aria-hidden="true">
          <span />
          <span className="score-track">
            {TICKS.map((tick) => (
              <span
                key={tick.score}
                className="score-tick"
                style={{ left: `${scorePosition(tick.score)}%` }}
              >
                {tick.label}
              </span>
            ))}
          </span>
        </div>
      </div>
      <p className="chart-source">{source}</p>
    </figure>
  )
}
