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
      <button type="button" className="btn btn--brand btn--sm" onClick={apply} disabled={busy}>
        <Icon name="send" size={15} />
        {busy ? 'Submitting…' : 'Apply now'}
      </button>
      {error && <p className="auth__error" role="alert">{error}</p>}
    </div>
  )
}
