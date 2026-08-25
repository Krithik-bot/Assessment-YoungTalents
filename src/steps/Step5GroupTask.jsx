import RatingInput from '../components/RatingInput.jsx'

export default function Step5GroupTask({ values, setField }) {
  return (
    <div>
      <h2>Gruppenaufgabe</h2>
      <RatingInput
        label="Anzahl Beiträge"
        value={values.group_contribution_count}
        onChange={(v) => setField('group_contribution_count', v)}
      />
      <RatingInput
        label="Qualität Beiträge"
        value={values.group_contribution_quality}
        onChange={(v) => setField('group_contribution_quality', v)}
      />
      <RatingInput
        label="Durchsetzungsvermögen"
        value={values.group_assertiveness}
        onChange={(v) => setField('group_assertiveness', v)}
      />
      <RatingInput
        label="Selbstbewusstsein"
        value={values.group_confidence}
        onChange={(v) => setField('group_confidence', v)}
      />
      <RatingInput
        label="Zuhören"
        value={values.group_listening}
        onChange={(v) => setField('group_listening', v)}
      />
      <div className="field">
        <label htmlFor="group_notes">Bemerkungen</label>
        <textarea
          id="group_notes"
          value={values.group_task_notes}
          onChange={(e) => setField('group_task_notes', e.target.value)}
        />
      </div>
    </div>
  )
}

export function isStep5Valid(values) {
  return (
    values.group_contribution_count !== null &&
    values.group_contribution_quality !== null &&
    values.group_assertiveness !== null &&
    values.group_confidence !== null &&
    values.group_listening !== null
  )
}
