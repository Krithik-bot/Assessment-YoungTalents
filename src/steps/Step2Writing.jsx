import RatingInput from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'

export default function Step2Writing({ values, setField }) {
  return (
    <div>
      <h2>Schreibübung</h2>
      <RatingInput
        label="Inhalt"
        value={values.writing_content}
        onChange={(v) => setField('writing_content', v)}
        note={values.writing_content_note}
        onNoteChange={(v) => setField('writing_content_note', v)}
      />
      <RatingInput
        label="Rechtschreibung"
        value={values.writing_spelling}
        onChange={(v) => setField('writing_spelling', v)}
        note={values.writing_spelling_note}
        onNoteChange={(v) => setField('writing_spelling_note', v)}
      />
      <RatingInput
        label="Deutsch"
        value={values.writing_german}
        onChange={(v) => setField('writing_german', v)}
        note={values.writing_german_note}
        onNoteChange={(v) => setField('writing_german_note', v)}
      />
      <RatingInput
        label="Gesamteindruck"
        value={values.writing_overall}
        onChange={(v) => setField('writing_overall', v)}
        note={values.writing_overall_note}
        onNoteChange={(v) => setField('writing_overall_note', v)}
      />
      <TextOrInkField
        label="Bemerkungen (allgemein)"
        value={values.writing_notes}
        onChange={(v) => setField('writing_notes', v)}
      />
    </div>
  )
}
