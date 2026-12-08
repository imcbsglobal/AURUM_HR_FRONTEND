import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { useToast } from '../../components/ui/Toast'

export default function ApplyButton({ vacancyId, vacancyTitle, onApplied }) {
  const { pushToast } = useToast()
  const [applied, setApplied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    let active = true
    const token = readSession()?.token
    if (!token) return undefined
    applicationsApi.listMine(token)
      .then((rows) => {
        if (active) setApplied(rows.some((item) => item.vacancy_id === vacancyId))
      })
      .catch(() => {})
    return () => { active = false }
  }, [vacancyId])

  const apply = async () => {
    setConfirmOpen(false)
    const token = readSession()?.token
    if (!token || busy) return
    setBusy(true)
    setError('')
    try {
      const application = await applicationsApi.apply(token, vacancyId)
      setApplied(true)
      pushToast('Application submitted successfully.', 'success')
      if (onApplied) onApplied(application)
    } catch (requestError) {
      const message = requestError.message || 'Could not submit your application.'
      setError(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (applied) {
    return <span className="app-applied"><Icon name="check" size={15} /> Application submitted</span>
  }

  return (
    <div className="app-apply">
      <button type="button" className="btn btn--brand btn--sm" onClick={() => setConfirmOpen(true)} disabled={busy}>
        <Icon name="send" size={15} />
        {busy ? 'Submitting…' : 'Apply now'}
      </button>
      {error && <p className="auth__error" role="alert">{error}</p>}
      {confirmOpen && createPortal((
        <div className="sh__confirm-backdrop" role="presentation" onMouseDown={() => setConfirmOpen(false)}>
          <div className="sh__confirm sh__confirm--apply" role="dialog" aria-modal="true" aria-labelledby="apply-confirm-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sh__confirm-icon"><Icon name="send" size={20} /></div>
            <span className="sh__confirm-eyebrow">Ready to apply</span>
            <h3 id="apply-confirm-title">Apply for {vacancyTitle || 'this role'}?</h3>
            <p>Your current candidate profile will be shared with the clinic for this position.</p>
            <div className="sh__confirm-note"><Icon name="shieldCheck" size={15} /><span>You can review or update your profile before applying.</span></div>
            <div className="sh__confirm-actions">
              <button type="button" className="sh__confirm-cancel" onClick={() => setConfirmOpen(false)}>Not yet</button>
              <button type="button" className="sh__confirm-primary" onClick={apply}><Icon name="send" size={14} /> Confirm application</button>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  )
}
