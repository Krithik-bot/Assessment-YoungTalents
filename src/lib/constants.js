// 4-point scale used throughout the paper form. Icons (sad/neutral/smile/
// star) live in RatingIcons.jsx, keyed by value — kept out of this plain
// data file on purpose.
export const RATING_OPTIONS = [
  { value: 1, label: 'schlecht' },
  { value: 2, label: 'eher schlecht' },
  { value: 3, label: 'eher gut' },
  { value: 4, label: 'sehr gut' },
]

export const PARENTS_STATUS_OPTIONS = ['zusammen', 'geschieden', 'getrennt']

export const LIVES_WITH_OPTIONS = ['Mutter', 'Vater', 'Beide']

export const TEAM_ROLE_OPTIONS = [
  'Alpha Tier',
  'Teamplayer',
  'Mitläufer',
  'Pausen Clown',
  'Passiv',
  'Macher',
  'Diktator',
  'Schauspieler',
]

export const PERFORMANCE_CURVE_MINUTES = [15, 30, 45, 60, 75, 90]

// Y-axis of the performance curve, top to bottom, matching the paper form.
export const PERFORMANCE_CURVE_MOOD_LABELS = ['😊', '😐', '🙁', '💣']

// Every 4-point rating field, grouped by the section it belongs to — used
// to compute the Stats summary in AssessmentDetail.
export const RATING_FIELDS = [
  { key: 'first_impression', label: 'Auftreten / erster Eindruck', section: 'Allgemein' },
  { key: 'writing_content', label: 'Inhalt', section: 'Schreibübung' },
  { key: 'writing_spelling', label: 'Rechtschreibung', section: 'Schreibübung' },
  { key: 'writing_german', label: 'Deutsch', section: 'Schreibübung' },
  { key: 'writing_overall', label: 'Gesamteindruck', section: 'Schreibübung' },
  { key: 'presentation_demeanor', label: 'Auftreten', section: 'Präsentation' },
  { key: 'presentation_prep', label: 'Vorbereitung', section: 'Präsentation' },
  { key: 'presentation_language', label: 'Sprache / Wortwahl', section: 'Präsentation' },
  { key: 'presentation_time_mgmt', label: 'Zeitmanagement', section: 'Präsentation' },
  { key: 'presentation_overall', label: 'Gesamteindruck', section: 'Präsentation' },
  { key: 'group_contribution_count', label: 'Anzahl Beiträge', section: 'Gruppenaufgabe' },
  { key: 'group_contribution_quality', label: 'Qualität Beiträge', section: 'Gruppenaufgabe' },
  { key: 'group_assertiveness', label: 'Durchsetzungsvermögen', section: 'Gruppenaufgabe' },
  { key: 'group_confidence', label: 'Selbstbewusstsein', section: 'Gruppenaufgabe' },
  { key: 'group_listening', label: 'Zuhören', section: 'Gruppenaufgabe' },
]

export const EMPTY_ASSESSMENT = {
  assessor_name: '',
  candidate_first_name: '',
  candidate_last_name: '',
  assessment_date: new Date().toISOString().slice(0, 10),
  punctuality: null,
  first_impression: null,
  first_impression_note: '',
  general_notes: '',
  writing_content: null,
  writing_content_note: '',
  writing_spelling: null,
  writing_spelling_note: '',
  writing_german: null,
  writing_german_note: '',
  writing_overall: null,
  writing_overall_note: '',
  writing_notes: '',
  presentation_demeanor: null,
  presentation_demeanor_note: '',
  presentation_prep: null,
  presentation_prep_note: '',
  presentation_language: null,
  presentation_language_note: '',
  presentation_time_mgmt: null,
  presentation_time_mgmt_note: '',
  presentation_overall: null,
  presentation_overall_note: '',
  presentation_notes: '',
  parents_status: '',
  lives_with: '',
  hobbies_siblings_notes: '',
  group_contribution_count: null,
  group_contribution_count_note: '',
  group_contribution_quality: null,
  group_contribution_quality_note: '',
  group_assertiveness: null,
  group_assertiveness_note: '',
  group_confidence: null,
  group_confidence_note: '',
  group_listening: null,
  group_listening_note: '',
  group_task_notes: '',
  performance_curve_points: null,
  performance_curve_ink: '',
  team_role: null, // array of selected roles (presets and/or custom text); null = none yet
  fits_team: null,
  remarks_ink: '',
}
