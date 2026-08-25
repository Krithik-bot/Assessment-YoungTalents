const SIZE = 160
const STROKE_WIDTH = 28
const RADIUS = (SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Pure-SVG donut chart: each segment is a full circle with a dash pattern
// covering just its share of the circumference, rotated into place via
// stroke-dashoffset — no charting library needed for four slices.
export default function DonutChart({ segments }) {
  const total = segments.reduce((sum, s) => sum + s.count, 0)
  let offset = 0

  return (
    <div className="donut-chart">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          {total === 0 ? (
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth={STROKE_WIDTH}
            />
          ) : (
            segments
              .filter((s) => s.count > 0)
              .map((s) => {
                const length = (s.count / total) * CIRCUMFERENCE
                const circle = (
                  <circle
                    key={s.label}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={STROKE_WIDTH}
                    strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                    strokeDashoffset={-offset}
                  />
                )
                offset += length
                return circle
              })
          )}
        </g>
      </svg>
      <div className="donut-legend">
        {segments.map((s) => (
          <div key={s.label} className="donut-legend-item">
            <span className="donut-legend-swatch" style={{ backgroundColor: s.color }} />
            <span className="donut-legend-label">{s.label}</span>
            <span className="donut-legend-count">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
