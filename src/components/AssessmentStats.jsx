import { computeStats, scoreToColor, scoreToPercent, suitabilityLabel } from '../lib/stats.js'
import { Block } from './DetailPrimitives.jsx'
import DonutChart from './DonutChart.jsx'

export default function AssessmentStats({ record }) {
  const stats = computeStats(record)
  const suitabilityColor = scoreToColor(stats.overallAvg)

  return (
    <div>
      <Block title="Eignung für die Lehrstelle">
        <div className="suitability">
          <div className="suitability-header">
            <span className="suitability-percent" style={{ color: suitabilityColor ?? undefined }}>
              {stats.suitabilityPercent !== null ? `${Math.round(stats.suitabilityPercent)}%` : '–'}
            </span>
            {suitabilityLabel(stats.suitabilityPercent) && (
              <span className="suitability-label" style={{ color: suitabilityColor ?? undefined }}>
                {suitabilityLabel(stats.suitabilityPercent)}
              </span>
            )}
          </div>
          <div className="stats-bar-track suitability-track">
            <div
              className="stats-bar-fill"
              style={{ width: `${stats.suitabilityPercent ?? 0}%`, backgroundColor: suitabilityColor }}
            />
          </div>
          <span className="stats-overall-label">
            {stats.overallAvg !== null && `${stats.overallAvg.toFixed(2)} Ø von 4 · `}
            Basierend auf {stats.ratedCount}/{stats.totalCount} erfassten Bewertungen
          </span>
        </div>
      </Block>

      {stats.sectionAverages.length > 0 && (
        <Block title="Durchschnitt pro Bereich">
          {stats.sectionAverages.map((s) => (
            <div key={s.section} className="stats-bar-row">
              <div className="stats-bar-label">
                <span>{s.section}</span>
                <span>{s.average.toFixed(2)}</span>
              </div>
              <div className="stats-bar-track">
                <div
                  className="stats-bar-fill"
                  style={{ width: `${scoreToPercent(s.average)}%`, backgroundColor: scoreToColor(s.average) }}
                />
              </div>
            </div>
          ))}
        </Block>
      )}

      <Block title="Verteilung der Bewertungen">
        <DonutChart segments={stats.distribution} />
      </Block>
    </div>
  )
}
