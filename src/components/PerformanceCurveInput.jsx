import { useEffect, useRef, useState } from 'react'
import { PERFORMANCE_CURVE_MINUTES, PERFORMANCE_CURVE_MOOD_LABELS } from '../lib/constants.js'

const VIEW_WIDTH = 640
const VIEW_HEIGHT = 280
const RENDER_SCALE = 2
const LEFT_MARGIN = 56
const BOTTOM_MARGIN = 28
const PLOT_TOP = 6

// Literal Sunrise hex values, not var(--sr-*): this SVG is cloned and
// serialized to a standalone Blob for PNG rasterization (see
// renderToDataUrl), which has no access to the page's CSS custom
// properties, so the colors must be self-contained.
const COLOR_BORDER = '#d5d5d6' // Light Black Soft
const COLOR_TEXT = '#1f1f1f' // Light Black
// Light Black Light (#989899) fails WCAG AA at this caption size (~2.9:1);
// this mid-tone matches the same accessibility-driven exception used for
// muted text elsewhere in the app (see index.css).
const COLOR_MUTED = '#6b6b6c'
const COLOR_BRAND = '#da291c' // Sunrise Red
const COLOR_SURFACE = '#ffffff' // Ice White

const COL_COUNT = PERFORMANCE_CURVE_MINUTES.length
const ROW_COUNT = PERFORMANCE_CURVE_MOOD_LABELS.length
const PLOT_LEFT = LEFT_MARGIN
const PLOT_RIGHT = VIEW_WIDTH
const PLOT_BOTTOM = VIEW_HEIGHT - BOTTOM_MARGIN
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP
const COL_WIDTH = PLOT_WIDTH / COL_COUNT
const ROW_HEIGHT = PLOT_HEIGHT / ROW_COUNT

function colCenterX(i) {
  return PLOT_LEFT + (i + 0.5) * COL_WIDTH
}

function rowCenterY(j) {
  return PLOT_TOP + (j + 0.5) * ROW_HEIGHT
}

async function renderToDataUrl(svgEl) {
  const clone = svgEl.cloneNode(true)
  clone.setAttribute('width', String(VIEW_WIDTH * RENDER_SCALE))
  clone.setAttribute('height', String(VIEW_HEIGHT * RENDER_SCALE))
  const svgString = new XMLSerializer().serializeToString(clone)
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = reject
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = VIEW_WIDTH * RENDER_SCALE
    canvas.height = VIEW_HEIGHT * RENDER_SCALE
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Tap-to-place performance curve: one point per time column, connected by a
// line — replaces freehand drawing so evaluators just tap the mood row per
// column. Still exports a composited PNG (via an offscreen SVG->canvas
// rasterization) so the rest of the app (JSON/CSV/print/detail view) keeps
// treating it like any other ink field.
export default function PerformanceCurveInput({ value, onChange }) {
  const [points, setPoints] = useState(() => value ?? Array(COL_COUNT).fill(null))
  const svgRef = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    const hasAny = points.some((p) => p !== null)
    if (!hasAny) {
      onChangeRef.current(points, '')
      return
    }
    let cancelled = false
    renderToDataUrl(svgRef.current).then((dataUrl) => {
      if (!cancelled) onChangeRef.current(points, dataUrl)
    })
    return () => {
      cancelled = true
    }
  }, [points])

  const setPoint = (col, row) => {
    setPoints((prev) => prev.map((p, i) => (i === col ? row : p)))
  }

  const handleReset = () => {
    setPoints(Array(COL_COUNT).fill(null))
  }

  const linePoints = points
    .map((row, i) => (row === null ? null : `${colCenterX(i)},${rowCenterY(row)}`))
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <div className="curve-wrap">
        <svg
          ref={svgRef}
          className="curve-svg"
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* row bands */}
          {Array.from({ length: ROW_COUNT + 1 }, (_, i) => PLOT_TOP + i * ROW_HEIGHT).map((y, i) => (
            <line key={`row-${i}`} x1={PLOT_LEFT} y1={y} x2={PLOT_RIGHT} y2={y} stroke={COLOR_BORDER} strokeWidth="1" />
          ))}
          {/* column lines */}
          {Array.from({ length: COL_COUNT + 1 }, (_, i) => PLOT_LEFT + i * COL_WIDTH).map((x, i) => (
            <line key={`col-${i}`} x1={x} y1={PLOT_TOP} x2={x} y2={PLOT_BOTTOM} stroke={COLOR_BORDER} strokeWidth="1" />
          ))}
          {/* bold axes */}
          <polyline
            points={`${PLOT_LEFT},${PLOT_TOP} ${PLOT_LEFT},${PLOT_BOTTOM} ${PLOT_RIGHT},${PLOT_BOTTOM}`}
            fill="none"
            stroke={COLOR_TEXT}
            strokeWidth="2"
          />
          {/* mood labels */}
          {PERFORMANCE_CURVE_MOOD_LABELS.map((label, j) => (
            <text
              key={`mood-${j}`}
              x={LEFT_MARGIN / 2}
              y={rowCenterY(j)}
              fontSize="22"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {label}
            </text>
          ))}
          {/* minute labels */}
          {PERFORMANCE_CURVE_MINUTES.map((min, i) => (
            <text
              key={`min-${i}`}
              x={colCenterX(i)}
              y={VIEW_HEIGHT - 8}
              fontSize="13"
              fill={COLOR_MUTED}
              textAnchor="middle"
            >
              {min}&apos;
            </text>
          ))}
          {/* tap targets */}
          {PERFORMANCE_CURVE_MINUTES.map((_, i) =>
            PERFORMANCE_CURVE_MOOD_LABELS.map((_, j) => (
              <rect
                key={`cell-${i}-${j}`}
                className="curve-cell"
                x={PLOT_LEFT + i * COL_WIDTH}
                y={PLOT_TOP + j * ROW_HEIGHT}
                width={COL_WIDTH}
                height={ROW_HEIGHT}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-label={`${PERFORMANCE_CURVE_MINUTES[i]} Minuten: ${PERFORMANCE_CURVE_MOOD_LABELS[j]}`}
                onClick={() => setPoint(i, j)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPoint(i, j)}
                style={{ cursor: 'pointer' }}
              />
            )),
          )}
          {/* connecting line */}
          {linePoints && (
            <polyline points={linePoints} fill="none" stroke={COLOR_BRAND} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {/* dots */}
          {points.map(
            (row, i) =>
              row !== null && (
                <circle
                  key={`dot-${i}`}
                  cx={colCenterX(i)}
                  cy={rowCenterY(row)}
                  r="7"
                  fill={COLOR_BRAND}
                  stroke={COLOR_SURFACE}
                  strokeWidth="2"
                  style={{ pointerEvents: 'none' }}
                />
              ),
          )}
        </svg>
      </div>
      <div className="ink-toolbar">
        <button type="button" className="btn btn-ghost" onClick={handleReset} disabled={points.every((p) => p === null)}>
          Zurücksetzen
        </button>
      </div>
    </div>
  )
}
