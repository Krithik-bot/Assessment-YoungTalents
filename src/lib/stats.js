import { RATING_FIELDS, RATING_OPTIONS } from './constants.js'

// A clean red -> orange -> green scale for a 1-4 score, built only from
// existing brand tokens (Sunrise Red, Ruby Glow Orange, Green Spark) rather
// than inventing new colors. Interpolated in HSL, not RGB — blending red and
// green directly in RGB crosses through a dull olive/brown around the
// midpoint; going around the actual hue path (red -> orange -> yellow-green
// -> green) instead keeps every point on the scale looking vivid.
const SCORE_HSL_STOPS = [
  { at: 1, h: 4, s: 77, l: 48 }, // Sunrise Red
  { at: 2.5, h: 36, s: 100, l: 48 }, // Ruby Glow Orange
  { at: 4, h: 152, s: 63, l: 41 }, // Green Spark
]

function interpolateHSL(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null
  const clamped = Math.min(4, Math.max(1, value))
  let lower = SCORE_HSL_STOPS[0]
  let upper = SCORE_HSL_STOPS[SCORE_HSL_STOPS.length - 1]
  for (let i = 0; i < SCORE_HSL_STOPS.length - 1; i++) {
    if (clamped >= SCORE_HSL_STOPS[i].at && clamped <= SCORE_HSL_STOPS[i + 1].at) {
      lower = SCORE_HSL_STOPS[i]
      upper = SCORE_HSL_STOPS[i + 1]
      break
    }
  }
  const range = upper.at - lower.at
  const t = range === 0 ? 0 : (clamped - lower.at) / range
  return {
    h: lower.h + (upper.h - lower.h) * t,
    s: lower.s + (upper.s - lower.s) * t,
    l: lower.l + (upper.l - lower.l) * t,
  }
}

export function scoreToColor(value) {
  const hsl = interpolateHSL(value)
  if (!hsl) return null
  return `hsl(${hsl.h.toFixed(1)} ${hsl.s.toFixed(0)}% ${hsl.l.toFixed(0)}%)`
}

function hslToRgb(h, s, l) {
  const sNorm = s / 100
  const lNorm = l / 100
  const k = (n) => (n + h / 30) % 12
  const a = sNorm * Math.min(lNorm, 1 - lNorm)
  const f = (n) => lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]
}

// Same scale as scoreToColor, but as [r, g, b] 0-255 — for contexts that
// can't consume a CSS color string (jsPDF's setFillColor wants numbers).
export function scoreToRGB(value) {
  const hsl = interpolateHSL(value)
  if (!hsl) return null
  return hslToRgb(hsl.h, hsl.s, hsl.l)
}

// Maps the 1-4 rating scale onto 0-100%: a straight "schlecht" (1) reads as
// 0% suited, a straight "sehr gut" (4) as 100%, not 25%/100% — 0% should
// mean "worst possible", not "a quarter of the way there".
export function scoreToPercent(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null
  return ((value - 1) / 3) * 100
}

export function suitabilityLabel(percent) {
  if (percent === null) return null
  if (percent >= 75) return 'Gut geeignet'
  if (percent >= 50) return 'Bedingt geeignet'
  return 'Nicht geeignet'
}

export function computeStats(record) {
  const entries = RATING_FIELDS.map((f) => ({ ...f, value: record[f.key] })).filter(
    (f) => typeof f.value === 'number',
  )

  const overallAvg = entries.length ? entries.reduce((sum, e) => sum + e.value, 0) / entries.length : null
  const suitabilityPercent = scoreToPercent(overallAvg)

  const bySection = new Map()
  entries.forEach((e) => {
    if (!bySection.has(e.section)) bySection.set(e.section, [])
    bySection.get(e.section).push(e.value)
  })
  const sectionAverages = [...bySection.entries()].map(([section, values]) => ({
    section,
    average: values.reduce((a, b) => a + b, 0) / values.length,
  }))

  const distribution = RATING_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    count: entries.filter((e) => e.value === option.value).length,
    color: scoreToColor(option.value),
  }))

  return {
    overallAvg,
    suitabilityPercent,
    sectionAverages,
    distribution,
    ratedCount: entries.length,
    totalCount: RATING_FIELDS.length,
  }
}
