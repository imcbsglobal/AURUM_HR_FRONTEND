import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * - Scrolls to the top whenever the route changes (not on in-page anchors).
 * - Migrates legacy hash links such as "#login/suser" to clean paths.
 */
export default function RouteEffects() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return

    const match = hash.replace(/^#\/?/, '').match(/^login(?:\/([a-z-]+))?$/i)
    if (!match) return

    const who = (match[1] || '').toLowerCase()
    const target =
      who === 'suser' ? '/login/suser' : who === 'superuser' ? '/login/superuser' : '/login'

    navigate(target, { replace: true })
    // strip the hash if the router kept it
    if (window.location.hash) {
      window.history.replaceState(null, '', target + window.location.search)
    }
  }, [navigate])

  return null
}
