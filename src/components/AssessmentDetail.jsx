import { useState } from 'react'
import { ratingLabel, boolLabel, teamRoleLabel, isInkValue, candidateName } from '../lib/format.js'
import { exportAssessmentJSON, exportAssessmentXLSX } from '../lib/export.js'
import { exportAssessmentPDF } from '../lib/pdf.js'
import ExportMenu from './ExportMenu.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import AssessmentStats from './AssessmentStats.jsx'
import { Row, Block } from './DetailPrimitives.jsx'
import { RatingIcon } from './RatingIcons.jsx'
import { DocIcon, JsonIcon, XlsIcon } from './ExportIcons.jsx'
import { scoreToColor } from '../lib/stats.js'

// A note/remarks value that might be typed text, a handwritten ink PNG, or
// empty (see TextOrInkField / isInkValue for how the two are stored).
function NoteOrInk({ value, emptyText, indent = false }) {
  if (!value) return emptyText ? <p className="detail-note">{emptyText}</p> : null
  if (isInkValue(value)) return <img className="detail-ink" src={value} alt="Handschriftliche Bemerkung" />
  return <p className={indent ? 'detail-note detail-note-indent' : 'detail-note'}>{value}</p>
}

function RatingRow({ label, value, note }) {
  return (
    <div>
      <Row label={label}>
        <span className="detail-rating-value" style={{ color: scoreToColor(value) ?? undefined }}>
          <RatingIcon value={value} className="detail-rating-icon" />
          {ratingLabel(value)}
        </span>
      </Row>
      <NoteOrInk value={note} indent />
    </div>
  )
}

export default function AssessmentDetail({ record, onBack, onEdit, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [showStats, setShowStats] = useState(false)

  return (
    <div className="app-shell">
      <div className="card">
        <button type="button" className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 16 }}>
          ← Übersicht
        </button>

        <div className="detail-header-row">
          <div>
            <h1>{candidateName(record)}</h1>
            <p className="subtitle">{record.assessment_date}</p>
          </div>
          <button
            type="button"
            className={`btn btn-secondary detail-stats-toggle${showStats ? ' is-active' : ''}`}
            aria-pressed={showStats}
            onClick={() => setShowStats((v) => !v)}
          >
            📊 Stats
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          <ExportMenu
            options={[
              { label: 'Als Dokument (PDF)', icon: <DocIcon />, onSelect: () => exportAssessmentPDF(record) },
              { label: 'Als JSON', icon: <JsonIcon />, onSelect: () => exportAssessmentJSON(record) },
              { label: 'Als XLS', icon: <XlsIcon />, onSelect: () => exportAssessmentXLSX(record) },
            ]}
          />
          <button type="button" className="btn btn-secondary btn-glow-fill" onClick={onEdit}>
            Bearbeiten
          </button>
          <button type="button" className="btn btn-ghost btn-danger-fill" onClick={() => setConfirmOpen(true)}>
            Löschen
          </button>
        </div>

        {showStats ? (
          <AssessmentStats record={record} />
        ) : (
          <>
            <Block title="Allgemein">
              <Row label="Beurteiler:in">{record.assessor_name || '–'}</Row>
              <Row label="Pünktlichkeit">{boolLabel(record.punctuality)}</Row>
              <RatingRow
                label="Auftreten / erster Eindruck"
                value={record.first_impression}
                note={record.first_impression_note}
              />
              <NoteOrInk value={record.general_notes} />
            </Block>

            <Block title="Schreibübung">
              <RatingRow label="Inhalt" value={record.writing_content} note={record.writing_content_note} />
              <RatingRow label="Rechtschreibung" value={record.writing_spelling} note={record.writing_spelling_note} />
              <RatingRow label="Deutsch" value={record.writing_german} note={record.writing_german_note} />
              <RatingRow label="Gesamteindruck" value={record.writing_overall} note={record.writing_overall_note} />
              <NoteOrInk value={record.writing_notes} />
            </Block>

            <Block title="Präsentation">
              <RatingRow
                label="Auftreten"
                value={record.presentation_demeanor}
                note={record.presentation_demeanor_note}
              />
              <RatingRow label="Vorbereitung" value={record.presentation_prep} note={record.presentation_prep_note} />
              <RatingRow
                label="Sprache / Wortwahl"
                value={record.presentation_language}
                note={record.presentation_language_note}
              />
              <RatingRow
                label="Zeitmanagement"
                value={record.presentation_time_mgmt}
                note={record.presentation_time_mgmt_note}
              />
              <RatingRow
                label="Gesamteindruck"
                value={record.presentation_overall}
                note={record.presentation_overall_note}
              />
              <NoteOrInk value={record.presentation_notes} />
            </Block>

            <Block title="Informationen aus der Präsentation">
              <Row label="Eltern">{record.parents_status || '–'}</Row>
              <Row label="Lebt bei">{record.lives_with || '–'}</Row>
              <NoteOrInk value={record.hobbies_siblings_notes} />
            </Block>

            <Block title="Gruppenaufgabe">
              <RatingRow
                label="Anzahl Beiträge"
                value={record.group_contribution_count}
                note={record.group_contribution_count_note}
              />
              <RatingRow
                label="Qualität Beiträge"
                value={record.group_contribution_quality}
                note={record.group_contribution_quality_note}
              />
              <RatingRow
                label="Durchsetzungsvermögen"
                value={record.group_assertiveness}
                note={record.group_assertiveness_note}
              />
              <RatingRow
                label="Selbstbewusstsein"
                value={record.group_confidence}
                note={record.group_confidence_note}
              />
              <RatingRow label="Zuhören" value={record.group_listening} note={record.group_listening_note} />
              <NoteOrInk value={record.group_task_notes} />
            </Block>

            <Block title="Leistungskurve">
              {record.performance_curve_ink ? (
                <img className="detail-ink" src={record.performance_curve_ink} alt="Leistungskurve" />
              ) : (
                <p className="detail-note">Keine Zeichnung vorhanden.</p>
              )}
            </Block>

            <Block title="Rolle im Team">
              <Row label="Rolle">{teamRoleLabel(record.team_role)}</Row>
              <Row label="Passt ins Team">{boolLabel(record.fits_team)}</Row>
            </Block>

            <Block title="Bemerkungen">
              <NoteOrInk value={record.remarks_ink} emptyText="Keine Bemerkung vorhanden." />
            </Block>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Bewertung löschen?"
        message="Diese Bewertung wird unwiderruflich von diesem Gerät gelöscht."
        confirmLabel="Löschen"
        cancelLabel="Abbrechen"
        destructive
        onConfirm={() => {
          setConfirmOpen(false)
          onDelete()
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
