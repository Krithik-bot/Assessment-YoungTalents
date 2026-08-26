import { useCallback, useEffect, useRef, useState } from 'react'
import { getAllAssessments, deleteAssessment, importAssessments, purgeExpired, RETENTION_MS } from '../lib/db.js'
import { exportAssessmentJSON, exportAssessmentXLSX, exportAllJSON, exportAllXLSX } from '../lib/export.js'
import { exportAssessmentPDF, exportAllPDF } from '../lib/pdf.js'
import { parseImportFiles } from '../lib/import.js'
import { candidateName } from '../lib/format.js'
import { computeStats } from '../lib/stats.js'
import ExportMenu from './ExportMenu.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { SingleCardIcon, RowIcon } from './ViewIcons.jsx'
import { DocIcon, JsonIcon, XlsIcon } from './ExportIcons.jsx'
import { SortIcon, UploadIcon } from './ToolbarIcons.jsx'

const PURGE_CHECK_INTERVAL_MS = 5 * 60 * 1000

function formatDate(dateStr) {
  if (!dateStr) return '–'
  const date = new Date(dateStr)
  return Number.isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('de-CH')
}

function formatExpiry(createdAt) {
  const date = new Date(new Date(createdAt).getTime() + RETENTION_MS)
  return date.toLocaleString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function initials(record) {
  const a = record.candidate_first_name?.trim()?.[0] || ''
  const b = record.candidate_last_name?.trim()?.[0] || ''
  return (a + b).toUpperCase() || '?'
}

// One card's markup, reused for the real slides and for the cloned
// boundary slides that make the carousel feel infinite (see AssessmentList).
function LernendeCard({ record: r, onOpenDetail, onEdit, onDeleteRequest }) {
  return (
    <div className="assessment-card">
      <div
        className="assessment-info"
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail(r)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenDetail(r)}
      >
        <div className="assessment-card-heading">
          <span className="assessment-card-avatar">{initials(r)}</span>
          <span className="assessment-name">{candidateName(r)}</span>
        </div>
        <div className="assessment-card-fields">
          <div className="assessment-card-field">
            <span className="assessment-card-field-label">Datum</span>
            <span>{formatDate(r.assessment_date)}</span>
          </div>
          <div className="assessment-card-field">
            <span className="assessment-card-field-label">Ablaufdatum</span>
            <span className="expiry-value">{formatExpiry(r.created_at)}</span>
          </div>
          <div className="assessment-card-field">
            <span className="assessment-card-field-label">Beurteiler:in</span>
            <span>{r.assessor_name || '–'}</span>
          </div>
        </div>
      </div>
      <div className="assessment-actions">
        <ExportMenu
          options={[
            { label: 'Als Dokument (PDF)', icon: <DocIcon />, onSelect: () => exportAssessmentPDF(r) },
            { label: 'Als JSON', icon: <JsonIcon />, onSelect: () => exportAssessmentJSON(r) },
            { label: 'Als XLS', icon: <XlsIcon />, onSelect: () => exportAssessmentXLSX(r) },
          ]}
        />
        <button type="button" className="btn btn-ghost btn-glow-fill" onClick={() => onEdit(r)}>
          Bearbeiten
        </button>
        <button type="button" className="btn btn-ghost btn-danger-fill" onClick={() => onDeleteRequest(r.id)}>
          Löschen
        </button>
      </div>
    </div>
  )
}

// Scroll position (in px) that would center this element in the container,
// matching how scroll-snap centers a slide — used to jump instantly (no
// animation) when the infinite-loop wrap needs to correct the scroll position.
// Measured via getBoundingClientRect (viewport space) rather than offsetLeft,
// since the slides get a JS-driven transform for the coverflow effect and
// their offsetParent isn't reliably the carousel container itself.
function centerScrollLeftFor(container, el) {
  const containerRect = container.getBoundingClientRect()
  const elRect = el.getBoundingClientRect()
  const elCenter = elRect.left + elRect.width / 2
  const containerCenter = containerRect.left + containerRect.width / 2
  return container.scrollLeft + (elCenter - containerCenter)
}

