import { useEffect, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { useToast } from '../../components/ui/Toast'

export default function ApplyButton({ vacancyId, onApplied }) {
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
      {confirmOpen && (
        <div className="sh__confirm-backdrop" onMouseDown={() => setConfirmOpen(false)}>
          <div className="sh__confirm" onMouseDown={(event) => event.stopPropagation()}>
            <h3>Apply for this role?</h3>
            <p>Your profile will be shared with the clinic for this position.</p>
            <div className="sh__confirm-actions">
              <button type="button" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="button" className="sh__confirm-danger" onClick={apply}>Confirm apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
