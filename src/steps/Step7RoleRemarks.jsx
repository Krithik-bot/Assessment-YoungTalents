import { useState } from 'react'
import { BoolInput } from '../components/RatingInput.jsx'
import InkCanvas from '../components/InkCanvas.jsx'
import { TEAM_ROLE_OPTIONS } from '../lib/constants.js'

const CUSTOM = '__custom__'

export default function Step7RoleRemarks({ values, setField }) {
  const isPreset = TEAM_ROLE_OPTIONS.includes(values.team_role)
  const [mode, setMode] = useState(() => (values.team_role && !isPreset ? CUSTOM : ''))

  const showCustomInput = mode === CUSTOM || (values.team_role !== '' && !isPreset)

  return (
    <div>
      <h2>Rolle im Team &amp; Bemerkungen</h2>
      <div className="field">
        <span className="field-label">Rolle im Team</span>
        <div className="pill-options" role="radiogroup" aria-label="Rolle im Team">
          {TEAM_ROLE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className="pill-option"
              aria-pressed={values.team_role === option}
              onClick={() => {
                setMode('')
                setField('team_role', option)
              }}
            >
              {option}
            </button>
          ))}
          <button
            type="button"
            className="pill-option"
            aria-pressed={showCustomInput}
            onClick={() => {
              setMode(CUSTOM)
              setField('team_role', '')
            }}
          >
            Andere…
          </button>
        </div>
        {showCustomInput && (
          <input
            type="text"
            style={{ marginTop: 10 }}
            placeholder="Eigene Bezeichnung"
            autoFocus
            value={values.team_role}
            onChange={(e) => setField('team_role', e.target.value)}
          />
        )}
      </div>

      <BoolInput
        label="Passt Er/Sie ins Team"
        value={values.fits_team}
        onChange={(v) => setField('fits_team', v)}
      />

      <div className="field">
        <span className="field-label">Bemerkungen</span>
        <InkCanvas value={values.remarks_ink} onChange={(v) => setField('remarks_ink', v)} />
      </div>
    </div>
  )
}

export function isStep7Valid(values) {
  return values.team_role.trim() !== '' && values.fits_team !== null
}
