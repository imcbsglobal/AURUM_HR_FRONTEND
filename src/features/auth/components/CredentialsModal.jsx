import { useState } from 'react'
import Icon from '../../../components/ui/Icon'

export default function CredentialsModal({ credentials, onContinue }) {
  const [copied, setCopied] = useState('')

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(`${label} copied`)
    } catch {
      setCopied('Select and copy it manually')
    }
  }

  return (
    <div className="credentials-modal" role="presentation">
      <section className="credentials-modal__card" role="dialog" aria-modal="true" aria-labelledby="account-ready-title">
        <span className="credentials-modal__icon"><Icon name="shieldCheck" size={23} /></span>
        <span className="auth__kicker">Account created</span>
        <h2 id="account-ready-title">Save your sign-in details</h2>
        <p>Use Google anytime, or save these details to sign in with your email and password.</p>

        <div className="credentials-modal__details">
          <Credential label="Email address" value={credentials.email || credentials.username} onCopy={() => copy(credentials.email || credentials.username, 'Email address')} />
          <Credential label="Password" value={credentials.password} onCopy={() => copy(credentials.password, 'Password')} />
        </div>

        <p className="credentials-modal__notice">This password is shown only now. Store it securely before continuing.</p>
        {copied && <p className="credentials-modal__copied" role="status">{copied}</p>}
        <button type="button" className="btn btn--brand btn--block auth__submit" onClick={onContinue}>
          I have saved these details <Icon name="arrow" size={16} />
        </button>
      </section>
    </div>
  )
}

function Credential({ label, value, onCopy }) {
  return (
    <div className="credentials-modal__row">
      <span>{label}</span>
      <code>{value}</code>
      <button type="button" onClick={onCopy} aria-label={`Copy ${label}`}><Icon name="copy" size={13} /> Copy</button>
    </div>
  )
}
