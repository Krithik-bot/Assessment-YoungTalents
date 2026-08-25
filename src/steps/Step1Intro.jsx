import RatingInput, { BoolInput } from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'
import DatePicker from '../components/DatePicker.jsx'

export default function Step1Intro({ values, setField }) {
  return (
    <div>
      <h2>Kandidat &amp; erster Eindruck</h2>
      <div className="field">
        <label htmlFor="assessor_name">Name Beurteiler:in</label>
        <input
          id="assessor_name"
          type="text"
          value={values.assessor_name}
          onChange={(e) => setField('assessor_name', e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="first_name">Vorname</label>
        <input
          id="first_name"
          type="text"
          value={values.candidate_first_name}
          onChange={(e) => setField('candidate_first_name', e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="last_name">Nachname</label>
        <input
          id="last_name"
          type="text"
          value={values.candidate_last_name}
          onChange={(e) => setField('candidate_last_name', e.target.value)}
        />
      </div>
      <div className="field">
        <span className="field-label">Datum</span>
        <DatePicker value={values.assessment_date} onChange={(v) => setField('assessment_date', v)} />
      </div>
      <BoolInput
        label="Pünktlichkeit"
        value={values.punctuality}
        onChange={(v) => setField('punctuality', v)}
      />
      <RatingInput
        label="Auftreten / erster Eindruck"
        value={values.first_impression}
        onChange={(v) => setField('first_impression', v)}
        note={values.first_impression_note}
        onNoteChange={(v) => setField('first_impression_note', v)}
      />
      <TextOrInkField
        label="Bemerkungen (allgemein)"
        value={values.general_notes}
        onChange={(v) => setField('general_notes', v)}
      />
    </div>
  )
}
