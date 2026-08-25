import RatingInput from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'

export default function Step3Presentation({ values, setField }) {
  return (
    <div>
      <h2>Präsentation</h2>
      <RatingInput
        label="Auftreten"
        value={values.presentation_demeanor}
        onChange={(v) => setField('presentation_demeanor', v)}
        note={values.presentation_demeanor_note}
        onNoteChange={(v) => setField('presentation_demeanor_note', v)}
      />
      <RatingInput
        label="Vorbereitung"
        value={values.presentation_prep}
        onChange={(v) => setField('presentation_prep', v)}
        note={values.presentation_prep_note}
        onNoteChange={(v) => setField('presentation_prep_note', v)}
      />
      <RatingInput
        label="Sprache / Wortwahl"
        value={values.presentation_language}
        onChange={(v) => setField('presentation_language', v)}
        note={values.presentation_language_note}
        onNoteChange={(v) => setField('presentation_language_note', v)}
      />
      <RatingInput
        label="Zeitmanagement"
        value={values.presentation_time_mgmt}
        onChange={(v) => setField('presentation_time_mgmt', v)}
        note={values.presentation_time_mgmt_note}
        onNoteChange={(v) => setField('presentation_time_mgmt_note', v)}
      />
      <RatingInput
        label="Gesamteindruck"
        value={values.presentation_overall}
        onChange={(v) => setField('presentation_overall', v)}
        note={values.presentation_overall_note}
        onNoteChange={(v) => setField('presentation_overall_note', v)}
      />
      <TextOrInkField
        label="Bemerkungen (allgemein)"
        value={values.presentation_notes}
        onChange={(v) => setField('presentation_notes', v)}
      />
    </div>
  )
}
