import RatingInput, { BoolInput } from '../components/RatingInput.jsx'

export default function Step1Intro({ values, setField }) {
  return (
    <div>
      <h2>Kandidat &amp; erster Eindruck</h2>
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
        <label htmlFor="date">Datum</label>
        <input
          id="date"
          type="date"
          value={values.assessment_date}
          onChange={(e) => setField('assessment_date', e.target.value)}
        />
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
      />
    </div>
  )
}

export function isStep1Valid(values) {
  return (
    values.candidate_first_name.trim() !== '' &&
    values.candidate_last_name.trim() !== '' &&
    values.assessment_date !== '' &&
    values.punctuality !== null &&
    values.first_impression !== null
  )
}
