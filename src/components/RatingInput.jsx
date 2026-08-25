import { RATING_OPTIONS } from '../lib/constants.js'

export default function RatingInput({ label, value, onChange }) {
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
            onClick={() => onChange(option.value)}
          >
            <span className="emoji">{option.emoji}</span>
            <span className="rating-text">{option.label}</span>
          </button>
        ))}
      </div>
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
