import RatingInput from '../components/RatingInput.jsx'

export default function Step2Writing({ values, setField }) {
  return (
    <div>
      <h2>Schreibübung</h2>
      <RatingInput
        label="Inhalt"
        value={values.writing_content}
        onChange={(v) => setField('writing_content', v)}
      />
      <RatingInput
        label="Rechtschreibung"
        value={values.writing_spelling}
        onChange={(v) => setField('writing_spelling', v)}
      />
      <RatingInput
        label="Deutsch"
        value={values.writing_german}
        onChange={(v) => setField('writing_german', v)}
      />
      <RatingInput
        label="Gesamteindruck"
        value={values.writing_overall}
        onChange={(v) => setField('writing_overall', v)}
      />
    </div>
  )
}

export function isStep2Valid(values) {
  return (
    values.writing_content !== null &&
    values.writing_spelling !== null &&
    values.writing_german !== null &&
    values.writing_overall !== null
  )
}
