import PerformanceCurveInput from '../components/PerformanceCurveInput.jsx'

export default function Step6Curve({ values, setField }) {
  return (
    <div>
      <h2>Leistungskurve</h2>
      <p className="subtitle">Pro Zeitmarke (15–90 Min.) die passende Reihe antippen.</p>
      <PerformanceCurveInput
        value={values.performance_curve_points}
        onChange={(points, ink) => {
          setField('performance_curve_points', points)
          setField('performance_curve_ink', ink)
        }}
      />
    </div>
  )
}
