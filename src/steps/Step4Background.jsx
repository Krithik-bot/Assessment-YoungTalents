import { PillInput } from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'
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
      <TextOrInkField
        label="Hobby / Geschwister / Diverses"
        value={values.hobbies_siblings_notes}
        onChange={(v) => setField('hobbies_siblings_notes', v)}
      />
    </div>
  )
}
