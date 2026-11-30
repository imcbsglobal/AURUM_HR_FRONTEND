import { useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from './components/AuthLayout'
import AuthPanel from './components/AuthPanel'
import { CHECKS, ROLES, defaultModeFor } from './config'

export default function AuthHub() {
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const roleFromPath = pathname.split('/')[2]
  const role = ROLES[roleFromPath] ? roleFromPath : 'clinic'
  const requestedMode = params.get('mode')
  const explicitMode = requestedMode === 'signin' || requestedMode === 'register' ? requestedMode : ''
  const mode = explicitMode || defaultModeFor(role)
  const pathFor = (nextRole, nextMode) =>
    `/login/${nextRole}${nextMode === defaultModeFor(nextRole) ? '' : `?mode=${nextMode}`}`

  useEffect(() => {
    const current = document.title
    document.title = 'Sign in or join · AURUM HR'
    return () => {
      document.title = current
    }
  }, [])

  useEffect(() => {
    const target = pathFor(role, mode)
    if (pathname + search !== target) navigate(target, { replace: true })
  }, [role, mode, navigate, pathname, search])

  const switchRole = (next) => {
    navigate(pathFor(next, explicitMode ? mode : defaultModeFor(next)))
  }

  const switchMode = (next) => {
    navigate(pathFor(role, next))
  }

  return (
    <AuthLayout
      eyebrow="Clinic & candidate access"
      headline={
        <>
          Where dental teams
          <br />
          <span className="serif grad-text">meet their match.</span>
        </>
      }
      body="One network for Kerala's clinics and candidates — verified on both sides, with applications, interviews and offers handled end to end."
      checks={CHECKS}
    >
      <AuthPanel
        role={role}
        mode={mode}
        onRoleChange={switchRole}
        onModeChange={switchMode}
        onComplete={() => navigate('/portal', { replace: true })}
      />
    </AuthLayout>
  )
}
