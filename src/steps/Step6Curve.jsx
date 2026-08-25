import InkCanvas from '../components/InkCanvas.jsx'

export default function Step6Curve({ values, setField }) {
  return (
    <div>
      <h2>Leistungskurve</h2>
      <p className="subtitle">Verlauf über die 15/30/45/60/75/90-Minuten-Marken einzeichnen.</p>
      <InkCanvas
        gridlines
        value={values.performance_curve_ink}
        onChange={(v) => setField('performance_curve_ink', v)}
      />
    </div>
  )
}

export function isStep6Valid(values) {
  return values.performance_curve_ink !== ''
}
