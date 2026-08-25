import { jsPDF } from 'jspdf'
import { boolLabel, teamRoleLabel, isInkValue, candidateName } from './format.js'
import { RATING_OPTIONS } from './constants.js'
import { computeStats, scoreToRGB, scoreToPercent, suitabilityLabel } from './stats.js'

// Real client-side PDF generation (not window.print()) so exporting a
// document just downloads a file straight away, no print-dialog detour.
const PAGE_WIDTH = 210
const PAGE_HEIGHT = 297
const MARGIN = 16
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2

const COLOR_TEXT = '#1f1f1f'
const COLOR_MUTED = '#6b6b6c'
const COLOR_SECTION_BG = [243, 243, 245] // Light Black Air, as RGB for setFillColor
const COLOR_BRAND = '#da291c'
const COLOR_MUTED_RGB = [107, 107, 108]

// jsPDF's built-in fonts (Helvetica/Times/Courier) only cover WinAnsi —
// no emoji glyphs exist in them at all. Feeding them the 😞🙁🙂😄 from
// RATING_OPTIONS renders as garbled junk ("Ø=Þ..."), not missing/blank
// characters, since the raw UTF-8 bytes get reinterpreted as Latin-1. A
// small filled dot in the same red/orange/green scale used everywhere
// else in the app stands in for the emoji instead.
function ratingLabelPlain(value) {
  const option = RATING_OPTIONS.find((o) => o.value === value)
  return option ? `${value}/4 - ${option.label}` : '-'
}

// Known aspect ratios (height/width) of the two ink PNGs, from how they're
// rendered (see PerformanceCurveInput.jsx and the .ink-canvas-wrap CSS
// aspect-ratio) — lets us size the embedded image without loading it first.
const CURVE_ASPECT = 560 / 1280
const REMARKS_ASPECT = 9 / 16

// Same file the app itself uses for its own header (see AssessmentList.jsx's
// <img src="/sunrise-logo-horizontal.svg">), from viewBox="0 0 800 236.912".
const LOGO_URL = '/sunrise-logo-horizontal.svg'
const LOGO_ASPECT = 236.912 / 800

// jsPDF's core addImage() can't rasterize SVG itself, so the logo is drawn
// once onto an offscreen canvas and embedded as PNG. Explicit width/height
// are injected into the SVG markup before rasterizing — the source file only
// has a viewBox, and an <img>/Image() without a set size falls back to a
// blurry default intrinsic size in some browsers. Cached after the first
// call since exportAllPDF draws this on every page.
let cachedLogoDataUrl = null
let logoLoadFailed = false

