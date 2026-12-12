import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import { useOperations } from './store'

const OPTIONS = [
  {
    key: 'clinic_verification',
    title: 'Clinic verification',
    description: 'Choose whether clinic accounts are verified automatically when the clinic logs in.',
    icon: 'building',
  },
  {
    key: 'candidate_verification',
    title: 'Candidate verification',
    description: 'Choose whether candidate accounts are verified automatically when the candidate logs in.',
    icon: 'users',
  },
]

export default function VerificationSettings() {
  const { verificationSettings, settingsLoading, settingsError, updateVerificationSettings } = useOperations()
  const [saving, setSaving] = useState('')
  const [message, setMessage] = useState('')

  async function changeMode(key, value) {
    setSaving(key)
    setMessage('')
    try {
      await updateVerificationSettings({ [key]: value })
      setMessage('Verification settings saved.')
    } catch (error) {
      setMessage(error.message || 'Could not save verification settings.')
    } finally {
      setSaving('')
    }
  }

  return (
    <section className="ops-settings">
      {settingsLoading && <p className="ops-settings__state">Loading settings…</p>}
      {settingsError && <p className="ops-settings__state ops-settings__state--error" role="alert">{settingsError}</p>}
      {message && <p className="ops-settings__state" role="status">{message}</p>}

      <div className="ops-settings__grid">
        {OPTIONS.map((option) => {
          const value = verificationSettings[option.key] || 'manual'
          return (
            <article className="ops-settings__card" key={option.key}>
              <div className="ops-settings__card-head">
                <span className="ops-settings__card-icon"><Icon name={option.icon} size={19} /></span>
                <div>
                  <h2>{option.title}</h2>
                  <p>{option.description}</p>
                </div>
              </div>
              <div className="ops-settings__switch-row">
                <div>
                  <strong>{value === 'automatic' ? 'Automatic' : 'Manual'}</strong>
                  <small>{value === 'automatic' ? 'Verify when the account is created or logs in.' : 'Keep pending for operations review.'}</small>
                </div>
                <button
                  type="button"
                  className={`ops-settings__switch${value === 'automatic' ? ' is-on' : ''}`}
                  onClick={() => changeMode(option.key, value === 'automatic' ? 'manual' : 'automatic')}
                  disabled={settingsLoading || saving === option.key}
                  aria-pressed={value === 'automatic'}
                  aria-label={`${option.title}: ${value === 'automatic' ? 'automatic' : 'manual'}`}
                >
                  <span className="ops-settings__switch-knob" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
