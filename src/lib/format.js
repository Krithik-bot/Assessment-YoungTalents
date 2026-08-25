import { RATING_OPTIONS } from './constants.js'

// Since the wizard no longer requires any field to be filled in before
// saving, candidate_first_name/last_name can both be empty — without a
// fallback, the name shows up as a blank line wherever it's the title.
export function candidateName(record) {
  const name = `${record.candidate_first_name || ''} ${record.candidate_last_name || ''}`.trim()
  return name || 'Ohne Namen'
}

export function ratingLabel(value) {
  const option = RATING_OPTIONS.find((o) => o.value === value)
  return option ? `${value}/4 – ${option.label}` : '–'
}

export function boolLabel(value) {
  if (value === null || value === undefined) return '–'
  return value ? 'Ja' : 'Nein'
}

export function teamRoleLabel(value) {
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : '–'
  return value || '–'
}

// Text/ink toggle fields store either a plain string or a base64 PNG data
// URI in the same field — this is how we tell which one we've got.
export function isInkValue(value) {
  return typeof value === 'string' && value.startsWith('data:image')
}
