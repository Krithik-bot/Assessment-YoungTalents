// The one shared Supabase Auth account evaluators log into. Create this user
// in the Supabase dashboard (Authentication -> Users) with whatever password
// you want the team to use — the login screen only ever asks for the password.
export const SHARED_LOGIN_EMAIL = 'evaluator@sunrise-assessment.local'

// 4-point smiley scale used throughout the paper form.
export const RATING_OPTIONS = [
  { value: 1, emoji: '😞', label: 'schlecht' },
  { value: 2, emoji: '🙁', label: 'eher schlecht' },
  { value: 3, emoji: '🙂', label: 'eher gut' },
  { value: 4, emoji: '😄', label: 'sehr gut' },
]

export const PARENTS_STATUS_OPTIONS = ['zusammen', 'geschieden', 'getrennt']

export const LIVES_WITH_OPTIONS = ['Mutter', 'Vater']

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

export const EMPTY_ASSESSMENT = {
  candidate_first_name: '',
  candidate_last_name: '',
  assessment_date: new Date().toISOString().slice(0, 10),
  punctuality: null,
  first_impression: null,
  writing_content: null,
  writing_spelling: null,
  writing_german: null,
  writing_overall: null,
  presentation_demeanor: null,
  presentation_prep: null,
  presentation_language: null,
  presentation_time_mgmt: null,
  presentation_overall: null,
  parents_status: '',
  lives_with: '',
  hobbies_siblings_notes: '',
  group_contribution_count: null,
  group_contribution_quality: null,
  group_assertiveness: null,
  group_confidence: null,
  group_listening: null,
  group_task_notes: '',
  performance_curve_ink: '',
  team_role: '',
  fits_team: null,
  remarks_ink: '',
}
