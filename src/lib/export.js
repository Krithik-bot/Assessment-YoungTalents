import writeExcelFile from 'write-excel-file/browser'
import { isInkValue, boolLabel, teamRoleLabel } from './format.js'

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

// Sunrise Red, light tint of it, for the header row — echoes the same
// "light gray band" section-title treatment used in the PDF export
// (COLOR_SECTION_BG in pdf.js) so the two exports feel like one family.
const HEADER_STYLE = { fontWeight: 'bold', backgroundColor: '#f3f3f5' }
function headerCell(text) {
  return { value: text, ...HEADER_STYLE }
}

// Alternating row tint — the biggest single reason a plain CSV looks
// "horrible" in Excel is that a 48-column, dozens-of-rows grid with no
// visual rhythm is unreadable; zebra striping alone fixes most of that.
const ZEBRA_FILL = '#f7f7f8'

const RATING_KEYS = new Set([
  'first_impression',
  'writing_content',
  'writing_spelling',
  'writing_german',
  'writing_overall',
  'presentation_demeanor',
  'presentation_prep',
  'presentation_language',
  'presentation_time_mgmt',
  'presentation_overall',
  'group_contribution_count',
  'group_contribution_quality',
  'group_assertiveness',
  'group_confidence',
  'group_listening',
])

const BOOL_KEYS = new Set(['punctuality', 'fits_team'])

// Every note/remarks field can hold typed text or a handwritten ink PNG (see
// TextOrInkField / isInkValue) — base64 PNGs make for unreadable spreadsheet
// cells, so these get a "[Handschrift]" placeholder instead. Use the JSON
// export to get the actual drawings.
const NOTE_KEYS = new Set([
  'first_impression_note',
  'general_notes',
  'writing_content_note',
  'writing_spelling_note',
  'writing_german_note',
  'writing_overall_note',
  'writing_notes',
  'presentation_demeanor_note',
  'presentation_prep_note',
  'presentation_language_note',
  'presentation_time_mgmt_note',
  'presentation_overall_note',
  'presentation_notes',
  'hobbies_siblings_notes',
  'group_contribution_count_note',
  'group_contribution_quality_note',
  'group_assertiveness_note',
  'group_confidence_note',
  'group_listening_note',
  'group_task_notes',
])

// [field key, German column header, width in characters]
const FIELD_META = [
  ['assessor_name', 'Beurteiler:in', 16],
  ['candidate_first_name', 'Vorname', 14],
  ['candidate_last_name', 'Nachname', 14],
  ['assessment_date', 'Datum', 12],
  ['punctuality', 'Pünktlichkeit', 12],
  ['first_impression', 'Erster Eindruck', 8],
  ['first_impression_note', 'Erster Eindruck – Bemerkung', 30],
  ['general_notes', 'Allgemeine Bemerkungen', 30],
  ['writing_content', 'Schreibübung: Inhalt', 8],
  ['writing_content_note', 'Schreibübung: Inhalt – Bemerkung', 30],
  ['writing_spelling', 'Schreibübung: Rechtschreibung', 8],
  ['writing_spelling_note', 'Schreibübung: Rechtschreibung – Bemerkung', 30],
  ['writing_german', 'Schreibübung: Deutsch', 8],
  ['writing_german_note', 'Schreibübung: Deutsch – Bemerkung', 30],
  ['writing_overall', 'Schreibübung: Gesamteindruck', 8],
  ['writing_overall_note', 'Schreibübung: Gesamteindruck – Bemerkung', 30],
  ['writing_notes', 'Schreibübung: Bemerkungen', 30],
  ['presentation_demeanor', 'Präsentation: Auftreten', 8],
  ['presentation_demeanor_note', 'Präsentation: Auftreten – Bemerkung', 30],
  ['presentation_prep', 'Präsentation: Vorbereitung', 8],
  ['presentation_prep_note', 'Präsentation: Vorbereitung – Bemerkung', 30],
  ['presentation_language', 'Präsentation: Sprache / Wortwahl', 8],
  ['presentation_language_note', 'Präsentation: Sprache / Wortwahl – Bemerkung', 30],
  ['presentation_time_mgmt', 'Präsentation: Zeitmanagement', 8],
  ['presentation_time_mgmt_note', 'Präsentation: Zeitmanagement – Bemerkung', 30],
  ['presentation_overall', 'Präsentation: Gesamteindruck', 8],
  ['presentation_overall_note', 'Präsentation: Gesamteindruck – Bemerkung', 30],
  ['presentation_notes', 'Präsentation: Bemerkungen', 30],
  ['parents_status', 'Eltern', 16],
  ['lives_with', 'Lebt bei', 16],
  ['hobbies_siblings_notes', 'Hobbys / Geschwister / Diverses', 30],
  ['group_contribution_count', 'Gruppenaufgabe: Anzahl Beiträge', 8],
  ['group_contribution_count_note', 'Gruppenaufgabe: Anzahl Beiträge – Bemerkung', 30],
  ['group_contribution_quality', 'Gruppenaufgabe: Qualität Beiträge', 8],
  ['group_contribution_quality_note', 'Gruppenaufgabe: Qualität Beiträge – Bemerkung', 30],
  ['group_assertiveness', 'Gruppenaufgabe: Durchsetzungsvermögen', 8],
  ['group_assertiveness_note', 'Gruppenaufgabe: Durchsetzungsvermögen – Bemerkung', 30],
  ['group_confidence', 'Gruppenaufgabe: Selbstbewusstsein', 8],
  ['group_confidence_note', 'Gruppenaufgabe: Selbstbewusstsein – Bemerkung', 30],
  ['group_listening', 'Gruppenaufgabe: Zuhören', 8],
  ['group_listening_note', 'Gruppenaufgabe: Zuhören – Bemerkung', 30],
  ['group_task_notes', 'Gruppenaufgabe: Bemerkungen', 30],
  ['team_role', 'Rolle im Team', 22],
  ['fits_team', 'Passt ins Team', 12],
  ['remarks_ink', 'Bemerkungen', 30],
  ['created_at', 'Erstellt am', 16],
]

