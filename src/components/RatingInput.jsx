import { useState } from 'react'
import { RATING_OPTIONS } from '../lib/constants.js'
import { isInkValue } from '../lib/format.js'
import { ModeToggle } from './TextOrInkField.jsx'
import InkCanvas from './InkCanvas.jsx'
import { RatingIcon } from './RatingIcons.jsx'

export default function RatingInput({ label, value, onChange, note, onNoteChange }) {
  const [showNote, setShowNote] = useState(Boolean(note))
  const [noteMode, setNoteMode] = useState(() => (isInkValue(note) ? 'write' : 'type'))

  const switchNoteMode = (next) => {
    if (next === noteMode) return
    setNoteMode(next)
    onNoteChange('')
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="rating-options" role="radiogroup" aria-label={label}>
        {RATING_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="rating-option"
            aria-pressed={value === option.value}
            onClick={() => onChange(value === option.value ? null : option.value)}
          >
            <RatingIcon value={option.value} className="rating-icon" />
            <span className="rating-text">{option.label}</span>
          </button>
        ))}
      </div>
      {onNoteChange &&
        (showNote ? (
          <div className="rating-note-wrap">
            <div className="rating-note-header">
              <span className="rating-note-label">Bemerkung</span>
              <div className="rating-note-header-actions">
                <ModeToggle mode={noteMode} onChange={switchNoteMode} compact />
                <button
                  type="button"
                  className="rating-note-close"
                  onClick={() => setShowNote(false)}
                  aria-label="Bemerkung minimieren"
                >
                  Minimieren
                </button>
              </div>
            </div>
            {noteMode === 'type' ? (
              <textarea
                className="rating-note"
                placeholder="Bemerkung (optional)"
                value={note || ''}
                onChange={(e) => onNoteChange(e.target.value)}
              />
            ) : (
              <InkCanvas value={isInkValue(note) ? note : ''} onChange={onNoteChange} />
            )}
          </div>
        ) : (
          <button type="button" className="rating-note-toggle" onClick={() => setShowNote(true)}>
            + Bemerkung
          </button>
        ))}
    </div>
  )
}

export function BoolInput({ label, value, onChange, trueLabel = 'Ja', falseLabel = 'Nein' }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="bool-options" role="radiogroup" aria-label={label}>
        <button
          type="button"
          className="bool-option"
          aria-pressed={value === true}
          onClick={() => onChange(true)}
        >
          {trueLabel}
        </button>
        <button
          type="button"
          className="bool-option"
          aria-pressed={value === false}
          onClick={() => onChange(false)}
        >
          {falseLabel}
        </button>
      </div>
    </div>
  )
}

export function PillInput({ label, value, options, onChange }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="pill-options" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className="pill-option"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