async function getLogoDataUrl() {
  if (cachedLogoDataUrl || logoLoadFailed) return cachedLogoDataUrl
  try {
    const res = await fetch(LOGO_URL)
    const svgText = await res.text()
    // 600px for a 32mm-wide embed is already ~475 DPI — comfortably above
    // print quality. jsPDF re-encodes PNGs as raw FlateDecode rather than
    // reusing the PNG's own scanline-filtered compression, so a higher
    // multiplier here (was 4x = 3200px) blew the exported file up to ~12MB
    // for what's a small logo mark.
    const width = 600
    const height = Math.round(width * LOGO_ASPECT)
    const sizedSvg = svgText.replace('<svg ', `<svg width="${width}" height="${height}" `)
    const svgDataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(sizedSvg)))}`

    const img = new Image()
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = svgDataUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d').drawImage(img, 0, 0, width, height)
    cachedLogoDataUrl = canvas.toDataURL('image/png')
  } catch {
    logoLoadFailed = true
  }
  return cachedLogoDataUrl
}

function ensureSpace(doc, y, needed) {
  if (y + needed > PAGE_HEIGHT - MARGIN) {
    doc.addPage()
    return MARGIN
  }
  return y
}

async function drawHeader(doc, record, y) {
  const logoDataUrl = await getLogoDataUrl()
  if (logoDataUrl) {
    const logoWidth = 32
    const logoHeight = logoWidth * LOGO_ASPECT
    doc.addImage(logoDataUrl, 'PNG', MARGIN, y, logoWidth, logoHeight)
    y += logoHeight + 4
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(COLOR_BRAND)
    doc.text('SUNRISE', MARGIN, y)
    y += 6
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(COLOR_TEXT)
  doc.text('Bewertungsformular Assessment KV/IT/FKD', MARGIN, y)
  y += 5

  doc.setDrawColor(COLOR_TEXT)
  doc.setLineWidth(0.6)
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
  y += 7

  doc.setFontSize(11)
  doc.text(candidateName(record), MARGIN, y)
  doc.setFont('helvetica', 'normal')
  doc.text(record.assessment_date || '', PAGE_WIDTH - MARGIN, y, { align: 'right' })
  y += 6

  if (record.assessor_name) {
    doc.setFontSize(9)
    doc.setTextColor(COLOR_MUTED)
    doc.text(`Beurteiler:in: ${record.assessor_name}`, MARGIN, y)
    y += 6
  }

  return y + 2
}

function drawSectionTitle(doc, title, y) {
  y = ensureSpace(doc, y, 16)
  y += 3
  doc.setFillColor(...COLOR_SECTION_BG)
  doc.rect(MARGIN - 3, y - 5.5, CONTENT_WIDTH + 6, 9, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(COLOR_MUTED)
  doc.text(title.toUpperCase(), MARGIN, y)
  return y + 9
}

function drawField(doc, label, value, y) {
  y = ensureSpace(doc, y, 6)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(COLOR_MUTED)
  doc.text(label, MARGIN, y)
  doc.setTextColor(COLOR_TEXT)
  doc.text(String(value), PAGE_WIDTH - MARGIN, y, { align: 'right' })
  return y + 5.5
}

function drawNote(doc, text, y) {
  if (!text) return y
  const lines = doc.splitTextToSize(text, CONTENT_WIDTH)
  y = ensureSpace(doc, y, lines.length * 4 + 2)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.setTextColor(COLOR_MUTED)
  doc.text(lines, MARGIN, y)
  return y + lines.length * 4 + 2
}

function drawParagraph(doc, text, y) {
  if (!text) return y
  const lines = doc.splitTextToSize(text, CONTENT_WIDTH)
  y = ensureSpace(doc, y, lines.length * 4.5 + 2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(COLOR_TEXT)
  doc.text(lines, MARGIN, y)
  return y + lines.length * 4.5 + 3
}

function drawImageOrNote(doc, dataUrl, aspect, y) {
  if (!dataUrl) {
    y = ensureSpace(doc, y, 6)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(COLOR_MUTED)
    doc.text('Keine Zeichnung vorhanden.', MARGIN, y)
    return y + 6
  }
  const width = CONTENT_WIDTH * 0.75
  const height = width * aspect
  y = ensureSpace(doc, y, height + 4)
  doc.addImage(dataUrl, 'PNG', MARGIN, y, width, height)
  return y + height + 4
}

// Note/remarks fields can hold typed text or a handwritten ink PNG (see
// TextOrInkField / isInkValue) — these pick the right renderer for whichever
// it turns out to be.
function drawNoteOrInk(doc, value, y) {
  if (!value) return y
  return isInkValue(value) ? drawImageOrNote(doc, value, REMARKS_ASPECT, y) : drawNote(doc, value, y)
}

function drawParagraphOrInk(doc, value, y) {
  if (!value) return y
  return isInkValue(value) ? drawImageOrNote(doc, value, REMARKS_ASPECT, y) : drawParagraph(doc, value, y)
}

function drawRatingField(doc, label, value, note, y) {
  y = ensureSpace(doc, y, 6)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(COLOR_MUTED)
  doc.text(label, MARGIN, y)

  const text = ratingLabelPlain(value)
  const textWidth = doc.getTextWidth(text)
  const rgb = scoreToRGB(value) || COLOR_MUTED_RGB
  doc.setFillColor(...rgb)
  doc.circle(PAGE_WIDTH - MARGIN - textWidth - 3, y - 1.3, 1.4, 'F')
  doc.setTextColor(COLOR_TEXT)
  doc.text(text, PAGE_WIDTH - MARGIN, y, { align: 'right' })

  y += 5.5
  return drawNoteOrInk(doc, note, y)
}

function drawRemarks(doc, value, y) {
  if (!value) {
    y = ensureSpace(doc, y, 6)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(COLOR_MUTED)
    doc.text('Keine Bemerkung vorhanden.', MARGIN, y)
    return y + 6
  }
  return isInkValue(value) ? drawImageOrNote(doc, value, REMARKS_ASPECT, y) : drawParagraph(doc, value, y)
}

// A short filled pill track — same red/orange/green scale as everywhere
// else — standing in for the app's suitability/section-average bars.
function drawBar(doc, y, percent, rgb) {
  const height = 3
  const clamped = Math.max(0, Math.min(100, percent ?? 0))
  doc.setFillColor(...COLOR_SECTION_BG)
  doc.roundedRect(MARGIN, y, CONTENT_WIDTH, height, height / 2, height / 2, 'F')
  const fillWidth = (clamped / 100) * CONTENT_WIDTH
  if (fillWidth > 0.5) {
    doc.setFillColor(...rgb)
    doc.roundedRect(MARGIN, y, fillWidth, height, height / 2, height / 2, 'F')
  }
  return y + height
}

// Mirrors the app's "Stats" panel (AssessmentStats.jsx) — suitability %,
// per-section averages, and the rating distribution — so the exported
// document isn't just the raw per-field ratings, but the summary too.
function drawStatsSection(doc, record, y) {
  const stats = computeStats(record)
  y = drawSectionTitle(doc, 'Statistik', y)

  y = ensureSpace(doc, y, 24)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(COLOR_TEXT)
  doc.text('Eignung für die Lehrstelle', MARGIN, y)
  const suitRGB = scoreToRGB(stats.overallAvg) || COLOR_MUTED_RGB
  const suitLabel = suitabilityLabel(stats.suitabilityPercent)
  const suitText =
    stats.suitabilityPercent !== null
      ? `${Math.round(stats.suitabilityPercent)}%${suitLabel ? ' · ' + suitLabel : ''}`
      : '–'
  doc.setTextColor(...suitRGB)
  doc.text(suitText, PAGE_WIDTH - MARGIN, y, { align: 'right' })
  y += 4.5
  y = drawBar(doc, y, stats.suitabilityPercent, suitRGB)
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(COLOR_MUTED)
  const overallText =
    (stats.overallAvg !== null ? `${stats.overallAvg.toFixed(2)} Ø von 4 · ` : '') +
    `Basierend auf ${stats.ratedCount}/${stats.totalCount} erfassten Bewertungen`
  doc.text(overallText, MARGIN, y)
  y += 9

  if (stats.sectionAverages.length > 0) {
    y = ensureSpace(doc, y, 8)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(COLOR_MUTED)
    doc.text('DURCHSCHNITT PRO BEREICH', MARGIN, y)
    y += 6

    stats.sectionAverages.forEach((s) => {
      y = ensureSpace(doc, y, 12)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(COLOR_TEXT)
      doc.text(s.section, MARGIN, y)
      doc.text(s.average.toFixed(2), PAGE_WIDTH - MARGIN, y, { align: 'right' })
      y += 3.5
      y = drawBar(doc, y, scoreToPercent(s.average), scoreToRGB(s.average) || COLOR_MUTED_RGB)
      y += 6
    })
  }

  y = ensureSpace(doc, y, 8)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(COLOR_MUTED)
  doc.text('VERTEILUNG DER BEWERTUNGEN', MARGIN, y)
  y += 6

  stats.distribution.forEach((d) => {
    y = ensureSpace(doc, y, 6)
    const rgb = scoreToRGB(d.value) || COLOR_MUTED_RGB
    doc.setFillColor(...rgb)
    doc.circle(MARGIN + 1.4, y - 1.3, 1.4, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    doc.setTextColor(COLOR_TEXT)
    doc.text(d.label, MARGIN + 6, y)
    doc.text(String(d.count), PAGE_WIDTH - MARGIN, y, { align: 'right' })
    y += 5.5
  })

  return y + 2
}

async function drawAssessment(doc, record, y) {
  y = await drawHeader(doc, record, y)

  y = drawSectionTitle(doc, 'Allgemein', y)
  y = drawField(doc, 'Pünktlichkeit', boolLabel(record.punctuality), y)
  y = drawRatingField(doc, 'Auftreten / erster Eindruck', record.first_impression, record.first_impression_note, y)
  y = drawParagraphOrInk(doc, record.general_notes, y)

  y = drawSectionTitle(doc, 'Schreibübung', y)
  y = drawRatingField(doc, 'Inhalt', record.writing_content, record.writing_content_note, y)
  y = drawRatingField(doc, 'Rechtschreibung', record.writing_spelling, record.writing_spelling_note, y)
  y = drawRatingField(doc, 'Deutsch', record.writing_german, record.writing_german_note, y)
  y = drawRatingField(doc, 'Gesamteindruck', record.writing_overall, record.writing_overall_note, y)
  y = drawParagraphOrInk(doc, record.writing_notes, y)

  y = drawSectionTitle(doc, 'Präsentation', y)
  y = drawRatingField(doc, 'Auftreten', record.presentation_demeanor, record.presentation_demeanor_note, y)
  y = drawRatingField(doc, 'Vorbereitung', record.presentation_prep, record.presentation_prep_note, y)
  y = drawRatingField(doc, 'Sprache / Wortwahl', record.presentation_language, record.presentation_language_note, y)
  y = drawRatingField(doc, 'Zeitmanagement', record.presentation_time_mgmt, record.presentation_time_mgmt_note, y)
  y = drawRatingField(doc, 'Gesamteindruck', record.presentation_overall, record.presentation_overall_note, y)
  y = drawParagraphOrInk(doc, record.presentation_notes, y)

  y = drawSectionTitle(doc, 'Informationen aus der Präsentation', y)
  y = drawField(doc, 'Eltern', record.parents_status || '–', y)
  y = drawField(doc, 'Lebt bei', record.lives_with || '–', y)
  y = drawParagraphOrInk(doc, record.hobbies_siblings_notes, y)

  y = drawSectionTitle(doc, 'Gruppenaufgabe', y)
  y = drawRatingField(doc, 'Anzahl Beiträge', record.group_contribution_count, record.group_contribution_count_note, y)
  y = drawRatingField(doc, 'Qualität Beiträge', record.group_contribution_quality, record.group_contribution_quality_note, y)
  y = drawRatingField(doc, 'Durchsetzungsvermögen', record.group_assertiveness, record.group_assertiveness_note, y)
  y = drawRatingField(doc, 'Selbstbewusstsein', record.group_confidence, record.group_confidence_note, y)
  y = drawRatingField(doc, 'Zuhören', record.group_listening, record.group_listening_note, y)
  y = drawParagraphOrInk(doc, record.group_task_notes, y)

  y = drawSectionTitle(doc, 'Leistungskurve', y)
  y = drawImageOrNote(doc, record.performance_curve_ink, CURVE_ASPECT, y)

  y = drawSectionTitle(doc, 'Rolle im Team', y)
  y = drawField(doc, 'Rolle', teamRoleLabel(record.team_role), y)
  y = drawField(doc, 'Passt ins Team', boolLabel(record.fits_team), y)

  y = drawSectionTitle(doc, 'Bemerkungen', y)
  y = drawRemarks(doc, record.remarks_ink, y)

  y = drawStatsSection(doc, record, y)

  y = ensureSpace(doc, y, 6)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(7.5)
  doc.setTextColor(COLOR_MUTED)
  doc.text(`Erstellt am ${new Date(record.created_at).toLocaleString('de-CH')}`, MARGIN, y)

  return y
}

function safeFileSegment(str) {
  return (str || '').trim().replace(/[^a-z0-9äöüß]+/gi, '_') || 'unbenannt'
}

export async function exportAssessmentPDF(record) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  await drawAssessment(doc, record, MARGIN)
  const filename = `${safeFileSegment(record.candidate_last_name)}_${safeFileSegment(
    record.candidate_first_name,
  )}_${record.assessment_date}.pdf`
  doc.save(filename)
}

export async function exportAllPDF(records) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  for (let i = 0; i < records.length; i++) {
    if (i > 0) doc.addPage()
    await drawAssessment(doc, records[i], MARGIN)
  }
  doc.save(`sunrise-assessments_${new Date().toISOString().slice(0, 10)}.pdf`)
}
