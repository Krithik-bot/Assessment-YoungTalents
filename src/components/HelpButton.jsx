import { useState } from 'react'
import { HelpIcon } from './HelpIcon.jsx'
import { sendHelpEmail } from '../lib/emailjs.js'

export default function HelpButton() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'

  const close = () => {
    setOpen(false)
    setStatus('idle')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      await sendHelpEmail({ name, email, message })
      setStatus('sent')
      setName('')
      setEmail('')
      setMessage('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <button type="button" className="help-fab" onClick={() => setOpen(true)} aria-label="Hilfe / Kontakt">
        <HelpIcon className="help-fab-icon" />
      </button>

      {open && (
        <div className="modal-backdrop" role="presentation" onClick={close}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            {status === 'sent' ? (
              <>
                <h3 id="help-dialog-title" className="modal-title">
                  Nachricht gesendet
                </h3>
                <p className="modal-message">Danke, wir melden uns so bald wie möglich.</p>
                <div className="modal-actions">
                  <button type="button" className="btn btn-primary" onClick={close}>
                    Schliessen
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3 id="help-dialog-title" className="modal-title">
                  Hilfe / Kontakt
                </h3>
                <p className="modal-message">
                  Frage, Problem oder Feedback zur App? Kurz beschreiben, wir melden uns.
                </p>

                <div className="field">
                  <label htmlFor="help-name">Name</label>
                  <input
                    id="help-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="help-email">E-Mail</label>
                  <input
                    id="help-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="help-message">Nachricht</label>
                  <textarea
                    id="help-message"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                {status === 'error' && (
                  <p className="error-text">Senden fehlgeschlagen. Bitte erneut versuchen.</p>
                )}

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={close} disabled={status === 'sending'}>
                    Abbrechen
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Senden…' : 'Senden'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
