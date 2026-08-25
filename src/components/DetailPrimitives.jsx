// Small presentational building blocks shared between AssessmentDetail and
// AssessmentStats.
export function Row({ label, children }) {
  return (
    <div className="detail-row">
      <span className="detail-row-label">{label}</span>
      <span>{children}</span>
    </div>
  )
}

export function Block({ title, children }) {
  return (
    <div className="detail-block">
      <h3>{title}</h3>
      {children}
    </div>
  )
}
