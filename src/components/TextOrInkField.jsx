import { useState } from 'react'
import { isInkValue } from '../lib/format.js'
import InkCanvas from './InkCanvas.jsx'

export function ModeToggle({ mode, onChange, compact = false }) {
  return (
    <div className={`mode-toggle${compact ? ' mode-toggle-compact' : ''}`} role="group" aria-label="Eingabeart">
      <button
        type="button"
        className="mode-toggle-btn"
        aria-pressed={mode === 'type'}
        onClick={() => onChange('type')}
        title="Mit Tastatur eintippen"
      >
        {compact ? '⌨️' : '⌨️ Tastatur'}
      </button>
      <button
        type="button"
        className="mode-toggle-btn"
        aria-pressed={mode === 'write'}
        onClick={() => onChange('write')}
        title="Mit Stift schreiben"
      >
        {compact ? '✍️' : '✍️ Stift'}
      </button>
    </div>
  )
}

// A text field the evaluator can fill either by typing or by handwriting
// with Apple Pencil/touch. Both modes write into the same `value` — see
// isInkValue() for how the two are told apart on read.
export default function TextOrInkField({ label, value, onChange, multiline = true, placeholder }) {
  const [mode, setMode] = useState(() => (isInkValue(value) ? 'write' : 'type'))

  const switchMode = (next) => {
    if (next === mode) return
    setMode(next)
    onChange('')
  }

  const Field = multiline ? 'textarea' : 'input'

  return (
    <div className="field">
      <div className="text-or-ink-header">
        {label && <span className="text-or-ink-label">{label}</span>}
        <ModeToggle mode={mode} onChange={switchMode} />
      </div>
      {mode === 'type' ? (
        <Field
          {...(multiline ? {} : { type: 'text' })}
          value={value || ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <InkCanvas value={isInkValue(value) ? value : ''} onChange={onChange} />
      )}
    </div>
  )
}
