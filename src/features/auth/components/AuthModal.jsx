import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthPanel from './AuthPanel'
import Icon from '../../../components/ui/Icon'
import { defaultModeFor } from '../config'

const AuthModalContext = createContext(null)

export function AuthModalProvider({ children }) {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)

  const openAuth = (options = {}) => {
    const role = options.role || 'clinic'
    setSession({ role, mode: options.mode || defaultModeFor(role) })
  }

  const close = () => setSession(null)

  useEffect(() => {
    if (!session) return undefined

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [session])

  const complete = () => {
    close()
    navigate('/portal', { replace: true })
  }

  return (
    <AuthModalContext.Provider value={{ openAuth, close }}>
      {children}
      {session && (
        <div
          className="auth-modal"
          role="presentation"
        >
          <section
            className="auth-modal__card"
            role="dialog"
            aria-modal="true"
            aria-label="Sign in or create an account"
          >
            <button type="button" className="auth-modal__close" aria-label="Close" onClick={close}>
              <Icon name="close" size={20} />
            </button>
            <div className="auth-modal__content">
              <AuthPanel
                role={session.role}
                mode={session.mode}
                onRoleChange={(role) => setSession((prev) => ({
                  ...prev,
                  role,
                  mode: prev.mode === defaultModeFor(prev.role) ? defaultModeFor(role) : prev.mode,
                }))}
                onModeChange={(mode) => setSession((prev) => ({ ...prev, mode }))}
                onComplete={complete}
              />
            </div>
          </section>
        </div>
      )}
    </AuthModalContext.Provider>
  )
}

export function useAuthModal() {
  const context = useContext(AuthModalContext)
  if (!context) throw new Error('useAuthModal must be used inside AuthModalProvider')
  return context
}
