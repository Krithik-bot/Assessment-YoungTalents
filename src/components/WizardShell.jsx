import { useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { EMPTY_ASSESSMENT } from '../lib/constants.js'
import Step1Intro, { isStep1Valid } from '../steps/Step1Intro.jsx'
import Step2Writing, { isStep2Valid } from '../steps/Step2Writing.jsx'
import Step3Presentation, { isStep3Valid } from '../steps/Step3Presentation.jsx'
import Step4Background, { isStep4Valid } from '../steps/Step4Background.jsx'
import Step5GroupTask, { isStep5Valid } from '../steps/Step5GroupTask.jsx'
import Step6Curve, { isStep6Valid } from '../steps/Step6Curve.jsx'
import Step7RoleRemarks, { isStep7Valid } from '../steps/Step7RoleRemarks.jsx'

const STEPS = [
  { title: 'Kandidat', Component: Step1Intro, isValid: isStep1Valid },
  { title: 'Schreibübung', Component: Step2Writing, isValid: isStep2Valid },
  { title: 'Präsentation', Component: Step3Presentation, isValid: isStep3Valid },
  { title: 'Hintergrund', Component: Step4Background, isValid: isStep4Valid },
  { title: 'Gruppenaufgabe', Component: Step5GroupTask, isValid: isStep5Valid },
  { title: 'Leistungskurve', Component: Step6Curve, isValid: isStep6Valid },
  { title: 'Rolle & Bemerkungen', Component: Step7RoleRemarks, isValid: isStep7Valid },
]

export default function WizardShell() {
  const [values, setValues] = useState(EMPTY_ASSESSMENT)
  const [stepIndex, setStepIndex] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [done, setDone] = useState(false)

  const setField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const canAdvance = step.isValid(values)

  const handleNext = async () => {
    if (!canAdvance) return
    if (!isLastStep) {
      setStepIndex((i) => i + 1)
      return
    }
    setSubmitting(true)
    setSubmitError('')
    const { error } = await supabase.from('assessments').insert([values])
    setSubmitting(false)
    if (error) {
      setSubmitError('Speichern fehlgeschlagen. Bitte erneut versuchen.')
      return
    }
    setDone(true)
  }

  const handleBack = () => {
    setStepIndex((i) => Math.max(0, i - 1))
  }

  const handleRestart = () => {
    setValues(EMPTY_ASSESSMENT)
    setStepIndex(0)
    setDone(false)
    setSubmitError('')
  }

  if (done) {
    return (
      <div className="app-shell">
        <div className="card success-shell">
          <div className="success-icon">✅</div>
          <h1>Assessment gespeichert</h1>
          <p className="subtitle">
            Die Bewertung für {values.candidate_first_name} {values.candidate_last_name} wurde übermittelt.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleRestart}>
            Nächster Kandidat
          </button>
        </div>
      </div>
    )
  }

  const { Component } = step
  const progressPct = Math.round(((stepIndex + 1) / STEPS.length) * 100)

  return (
    <div className="app-shell">
      <div className="card">
        <div className="step-label">
          Schritt {stepIndex + 1} von {STEPS.length} · {step.title}
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <Component values={values} setField={setField} />

        {submitError && <p className="error-text">{submitError}</p>}

        <div className="wizard-nav">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBack}
            disabled={stepIndex === 0 || submitting}
          >
            Zurück
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext} disabled={!canAdvance || submitting}>
            {submitting ? 'Speichern…' : isLastStep ? 'Absenden' : 'Weiter'}
          </button>
        </div>
      </div>
    </div>
  )
}
