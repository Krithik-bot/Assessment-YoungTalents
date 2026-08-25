import { isInkValue } from './format.js'

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function safeFileSegment(str) {
  return (str || '').trim().replace(/[^a-z0-9äöüß]+/gi, '_') || 'unbenannt'
}

export function exportAssessmentJSON(record) {
  const filename = `${safeFileSegment(record.candidate_last_name)}_${safeFileSegment(
    record.candidate_first_name,
  )}_${record.assessment_date}.json`
  triggerDownload(filename, JSON.stringify(record, null, 2), 'application/json')
}

export function exportAllJSON(records) {
  triggerDownload(
    `sunrise-assessments_${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(records, null, 2),
    'application/json',
  )
}

// Every note/remarks field below can hold typed text or a handwritten ink
// PNG (see TextOrInkField / isInkValue) — base64 PNGs make for unreadable
// spreadsheet cells, so formatCell swaps those for a "[Handschrift]"
// placeholder. Use the JSON export to get the actual drawings.
const CSV_FIELDS = [
  'id',
  'assessor_name',
  'candidate_first_name',
  'candidate_last_name',
  'assessment_date',
  'punctuality',
  'first_impression',
  'first_impression_note',
  'general_notes',
  'writing_content',
  'writing_content_note',
  'writing_spelling',
  'writing_spelling_note',
  'writing_german',
  'writing_german_note',
  'writing_overall',
  'writing_overall_note',
  'writing_notes',
  'presentation_demeanor',
  'presentation_demeanor_note',
  'presentation_prep',
  'presentation_prep_note',
  'presentation_language',
  'presentation_language_note',
  'presentation_time_mgmt',
  'presentation_time_mgmt_note',
  'presentation_overall',
  'presentation_overall_note',
  'presentation_notes',
  'parents_status',
  'lives_with',
  'hobbies_siblings_notes',
  'group_contribution_count',
  'group_contribution_count_note',
  'group_contribution_quality',
  'group_contribution_quality_note',
  'group_assertiveness',
  'group_assertiveness_note',
  'group_confidence',
  'group_confidence_note',
  'group_listening',
  'group_listening_note',
  'group_task_notes',
  'team_role',
  'fits_team',
  'remarks_ink',
  'created_at',
]

const BOOL_FIELDS = new Set(['punctuality', 'fits_team'])

function formatCell(record, field) {
  const value = record[field]
  if (BOOL_FIELDS.has(field)) {
    return value === null || value === undefined ? '' : value ? 'ja' : 'nein'
  }
  if (isInkValue(value)) return '[Handschrift]'
  return value ?? ''
}

function csvEscape(value) {
  const str = String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function buildCSV(records) {
  const header = [...CSV_FIELDS, 'hat_leistungskurve']
  const rows = records.map((r) => {
    const cells = CSV_FIELDS.map((field) => csvEscape(formatCell(r, field)))
    cells.push(r.performance_curve_ink ? 'ja' : 'nein')
    return cells.join(',')
  })
  return [header.join(','), ...rows].join('\r\n')
}

export function exportAssessmentCSV(record) {
  const filename = `${safeFileSegment(record.candidate_last_name)}_${safeFileSegment(
    record.candidate_first_name,
  )}_${record.assessment_date}.csv`
  triggerDownload(filename, buildCSV([record]), 'text/csv;charset=utf-8')
}

export function exportAllCSV(records) {
  triggerDownload(
    `sunrise-assessments_${new Date().toISOString().slice(0, 10)}.csv`,
    buildCSV(records),
    'text/csv;charset=utf-8',
  )
}
