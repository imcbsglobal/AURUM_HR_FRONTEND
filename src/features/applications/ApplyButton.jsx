import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { useToast } from '../../components/ui/Toast'

export default function ApplyButton({ vacancyId, vacancyTitle, onApplied, profileReady = true, profileVerified = true, onOpenProfile }) {
  const { pushToast } = useToast()
  const [applied, setApplied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [profileGateOpen, setProfileGateOpen] = useState(false)
  const [verificationGateOpen, setVerificationGateOpen] = useState(false)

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

  const openApplication = () => {
    if (!profileReady) {
      setProfileGateOpen(true)
      return
    }
    if (!profileVerified) {
      setVerificationGateOpen(true)
      return
    }
    setConfirmOpen(true)
  }

  if (applied) {
    return <span className="app-applied"><Icon name="check" size={15} /> Application submitted</span>
  }

  return (
    <div className="app-apply">
      <button type="button" className="btn btn--brand btn--sm" onClick={openApplication} disabled={busy}>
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
      {profileGateOpen && createPortal((
        <div className="sh__confirm-backdrop" role="presentation" onMouseDown={() => setProfileGateOpen(false)}>
          <div className="sh__confirm sh__confirm--apply" role="dialog" aria-modal="true" aria-labelledby="profile-required-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sh__confirm-icon"><Icon name="user" size={20} /></div>
            <span className="sh__confirm-eyebrow">Profile required</span>
            <h3 id="profile-required-title">Finish your profile before applying</h3>
            <p>Upload your CV, save your candidate details, and confirm that they are correct before sharing your profile with a clinic.</p>
            <div className="sh__confirm-actions">
              <button type="button" className="sh__confirm-cancel" onClick={() => setProfileGateOpen(false)}>Not yet</button>
              <button type="button" className="sh__confirm-primary" onClick={() => { setProfileGateOpen(false); onOpenProfile?.() }}><Icon name="arrow" size={14} /> Open Profile setup</button>
            </div>
          </div>
        </div>
      ), document.body)}
      {verificationGateOpen && createPortal((
        <div className="sh__confirm-backdrop" role="presentation" onMouseDown={() => setVerificationGateOpen(false)}>
          <div className="sh__confirm sh__confirm--apply" role="dialog" aria-modal="true" aria-labelledby="verification-required-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sh__confirm-icon"><Icon name="shieldCheck" size={20} /></div>
            <span className="sh__confirm-eyebrow">Verification required</span>
            <h3 id="verification-required-title">Your profile is awaiting verification</h3>
            <p>AURUM HR must verify your candidate profile before you can apply for clinic jobs. Your status will change to Verified after review.</p>
            <div className="sh__confirm-actions">
              <button type="button" className="sh__confirm-primary" onClick={() => setVerificationGateOpen(false)}>Got it</button>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  )
}
