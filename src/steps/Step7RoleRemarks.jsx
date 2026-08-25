import { useState } from 'react'
import { BoolInput } from '../components/RatingInput.jsx'
import TextOrInkField from '../components/TextOrInkField.jsx'
import { TEAM_ROLE_OPTIONS } from '../lib/constants.js'

export default function Step7RoleRemarks({ values, setField }) {
  const [customInput, setCustomInput] = useState('')
  const selectedRoles = values.team_role || []
  const customRoles = selectedRoles.filter((role) => !TEAM_ROLE_OPTIONS.includes(role))

  const toggleRole = (role) => {
    const next = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role]
    setField('team_role', next)
  }

  const addCustomRole = () => {
    const trimmed = customInput.trim()
    if (!trimmed || selectedRoles.includes(trimmed)) return
    setField('team_role', [...selectedRoles, trimmed])
    setCustomInput('')
  }

  return (
    <div>
      <h2>Rolle im Team &amp; Bemerkungen</h2>
      <div className="field">
        <span className="field-label">Rolle im Team (Mehrfachauswahl möglich)</span>
        <div className="pill-options" role="group" aria-label="Rolle im Team">
          {TEAM_ROLE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className="pill-option"
              aria-pressed={selectedRoles.includes(option)}
              onClick={() => toggleRole(option)}
            >
              {option}
            </button>
          ))}
          {customRoles.map((role) => (
            <button
              key={role}
              type="button"
              className="pill-option"
              aria-pressed={true}
              onClick={() => toggleRole(role)}
            >
              {role} ✕
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input
            type="text"
            placeholder="Eigene Bezeichnung"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCustomRole()
              }
            }}
          />
          <button type="button" className="btn btn-secondary" onClick={addCustomRole}>
            Hinzufügen
          </button>
        </div>
      </div>

      <BoolInput
        label="Passt Er/Sie ins Team"
        value={values.fits_team}
        onChange={(v) => setField('fits_team', v)}
      />

      <TextOrInkField
        label="Bemerkungen"
        value={values.remarks_ink}
        onChange={(v) => setField('remarks_ink', v)}
      />
    </div>
  )
}
