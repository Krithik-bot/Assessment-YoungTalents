import RatingInput from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'

export default function Step5GroupTask({ values, setField }) {
  return (
    <div>
      <h2>Gruppenaufgabe</h2>
      <RatingInput
        label="Anzahl Beiträge"
        value={values.group_contribution_count}
        onChange={(v) => setField('group_contribution_count', v)}
        note={values.group_contribution_count_note}
        onNoteChange={(v) => setField('group_contribution_count_note', v)}
      />
      <RatingInput
        label="Qualität Beiträge"
        value={values.group_contribution_quality}
        onChange={(v) => setField('group_contribution_quality', v)}
        note={values.group_contribution_quality_note}
        onNoteChange={(v) => setField('group_contribution_quality_note', v)}
      />
      <RatingInput
        label="Durchsetzungsvermögen"
        value={values.group_assertiveness}
        onChange={(v) => setField('group_assertiveness', v)}
        note={values.group_assertiveness_note}
        onNoteChange={(v) => setField('group_assertiveness_note', v)}
      />
      <RatingInput
        label="Selbstbewusstsein"
        value={values.group_confidence}
        onChange={(v) => setField('group_confidence', v)}
        note={values.group_confidence_note}
        onNoteChange={(v) => setField('group_confidence_note', v)}
      />
      <RatingInput
        label="Zuhören"
        value={values.group_listening}
        onChange={(v) => setField('group_listening', v)}
        note={values.group_listening_note}
        onNoteChange={(v) => setField('group_listening_note', v)}
      />
      <TextOrInkField
        label="Bemerkungen (allgemein)"
        value={values.group_task_notes}
        onChange={(v) => setField('group_task_notes', v)}
      />
    </div>
  )
}