function cellFor(key, record) {
  if (key === 'assessment_date') {
    const d = new Date(record.assessment_date)
    if (Number.isNaN(d.getTime())) return { value: '', type: String }
    return { value: d, type: Date, format: 'dd.mm.yyyy' }
  }
  if (key === 'created_at') {
    const d = new Date(record.created_at)
    if (Number.isNaN(d.getTime())) return { value: '', type: String }
    return { value: d, type: Date, format: 'dd.mm.yyyy hh:mm' }
  }
  if (BOOL_KEYS.has(key)) {
    return { value: boolLabel(record[key]), type: String }
  }
  if (RATING_KEYS.has(key)) {
    return typeof record[key] === 'number' ? { value: record[key], type: Number } : { value: '', type: String }
  }
  if (key === 'team_role') {
    const label = teamRoleLabel(record.team_role)
    return { value: label === '–' ? '' : label, type: String }
  }
  if (key === 'remarks_ink') {
    const value = record.remarks_ink
    return { value: isInkValue(value) ? '[Handschrift]' : value || '', type: String, wrap: true }
  }
  if (NOTE_KEYS.has(key)) {
    const value = record[key]
    return { value: isInkValue(value) ? '[Handschrift]' : value || '', type: String, wrap: true }
  }
  return { value: record[key] || '', type: String }
}

function buildColumns() {
  const columns = FIELD_META.map(([key, label, width]) => ({
    header: headerCell(label),
    width,
    cell: (record, i) => ({ ...cellFor(key, record), backgroundColor: i % 2 === 1 ? ZEBRA_FILL : undefined }),
  }))
  columns.push({
    header: headerCell('Hat Leistungskurve'),
    width: 14,
    cell: (record, i) => ({
      value: boolLabel(Boolean(record.performance_curve_ink)),
      type: String,
      backgroundColor: i % 2 === 1 ? ZEBRA_FILL : undefined,
    }),
  })
  return columns
}

async function writeAssessmentsXlsx(records, filename) {
  await writeExcelFile(records, {
    columns: buildColumns(),
    sheet: 'Bewertungen',
    stickyRowsCount: 1,
    fontFamily: 'Calibri',
    fontSize: 11,
  }).toFile(filename)
}

export async function exportAssessmentXLSX(record) {
  const filename = `${safeFileSegment(record.candidate_last_name)}_${safeFileSegment(
    record.candidate_first_name,
  )}_${record.assessment_date}.xlsx`
  await writeAssessmentsXlsx([record], filename)
}

export async function exportAllXLSX(records) {
  await writeAssessmentsXlsx(records, `sunrise-assessments_${new Date().toISOString().slice(0, 10)}.xlsx`)
}
