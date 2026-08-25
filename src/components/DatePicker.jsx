import { useEffect, useRef, useState } from 'react'

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const MONTH_NAMES = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
]

function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseISODate(str) {
  if (!str) return null
  const [y, m, d] = str.split('-').map(Number)
  if (!y || !m || !d) return null
  const date = new Date(y, m - 1, d)
  return Number.isNaN(date.getTime()) ? null : date
}

function isSameDay(a, b) {
  return Boolean(
    a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(),
  )
}

function formatDisplayDate(str) {
  const date = parseISODate(str)
  if (!date) return 'Datum wählen'
  return `${date.getDate()}. ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
}

// Custom-built date picker — a native <input type="date"> can't be
// restyled at all (its popup is OS/browser chrome, not CSS-reachable,
// especially on iOS Safari), so a Sunrise-themed calendar means owning the
// whole widget.
export default function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const selected = parseISODate(value)
  const [viewDate, setViewDate] = useState(() => selected || new Date())
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [open])

  const openPicker = () => {
    setViewDate(selected || new Date())
    setOpen(true)
  }

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = (firstOfMonth.getDay() + 6) % 7 // Monday-first grid
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const today = new Date()

  const selectDay = (day) => {
    onChange(toISODate(new Date(year, month, day)))
    setOpen(false)
  }

  const goToToday = () => {
    onChange(toISODate(today))
    setOpen(false)
  }

  return (
    <div className="date-picker" ref={rootRef}>
      <button
        type="button"
        className="date-picker-trigger"
        onClick={openPicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{formatDisplayDate(value)}</span>
        <span aria-hidden="true">📅</span>
      </button>
      {open && (
        <div className="date-picker-popover" role="dialog" aria-label="Datum wählen">
          <div className="date-picker-nav">
            <button
              type="button"
              className="date-picker-nav-btn"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              aria-label="Vorheriger Monat"
            >
              ‹
            </button>
            <span className="date-picker-month-label">
              {MONTH_NAMES[month]} {year}
            </span>
            <button
              type="button"
              className="date-picker-nav-btn"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              aria-label="Nächster Monat"
            >
              ›
            </button>
          </div>
          <div className="date-picker-weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="date-picker-grid">
            {cells.map((day, i) => {
              if (day === null) return <span key={`empty-${i}`} />
              const cellDate = new Date(year, month, day)
              const classes = ['date-picker-day']
              if (isSameDay(cellDate, selected)) classes.push('is-selected')
              if (isSameDay(cellDate, today)) classes.push('is-today')
              return (
                <button key={day} type="button" className={classes.join(' ')} onClick={() => selectDay(day)}>
                  {day}
                </button>
              )
            })}
          </div>
          <button type="button" className="date-picker-today-btn" onClick={goToToday}>
            Heute
          </button>
        </div>
      )}
    </div>
  )
}
