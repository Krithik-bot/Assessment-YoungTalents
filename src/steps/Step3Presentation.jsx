import RatingInput from '../components/RatingInput.jsx'

export default function Step3Presentation({ values, setField }) {
  return (
    <div>
      <h2>Präsentation</h2>
      <RatingInput
        label="Auftreten"
        value={values.presentation_demeanor}
        onChange={(v) => setField('presentation_demeanor', v)}
      />
      <RatingInput
        label="Vorbereitung"
        value={values.presentation_prep}
        onChange={(v) => setField('presentation_prep', v)}
      />
      <RatingInput
        label="Sprache / Wortwahl"
        value={values.presentation_language}
        onChange={(v) => setField('presentation_language', v)}
      />
      <RatingInput
        label="Zeitmanagement"
        value={values.presentation_time_mgmt}
        onChange={(v) => setField('presentation_time_mgmt', v)}
      />
      <RatingInput
        label="Gesamteindruck"
        value={values.presentation_overall}
        onChange={(v) => setField('presentation_overall', v)}
      />
    </div>
  )
}

export function isStep3Valid(values) {
  return (
    values.presentation_demeanor !== null &&
    values.presentation_prep !== null &&
    values.presentation_language !== null &&
    values.presentation_time_mgmt !== null &&
    values.presentation_overall !== null
  )
}
