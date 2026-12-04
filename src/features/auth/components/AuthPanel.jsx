import { useEffect, useState } from 'react'
import Field from './Field'
import GoogleAuth from './GoogleAuth'
import CredentialsModal from './CredentialsModal'
import Icon from '../../../components/ui/Icon'
import { authApi, profileApi } from '../../../api'
import { saveSession } from '../../../lib/session'
import { FORMS, ROLES } from '../config'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function googleDetails(credential) {
  try {
    const payload = JSON.parse(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return {
      email: payload.email || '',
      name: [payload.given_name, payload.family_name].filter(Boolean).join(' ') || payload.name || '',
    }
  } catch {
    return {}
  }
}

export default function AuthPanel({ role, mode, onRoleChange, onModeChange, onComplete, showHeading = true }) {
  const form = FORMS[role][mode]
  const googleFirst = mode === 'register' && (role === 'clinic' || role === 'candidate')

  const [values, setValues] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [errorReason, setErrorReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(true)
  const [credentials, setCredentials] = useState(null)
  const [pendingAuth, setPendingAuth] = useState(null)
  const [googleCredential, setGoogleCredential] = useState('')
  const [accountMissing, setAccountMissing] = useState(false)
  const [registrationFiles, setRegistrationFiles] = useState([])
  const [step, setStep] = useState(googleFirst ? 'google' : 'details')

  useEffect(() => {
    setStep(googleFirst ? 'google' : 'details')
  }, [googleFirst])

  useEffect(() => {
    setValues({})
    setFieldErrors({})
    setError('')
    setErrorReason('')
    setShowPass(false)
    setRemember(true)
    setCredentials(null)
    setPendingAuth(null)
    setGoogleCredential('')
    setAccountMissing(false)
    setRegistrationFiles([])
  }, [role, mode])

  const update = (field) => (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: '' }))
    setError('')
    setErrorReason('')
  }

  const switchRole = (next) => {
    if (next === role) return
    onRoleChange?.(next)
  }

  const validate = () => {
    const errors = {}

    for (const field of form.fields.flat()) {
      const value = (values[field.name] || '').trim()

      if (!value) {
        errors[field.name] = `${field.label} is required.`
        continue
      }
      if (field.type === 'email' && !EMAIL_PATTERN.test(value)) {
        errors[field.name] = 'Enter a valid email address.'
        continue
      }
      if (field.type === 'tel' && value.replace(/\D/g, '').length < 10) {
        errors[field.name] = 'Enter a valid mobile number.'
        continue
      }
      if (field.type === 'password' && value.length < 8) {
        errors[field.name] = 'Password needs at least 8 characters.'
      }
    }

    if (mode === 'register' && values.password && values.password !== values.password_confirmation) {
      errors.password_confirmation = 'Passwords do not match.'
    }

    return errors
  }

  const finish = (data) => {
    saveSession(data, { remember })
    onComplete?.(data)
  }

  const completeAuthentication = (data) => {
    if (data.credentials) {
      setCredentials(data.credentials)
      setPendingAuth(data)
      return
    }
    finish(data)
  }

  const uploadRegistrationDocuments = async (data) => {
    if (role === 'clinic' && mode === 'register' && registrationFiles.length && data?.token) {
      await profileApi.uploadClinicDocuments(data.token, registrationFiles)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const errors = validate()
    if (Object.keys(errors).length) {
      setFieldErrors(errors)
      setError(errors[Object.keys(errors)[0]])
      return
    }

    setFieldErrors({})
    setError('')
    setErrorReason('')
    setBusy(true)

    try {
      let data
      if (mode === 'signin') {
        data = await authApi.signIn(values.username || values.email, values.password, role)
      } else if (googleCredential) {
        data = await authApi.googleSignUp({ credential: googleCredential, role, ...values })
      } else {
        data = await authApi.signUp({ role, ...values })
      }
      await uploadRegistrationDocuments(data)
      completeAuthentication(data)
    } catch (err) {
      if (err.field) setFieldErrors({ [err.field]: err.message })
      setError(err.message)
      setErrorReason(err.reason || '')
      setBusy(false)
    }
  }

  const handleGoogle = async (credential) => {
    setError('')
    setErrorReason('')
    setAccountMissing(false)

    if (googleFirst) {
      const details = googleDetails(credential)
      setGoogleCredential(credential)
      setValues((prev) => ({
        ...prev,
        email: prev.email || details.email,
        name: prev.name || details.name,
      }))
      setStep('details')
      return
    }

    if (mode === 'register') {
      setBusy(true)
      try {
        const details = googleDetails(credential)
        const data = await authApi.googleSignUp({ credential, role, ...details })
        await uploadRegistrationDocuments(data)
        completeAuthentication(data)
      } catch (err) {
        if (err.field) setFieldErrors({ [err.field]: err.message })
        setError(err.message)
        setErrorReason(err.reason || '')
        setBusy(false)
      }
      return
    }

    setBusy(true)
    try {
      completeAuthentication(await authApi.googleSignIn(credential, role, 'signin'))
    } catch (err) {
      if (err.code === 'account_not_found') {
        setAccountMissing(true)
      } else {
        setError(err.message)
        setErrorReason(err.reason || '')
      }
      setBusy(false)
    }
  }

  const rememberLabel = (
    <label className="check auth__remember">
      <input
        type="checkbox"
        checked={remember}
        onChange={(event) => setRemember(event.target.checked)}
      />
      Keep me signed in on this device
    </label>
  )

  const errorNotice = error && (
    <p className="auth__error" role="alert">
      <Icon name="shield" size={15} />
      <span>
        {error}
        {errorReason && <small className="auth__error-reason">{errorReason}</small>}
      </span>
    </p>
  )

  return (
    <>
      {showHeading && (
        <>
          <span className="auth__kicker">AURUM HR network</span>
          <h2>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth__sub">{form.sub}</p>
        </>
      )}

      <div className="tabs" role="tablist" aria-label="Account type">
        {Object.entries(ROLES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={role === key}
            className={`tabs__btn${role === key ? ' is-active' : ''}`}
            onClick={() => switchRole(key)}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
          </button>
        ))}
      </div>

      {!googleFirst && <GoogleAuth onCredential={handleGoogle} busy={busy} showDivider />}

      {googleFirst && step === 'google' ? (
        <div className="auth__google-only">
          <p>Continue with Google to start setting up your {role} account.</p>
          <GoogleAuth onCredential={handleGoogle} busy={busy} showDivider={false} />
          <p className="auth__switch auth__step-back">
            <button type="button" onClick={() => setStep('details')}>
              Register with email instead
            </button>
          </p>
          {errorNotice}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {googleFirst && (
            <p className="auth__switch auth__step-back">
              <button type="button" onClick={() => setStep('google')}>
                ← Continue with Google
              </button>
            </p>
          )}
          {form.fields.map((group, index) => (
            <div key={index} className={group.length > 1 ? 'field-row' : undefined}>
              {group.map((field) => (
                <Field
                  key={field.name}
                  field={field}
                  value={values[field.name] || ''}
                  onChange={update(field)}
                  error={fieldErrors[field.name]}
                  showPass={showPass}
                  onTogglePass={() => setShowPass((v) => !v)}
                />
              ))}
            </div>
          ))}

          {role === 'clinic' && mode === 'register' && (
            <div className="auth__registration-documents">
              <label className="field__label" htmlFor="clinic-registration-documents">Verification documents</label>
              <p>Upload PDF or image files now. You can add more later from Clinic details.</p>
              <input id="clinic-registration-documents" type="file" accept="application/pdf,image/*" multiple onChange={(event) => setRegistrationFiles(Array.from(event.target.files || []))} />
              {registrationFiles.length > 0 && <small>{registrationFiles.length} file{registrationFiles.length === 1 ? '' : 's'} selected</small>}
            </div>
          )}

          {rememberLabel}

          {errorNotice}

          <button type="submit" className="btn btn--brand btn--block auth__submit" disabled={busy}>
            {busy ? 'One moment…' : form.cta}
            {!busy && <Icon name="arrow" size={16} />}
          </button>
        </form>
      )}

      {accountMissing && (
        <div className="auth__account-missing" role="alert">
          <p>
            <Icon name="shield" size={15} />
            <span>No account found for this Google email. Create one to continue.</span>
          </p>
          <button
            type="button"
            className="btn btn--brand btn--block auth__submit"
            onClick={() => {
              setAccountMissing(false)
              onModeChange?.('register')
            }}
          >
            Create an account
            <Icon name="arrow" size={16} />
          </button>
        </div>
      )}

      <p className="auth__switch">
        {mode === 'signin' ? 'New to AURUM?' : 'Already registered?'}
        <button type="button" onClick={() => onModeChange?.(mode === 'signin' ? 'register' : 'signin')}>
          {mode === 'signin' ? 'Create an account' : 'Sign in instead'}
        </button>
      </p>

      {credentials && <CredentialsModal credentials={credentials} onContinue={() => finish(pendingAuth)} />}
    </>
  )
}
