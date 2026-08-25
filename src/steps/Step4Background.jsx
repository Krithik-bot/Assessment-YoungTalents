import { PillInput } from '../components/RatingInput.jsx'
import { PARENTS_STATUS_OPTIONS, LIVES_WITH_OPTIONS } from '../lib/constants.js'

export default function Step4Background({ values, setField }) {
  return (
    <div>
      <h2>Informationen aus der Präsentation</h2>
      <PillInput
        label="Eltern"
        value={values.parents_status}
        options={PARENTS_STATUS_OPTIONS}
        onChange={(v) => setField('parents_status', v)}
      />
      <PillInput
        label="Lebt bei"
        value={values.lives_with}
        options={LIVES_WITH_OPTIONS}
        onChange={(v) => setField('lives_with', v)}
      />
      <div className="field">
        <label htmlFor="hobbies">Hobby / Geschwister / Diverses</label>
        <textarea
          id="hobbies"
          value={values.hobbies_siblings_notes}
          onChange={(e) => setField('hobbies_siblings_notes', e.target.value)}
        />
      </div>
    </div>
  )
}

export function isStep4Valid(values) {
  return values.parents_status !== '' && values.lives_with !== ''
}
