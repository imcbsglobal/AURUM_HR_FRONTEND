import { useCallback, useEffect, useState } from 'react'
import { fetchLicenseStatus } from '../../api/licensing'
import LicenseBlocked from './LicenseBlocked'

export default function LicenseGate({ children }) {
  const [state, setState] = useState({ loading: true, status: null })

  const check = useCallback(async () => {
    setState({ loading: true, status: null })
    try {
      const status = await fetchLicenseStatus()
      setState({ loading: false, status })
    } catch (error) {
      setState({
        loading: false,
        status: { licensed: false, reason: error.code === 'network' ? 'service_unavailable' : 'invalid_response' },
      })
    }
  }, [])

  useEffect(() => { check() }, [check])

  if (state.loading) {
    return <main className="license-loading" aria-live="polite">Verifying Aurum license…</main>
  }

  if (!state.status?.licensed) {
    return <LicenseBlocked status={state.status} onRetry={check} />
  }

  return children
}

