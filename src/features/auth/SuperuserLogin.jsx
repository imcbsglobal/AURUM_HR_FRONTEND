import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'
import { authApi } from '../../api'
import { saveSession } from '../../lib/session'

const CHECKS = [
  'Moderated clinic listings, end-to-end',
  'Credential checks for every candidate',
  'Interview coordination across the network',
  'Compliance and audit-ready records',
]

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
    const prev = document.title
    document.title = 'Operations sign in · AURUM HR'
    usernameRef.current?.focus()

    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)

    return () => {
      document.title = prev
      robots.remove()
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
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
    <div className="suser-login">
      {/* ── Left brand panel ── */}
      <div className="suser-brand">
        {/* Grid overlay */}
        <div className="suser-brand__grid" aria-hidden="true" />

        {/* Glows */}
        <div className="suser-brand__glow suser-brand__glow--1" aria-hidden="true" />
        <div className="suser-brand__glow suser-brand__glow--2" aria-hidden="true" />
        <div className="suser-brand__glow suser-brand__glow--3" aria-hidden="true" />

        {/* Header */}
        <div className="suser-brand__header">
          <Logo size="md" tone="dark" />
          <span className="suser-brand__tag">Operations</span>
        </div>

        {/* Body */}
        <div className="suser-brand__body">
          <span className="suser-brand__eyebrow">AURUM main user</span>
          <h1 className="suser-brand__headline">
            The desk behind<br />
            <span className="accent">every hire.</span>
          </h1>
          <p className="suser-brand__sub">
            This console is for the AURUM team — moderated listings, assisted hiring and the
            compliance checks that keep dental placements defensible.
          </p>

          <ul className="suser-brand__checks" aria-label="Platform features">
            {CHECKS.map((text) => (
              <li key={text}>
                <span className="suser-brand__check-icon" aria-hidden="true">
                  {/* Minimal inline tick */}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6.5L9 17.5l-5-5" />
                  </svg>
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="suser-brand__footer">
          <span>© {new Date().getFullYear()} AURUM HR</span>
          <span>Kerala's dental network</span>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="suser-panel">
        <Link to="/login" className="suser-panel__back">
          <Icon name="arrow" size={14} />
          Network sign in
        </Link>

        <div className="suser-form-wrap">
          <span className="suser-kicker">Operations access</span>
          <h2>Sign in</h2>
          <p className="sub">
            Use your AURUM main user credentials. Access is limited to verified AURUM staff.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="suser-field">
              <label className="suser-field__label" htmlFor="su-username">Username</label>
              <div className="suser-field__control">
                <Icon name="users" size={16} />
                <input
                  id="su-username"
                  ref={usernameRef}
                  name="username"
                  type="text"
                  autoComplete="username"
                  spellCheck="false"
                  placeholder="e.g. suser"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError('') }}
                />
              </div>
            </div>

            <div className="suser-field">
              <label className="suser-field__label" htmlFor="su-password">Password</label>
              <div className="suser-field__control">
                <Icon name="lock" size={16} />
                <input
                  id="su-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                />
                <button
                  type="button"
                  className="suser-field__toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  <Icon name="eye" size={16} />
                </button>
              </div>
            </div>

            <div className="suser-row">
              <label className="suser-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Keep me signed in
              </label>
              <button
                type="button"
                className="suser-link"
                onClick={() => { setError(''); setNote('Password resets are handled by AURUM operations.') }}
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <p className="suser-error" role="alert">
                <Icon name="shield" size={15} />
                {error}
              </p>
            )}

            {note && <p className="suser-note">{note}</p>}

            <button type="submit" className="suser-submit" disabled={busy}>
              {busy ? 'Verifying credentials…' : 'Sign in to console'}
              {!busy && <Icon name="arrow" size={16} />}
            </button>
          </form>

          <p className="suser-hint">
            Superuser: <code>suser</code> &middot; set password with{' '}
            <code>python manage.py ensure_suser</code>
          </p>

          <div className="suser-alt">
            <span>Clinic or candidate?</span>
            <Link to="/login">Back to network sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
