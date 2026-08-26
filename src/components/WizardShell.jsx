import { useRef, useState } from 'react'
import { saveAssessment, updateAssessment } from '../lib/db.js'
import { exportAssessmentJSON, exportAssessmentXLSX } from '../lib/export.js'
import { exportAssessmentPDF } from '../lib/pdf.js'
import { candidateName } from '../lib/format.js'
import { EMPTY_ASSESSMENT } from '../lib/constants.js'
import ExportMenu from './ExportMenu.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { DocIcon, JsonIcon, XlsIcon } from './ExportIcons.jsx'
import Step1Intro from '../steps/Step1Intro.jsx'
import Step2Writing from '../steps/Step2Writing.jsx'
import Step3Presentation from '../steps/Step3Presentation.jsx'
import Step4Background from '../steps/Step4Background.jsx'
import Step5GroupTask from '../steps/Step5GroupTask.jsx'
import Step6Curve from '../steps/Step6Curve.jsx'
import Step7RoleRemarks from '../steps/Step7RoleRemarks.jsx'

const STEPS = [
  { title: 'Kandidat', Component: Step1Intro },
  { title: 'Schreibübung', Component: Step2Writing },
  { title: 'Präsentation', Component: Step3Presentation },
  { title: 'Hintergrund', Component: Step4Background },
  { title: 'Gruppenaufgabe', Component: Step5GroupTask },
  { title: 'Leistungskurve', Component: Step6Curve },
  { title: 'Rolle & Bemerkungen', Component: Step7RoleRemarks },
]

function extractFormValues(record) {
  const values = { ...EMPTY_ASSESSMENT }
  Object.keys(values).forEach((key) => {
    if (key in record) values[key] = record[key]
  })
  return values
}

export default function WizardShell({ onDone, editRecord = null }) {
  const isEditing = Boolean(editRecord)
  const initialValues = useRef(editRecord ? extractFormValues(editRecord) : EMPTY_ASSESSMENT).current
  const [values, setValues] = useState(initialValues)
  const [stepIndex, setStepIndex] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [savedRecord, setSavedRecord] = useState(null)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const setField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1

  // Saves whatever has been filled in so far — steps can be left incomplete,
  // navigating past them is never blocked, and this is reachable from any
  // step, not just the last one.
  const persistAndFinish = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      const record = isEditing ? await updateAssessment(editRecord.id, values) : await saveAssessment(values)
      setSavedRecord(record)
    } catch {
      setSubmitError('Speichern fehlgeschlagen. Bitte erneut versuchen.')
    }
    setSubmitting(false)
  }

  const handleNext = () => {
    if (!isLastStep) {
      setStepIndex((i) => i + 1)
      return
    }
    persistAndFinish()
  }

  const handleBack = () => {
    setStepIndex((i) => Math.max(0, i - 1))
  }

  const handleCancel = () => {
    const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues)
    if (isDirty) {
      setShowCancelConfirm(true)
      return
    }
    onDone()
  }

  if (savedRecord) {
    return (
      <div className="app-shell">
        <div className="card success-shell">
          <div className="success-icon">✅</div>
          <h1>{isEditing ? 'Assessment aktualisiert' : 'Assessment gespeichert'}</h1>
          <p className="subtitle">
            Die Bewertung für {candidateName(savedRecord)}{' '}
            wurde lokal auf diesem Gerät {isEditing ? 'aktualisiert' : 'gespeichert'} und wird 30 Std. nach der
            Erstellung automatisch gelöscht.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <ExportMenu
              options={[
                { label: 'Als Dokument (PDF)', icon: <DocIcon />, onSelect: () => exportAssessmentPDF(savedRecord) },
                { label: 'Als JSON', icon: <JsonIcon />, onSelect: () => exportAssessmentJSON(savedRecord) },
                { label: 'Als XLS', icon: <XlsIcon />, onSelect: () => exportAssessmentXLSX(savedRecord) },
              ]}
            />
            <button type="button" className="btn btn-primary" onClick={onDone}>
              Fertig
            </button>
          </div>
        </div>
      </div>
    )
  }

  const { Component } = step

  return (
    <div className="app-shell">
      <div className="card">
        <div className="detail-header-row" style={{ marginBottom: 16 }}>
          <button type="button" className="btn btn-ghost" onClick={handleCancel}>
            ← Übersicht
          </button>
          <button type="button" className="btn btn-secondary" onClick={persistAndFinish} disabled={submitting}>
            💾 Speichern
          </button>
        </div>

        <div className="step-label">
          Schritt {stepIndex + 1} von {STEPS.length} · {step.title}
        </div>
        <div className="step-nav" role="tablist" aria-label="Schritte">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === stepIndex}
              aria-label={`Schritt ${i + 1}: ${s.title}`}
              className={`step-nav-item${i === stepIndex ? ' is-active' : ''}${i < stepIndex ? ' is-done' : ''}`}
              onClick={() => setStepIndex(i)}
            >
              <span className="step-nav-circle">{i + 1}</span>
            </button>
          ))}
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
          <button type="button" className="btn btn-primary" onClick={handleNext} disabled={submitting}>
            {submitting ? 'Speichern…' : isLastStep ? 'Absenden' : 'Weiter'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={showCancelConfirm}
        title="Eingaben verwerfen?"
        message="Die bisherigen Eingaben für diesen Kandidaten gehen verloren, wenn Sie jetzt zur Übersicht zurückkehren."
        confirmLabel="Verwerfen"
        cancelLabel="Weiter bearbeiten"
        destructive
        onConfirm={onDone}
        onCancel={() => setShowCancelConfirm(false)}
      />
    </div>
  )
}
