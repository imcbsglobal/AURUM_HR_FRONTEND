import { useCallback, useEffect, useState } from 'react'
import { fetchLicenseStatus } from '../../api/licensing'
import LicenseBlocked from './LicenseBlocked'

export default function LicenseGate({ children }) {
  const [state, setState] = useState({ loading: true, checking: false, status: null })

  const check = useCallback(async ({ initial = false } = {}) => {
    setState((current) => ({
      ...current,
      loading: initial,
      checking: !initial,
    }))
    try {
      const status = await fetchLicenseStatus()
      setState({ loading: false, checking: false, status })
    } catch (error) {
      setState({
        loading: false,
        checking: false,
        status: { licensed: false, reason: error.code === 'network' ? 'service_unavailable' : 'invalid_response' },
      })
    }
  }, [])

  useEffect(() => {
    check({ initial: true })
    const interval = window.setInterval(() => check(), 60000)
    return () => window.clearInterval(interval)
  }, [check])

  if (state.loading) {
    return <main className="license-loading" aria-live="polite">Verifying Aurum license…</main>
  }

  if (!state.status?.licensed) {
    return <LicenseBlocked status={state.status} onRetry={check} checking={state.checking} />
  }

  return children
}

