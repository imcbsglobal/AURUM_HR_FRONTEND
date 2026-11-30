import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from './components/AuthLayout'
import Icon from '../../components/ui/Icon'
import { authApi } from '../../api'
import { saveSession } from '../../lib/session'
import { CHECKS } from './config'

export default function SuperuserLogin() {
  const navigate = useNavigate()
  const usernameRef = useRef(null)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const current = document.title
    document.title = 'Operations sign in · AURUM HR'
    usernameRef.current?.focus()

    /* keep this console out of search indexes — it is reachable by typed URL only */
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)

    return () => {
      document.title = current
      robots.remove()
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNote('')

    if (!username.trim() || !password) {
      setError('Enter both your username and password.')
      return
    }

    setError('')
    setBusy(true)

    try {
      const data = await authApi.signIn(username.trim(), password)
      if (data.user?.role !== 'operations' || !data.user?.is_superuser) {
        throw new Error('This console is only for AURUM operations accounts.')
      }
      saveSession(data, { remember })
      navigate('/operations', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="AURUM main user"
      headline={
        <>
          The desk behind
          <br />
          <span className="serif grad-text">every hire.</span>
        </>
      }
      body="This console is for the AURUM team: moderated listings, assisted hiring and the compliance checks that keep dental placements defensible."
      checks={CHECKS}
    >
      <span className="auth__kicker">Operations access</span>
      <h2>Sign in</h2>
      <p className="auth__sub">
        Use your AURUM main user credentials. Access is limited to verified AURUM staff.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="su-username">
            Username
          </label>
          <div className="field__control">
            <Icon name="users" size={17} />
            <input
              id="su-username"
              ref={usernameRef}
              name="username"
              type="text"
              autoComplete="username"
              spellCheck="false"
              placeholder="e.g. suser"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setError('')
              }}
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="su-password">
            Password
          </label>
          <div className="field__control">
            <Icon name="lock" size={17} />
            <input
              id="su-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
            />
            <button
              type="button"
              className="field__toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              <Icon name="eye" size={17} />
            </button>
          </div>
        </div>

        <div className="auth__row">
          <label className="check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Keep me signed in
          </label>
          <button
            type="button"
            className="auth__link"
            onClick={() => {
              setError('')
              setNote('Password resets are handled by AURUM operations.')
            }}
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <p className="auth__error" role="alert">
            <Icon name="shield" size={15} />
            {error}
          </p>
        )}

        {note && <p className="auth__note">{note}</p>}

        <button type="submit" className="btn btn--brand btn--block auth__submit" disabled={busy}>
          {busy ? 'Checking credentials…' : 'Sign in'}
          {!busy && <Icon name="arrow" size={16} />}
        </button>
      </form>

      <p className="auth__hint">
        Main user: <code>suser</code> &middot; set the password with{' '}
        <code>python manage.py ensure_suser</code>
      </p>

      <div className="auth__alt">
        <span>Clinic or candidate?</span>
        <Link to="/login">Back to the network sign in</Link>
      </div>
    </AuthLayout>
  )
}