export default function AssessmentList({ onStartNew, onOpenDetail, onEdit }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [importStatus, setImportStatus] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState('carousel')
  const [sortOrder, setSortOrder] = useState('none') // 'none' | 'desc' (best first) | 'asc' (worst first)
  const fileInputRef = useRef(null)
  const carouselRef = useRef(null)

  const filteredRecords = records.filter((r) => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true
    return `${r.candidate_first_name} ${r.candidate_last_name}`.toLowerCase().includes(query)
  })

  // Same suitability % shown in the Stats panel (computeStats().suitabilityPercent)
  // — records with no ratings yet have no percentage to sort by, so they're
  // always pushed to the end regardless of direction.
  const sortedRecords =
    sortOrder === 'none'
      ? filteredRecords
      : [...filteredRecords].sort((a, b) => {
          const pa = computeStats(a).suitabilityPercent
          const pb = computeStats(b).suitabilityPercent
          if (pa === null && pb === null) return 0
          if (pa === null) return 1
          if (pb === null) return -1
          return sortOrder === 'desc' ? pb - pa : pa - pb
        })

  const cycleSortOrder = () => {
    setSortOrder((s) => (s === 'none' ? 'desc' : s === 'desc' ? 'asc' : 'none'))
  }

  const refresh = useCallback(async () => {
    await purgeExpired()
    setRecords(await getAllAssessments())
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, PURGE_CHECK_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [refresh])

  useEffect(() => {
    setCurrentIndex((i) => Math.min(i, Math.max(0, filteredRecords.length - 1)))
  }, [filteredRecords.length])

  // With more than one card, a clone of the last card is prepended and a
  // clone of the first card is appended (see render below), so real record i
  // lives at DOM position i + 1 and swiping past either end lands on a clone
  // instead of stopping dead. Looping only makes sense in the default,
  // unsorted order — once sorted best/worst-first, "past the end" should
  // just stop, not wrap back to the opposite end of the ranking.
  const hasClones = sortOrder === 'none' && filteredRecords.length > 1
  const domOffset = hasClones ? 1 : 0

  const confirmDelete = async () => {
    const id = pendingDeleteId
    setPendingDeleteId(null)
    await deleteAssessment(id)
    refresh()
  }

  const handleImportFiles = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return

    setImportStatus('Importiere…')
    const { records: toImport, failedFiles } = await parseImportFiles(files)

    if (toImport.length > 0) {
      await importAssessments(toImport)
      await refresh()
    }

    const parts = []
    if (toImport.length > 0) {
      parts.push(`${toImport.length} Bewertung${toImport.length === 1 ? '' : 'en'} importiert.`)
    }
    if (failedFiles > 0) {
      parts.push(`${failedFiles} Datei${failedFiles === 1 ? '' : 'en'} konnte${failedFiles === 1 ? '' : 'n'} nicht gelesen werden.`)
    }
    setImportStatus(parts.join(' ') || 'Keine gültigen Bewertungen gefunden.')
  }

  // Finds the DOM slide nearest the carousel's center right now — used both
  // to drive the coverflow visuals per-frame and to know what to correct
  // once scrolling settles (see scheduleSettleCheck below).
  const nearestDomIndex = (container) => {
    const containerRect = container.getBoundingClientRect()
    const containerCenter = containerRect.left + containerRect.width / 2
    let nearestIndex = 0
    let nearestDist = Infinity
    Array.from(container.children).forEach((slide, i) => {
      const rect = slide.getBoundingClientRect()
      const slideCenter = rect.left + rect.width / 2
      const dist = Math.abs(slideCenter - containerCenter)
      if (dist < nearestDist) {
        nearestDist = dist
        nearestIndex = i
      }
    })
    return nearestIndex
  }

  // The active slide sits sharp/full-size/frontmost; neighbors shrink,
  // blur, fade, and drop behind it in z-order as they move away from
  // center — recomputed every scroll frame so it tracks the finger 1:1
  // during a swipe, not just snapping at the end.
  const updateCardVisuals = useCallback(() => {
    const container = carouselRef.current
    if (!container) return
    const containerRect = container.getBoundingClientRect()
    if (containerRect.width === 0) return
    const containerCenter = containerRect.left + containerRect.width / 2

    const total = container.children.length
    let nearestIndex = 0
    let nearestDist = Infinity
    Array.from(container.children).forEach((slide, i) => {
      const rect = slide.getBoundingClientRect()
      const slideCenter = rect.left + rect.width / 2
      const dist = (slideCenter - containerCenter) / containerRect.width
      const absDist = Math.min(Math.abs(dist), 1)
      slide.style.transform = `scale(${(1 - absDist * 0.16).toFixed(3)})`
      slide.style.filter = absDist > 0.02 ? `blur(${(absDist * 5).toFixed(2)}px)` : 'none'
      slide.style.opacity = (1 - absDist * 0.5).toFixed(3)
      slide.style.zIndex = String(Math.round((1 - absDist) * 100))
      if (Math.abs(dist) < nearestDist) {
        nearestDist = Math.abs(dist)
        nearestIndex = i
      }
    })

    // Map the nearest DOM slide back onto a real record index for the
    // "X / Y" counter — the two cloned boundary slides stand in for the
    // last and first real record respectively.
    let realIndex
    if (nearestIndex === 0 && total > filteredRecords.length) {
      realIndex = filteredRecords.length - 1
    } else if (nearestIndex === total - 1 && total > filteredRecords.length) {
      realIndex = 0
    } else {
      realIndex = nearestIndex - (total > filteredRecords.length ? 1 : 0)
    }
    setCurrentIndex(realIndex)
  }, [filteredRecords.length])

  // Once the swipe/scroll has settled, silently (no animation) snap off of a
  // cloned boundary slide back onto the matching real slide — this is what
  // makes swiping past the last card land back on the first, and vice versa,
  // without the user ever seeing the "seam".
  const settleTimerRef = useRef(null)
  const scheduleSettleCheck = () => {
    if (!hasClones) return
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    settleTimerRef.current = setTimeout(() => {
      const container = carouselRef.current
      if (!container) return
      const children = container.children
      const lastDomIndex = children.length - 1
      const nearest = nearestDomIndex(container)
      if (nearest === 0) {
        container.scrollLeft = centerScrollLeftFor(container, children[lastDomIndex - 1])
        updateCardVisuals()
      } else if (nearest === lastDomIndex) {
        container.scrollLeft = centerScrollLeftFor(container, children[1])
        updateCardVisuals()
      }
    }, 120)
  }

  const rafRef = useRef(null)
  const handleCarouselScroll = () => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      updateCardVisuals()
    })
    scheduleSettleCheck()
  }

  useEffect(() => {
    const container = carouselRef.current
    if (!container) return
    container.scrollLeft = centerScrollLeftFor(container, container.children[domOffset] || container.children[0])
  }, [searchQuery, sortOrder])

  // Whether clones are present at all (single card vs. several) changes the
  // DOM layout, so any previously-set scroll position is stale and the view
  // must be re-centered on the first real slide at its new DOM position.
  const prevHasClonesRef = useRef(hasClones)
  useEffect(() => {
    const container = carouselRef.current
    if (container && prevHasClonesRef.current !== hasClones) {
      container.scrollLeft = centerScrollLeftFor(container, container.children[domOffset] || container.children[0])
    }
    prevHasClonesRef.current = hasClones
    updateCardVisuals()
  }, [filteredRecords, hasClones, domOffset, updateCardVisuals])

  // Moves by one DOM slide in either direction, exactly like a swipe would —
  // going past a real boundary lands on a clone, which scheduleSettleCheck
  // then silently corrects, so button navigation loops the same way touch does.
  const scrollByDomOffset = (delta) => {
    const container = carouselRef.current
    if (!container) return
    const nearest = nearestDomIndex(container)
    const target = container.children[nearest + delta]
    target?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  return (
    <div className="app-shell">
      <div className="card card-wide">
        <img src="/sunrise-logo-horizontal.svg" alt="Sunrise" className="brand-logo" />
        <h1>Assessment</h1>
        <p className="subtitle">
          Bewertungen werden nur lokal auf diesem Gerät gespeichert und nach 30 Stunden
          automatisch gelöscht. Bitte rechtzeitig exportieren.
        </p>

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: 12 }}
          onClick={onStartNew}
        >
          + Neue Bewertung
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          multiple
          onChange={handleImportFiles}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%', marginBottom: 12 }}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon className="btn-icon" /> Bewertungen importieren (JSON)
        </button>

        {importStatus && <p className="subtitle">{importStatus}</p>}

        {!loading && records.length === 0 && (
          <p className="subtitle">Noch keine gespeicherten Bewertungen.</p>
        )}

        {records.length > 0 && (
          <>
            <span className="section-label">Alle Bewertungen exportieren</span>
            <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={() => exportAllXLSX(records)}>
                <XlsIcon className="btn-icon" /> Alle als XLS
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => exportAllJSON(records)}>
                <JsonIcon className="btn-icon" /> Alle als JSON
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => exportAllPDF(records)}>
                <DocIcon className="btn-icon" /> Alle als Dokument
              </button>
            </div>

            <div className="detail-header-row" style={{ marginBottom: 12 }}>
              <span className="section-label" style={{ marginBottom: 0 }}>
                Lernende
              </span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`sort-toggle-btn${sortOrder !== 'none' ? ' is-active' : ''}`}
                  onClick={cycleSortOrder}
                  aria-label={
                    sortOrder === 'none'
                      ? 'Nach Eignung sortieren'
                      : sortOrder === 'desc'
                        ? 'Sortiert nach Eignung: beste zuerst. Klicken zum Umkehren.'
                        : 'Sortiert nach Eignung: schwächste zuerst. Klicken zum Zurücksetzen.'
                  }
                >
                  <SortIcon className="view-toggle-icon" />
                  <span>
                    {sortOrder === 'none' ? 'Sortieren' : sortOrder === 'desc' ? 'Beste zuerst' : 'Schwächste zuerst'}
                  </span>
                </button>
                <div className="view-toggle" role="group" aria-label="Ansicht">
                  <button
                    type="button"
                    className={`view-toggle-btn${viewMode === 'carousel' ? ' is-active' : ''}`}
                    aria-pressed={viewMode === 'carousel'}
                    onClick={() => setViewMode('carousel')}
                    aria-label="Karten-Ansicht"
                  >
                    <SingleCardIcon className="view-toggle-icon" />
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn${viewMode === 'grid' ? ' is-active' : ''}`}
                    aria-pressed={viewMode === 'grid'}
                    onClick={() => setViewMode('grid')}
                    aria-label="Listen-Ansicht"
                  >
                    <RowIcon className="view-toggle-icon" />
                  </button>
                </div>
              </div>
            </div>
            <div className="search-bar">
              <span className="search-icon" aria-hidden="true">
                🔍
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Lernende suchen…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Suche zurücksetzen"
                >
                  ✕
                </button>
              )}
            </div>

            {filteredRecords.length === 0 ? (
              <p className="subtitle">Keine Lernende gefunden für „{searchQuery}“.</p>
            ) : viewMode === 'grid' ? (
              <div className="assessment-grid">
                {sortedRecords.map((r) => (
                  <div key={r.id} className="assessment-grid-item">
                    <LernendeCard
                      record={r}
                      onOpenDetail={onOpenDetail}
                      onEdit={onEdit}
                      onDeleteRequest={setPendingDeleteId}
                    />
                  </div>
                ))}
              </div>
            ) : (
            <div className="assessment-carousel-wrap">
              <div className="assessment-carousel" ref={carouselRef} onScroll={handleCarouselScroll}>
                {hasClones && (
                  <div className="assessment-card-slide" aria-hidden="true">
                    <LernendeCard
                      record={sortedRecords[sortedRecords.length - 1]}
                      onOpenDetail={onOpenDetail}
                      onEdit={onEdit}
                      onDeleteRequest={setPendingDeleteId}
                    />
                  </div>
                )}
                {sortedRecords.map((r) => (
                  <div key={r.id} className="assessment-card-slide">
                    <LernendeCard
                      record={r}
                      onOpenDetail={onOpenDetail}
                      onEdit={onEdit}
                      onDeleteRequest={setPendingDeleteId}
                    />
                  </div>
                ))}
                {hasClones && (
                  <div className="assessment-card-slide" aria-hidden="true">
                    <LernendeCard
                      record={sortedRecords[0]}
                      onOpenDetail={onOpenDetail}
                      onEdit={onEdit}
                      onDeleteRequest={setPendingDeleteId}
                    />
                  </div>
                )}
              </div>

              <div className="carousel-nav">
                <button
                  type="button"
                  className="carousel-nav-btn"
                  onClick={() => scrollByDomOffset(-1)}
                  disabled={hasClones ? false : currentIndex <= 0}
                  aria-label="Vorherige:r Lernende:r"
                >
                  ‹
                </button>
                <span className="carousel-position">
                  {currentIndex + 1} / {filteredRecords.length}
                </span>
                <button
                  type="button"
                  className="carousel-nav-btn"
                  onClick={() => scrollByDomOffset(1)}
                  disabled={hasClones ? false : currentIndex >= filteredRecords.length - 1}
                  aria-label="Nächste:r Lernende:r"
                >
                  ›
                </button>
              </div>
            </div>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Bewertung löschen?"
        message="Diese Bewertung wird unwiderruflich von diesem Gerät gelöscht."
        confirmLabel="Löschen"
        cancelLabel="Abbrechen"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
