import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'
import { authApi } from '../../api'
import { clearSession, readSession, readUiState, saveUiState } from '../../lib/session'
import { MENUS } from './config'
import { useOperations } from './store'

function titleFor(pathname) {
  for (const group of MENUS) {
    const match = group.items.find((item) => pathname.startsWith(item.to))
    if (match) return match.label
  }
  return 'Overview'
}

export default function OperationsLayout() {
  const session = readSession()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const {
    clinics, candidates, vacancies, applications,
    refreshClinics, refreshCandidates, refreshVacancies, refreshApplications,
  } = useOperations()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const operationsUserKey = session?.user?.username || session?.user?.id || 'operations'
  const notificationKey = `operations:${operationsUserKey}:seen-records`
  const [seenRecords, setSeenRecords] = useState(() => readUiState()[notificationKey] || {})

  const recordSets = { Clinics: clinics, Candidates: candidates, Vacancies: vacancies, Applications: applications }
  const routeFor = {
    Clinics: '/operations/clinics',
    Candidates: '/operations/candidates',
    Vacancies: '/operations/vacancies',
    Applications: '/operations/applications',
  }

  useEffect(() => {
    const refresh = () => {
      refreshClinics()
      refreshCandidates()
      refreshVacancies()
      refreshApplications()
    }
    const timer = window.setInterval(refresh, 30000)
    return () => window.clearInterval(timer)
  }, [refreshClinics, refreshCandidates, refreshVacancies, refreshApplications])

  useEffect(() => {
    const nextSeen = { ...seenRecords }
    let changed = false
    Object.entries(recordSets).forEach(([label, rows]) => {
      if (!Object.prototype.hasOwnProperty.call(nextSeen, label) && rows.length > 0) {
        nextSeen[label] = rows.map((row) => row.id)
        changed = true
      }
    })
    if (changed) {
      setSeenRecords(nextSeen)
      saveUiState({ [notificationKey]: nextSeen })
    }
  }, [clinics, candidates, vacancies, applications, notificationKey])

  useEffect(() => {
    const label = Object.entries(routeFor).find(([, route]) => pathname.startsWith(route))?.[0]
    if (!label || !recordSets[label].length) return
    const nextSeen = { ...seenRecords, [label]: recordSets[label].map((row) => row.id) }
    setSeenRecords(nextSeen)
    saveUiState({ [notificationKey]: nextSeen })
  }, [pathname, clinics, candidates, vacancies, applications, notificationKey])

  useEffect(() => { setMenuOpen(false) }, [pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  if (!session || session.user?.role !== 'operations') {
    return <Navigate to="/login/suser" replace />
  }

  const name = session.user?.name || session.user?.username || 'Operations user'
  const email = session.user?.email || name
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
  const pageTitle = titleFor(pathname)
  const counts = Object.fromEntries(Object.entries(recordSets).map(([label, rows]) => [
    label,
    rows.filter((row) => !(seenRecords[label] || []).includes(row.id)).length,
  ]))

  const requestSignOut = () => setConfirmOpen(true)
  const confirmSignOut = async () => {
    setConfirmOpen(false)
    try { await authApi.logout(session.token) } catch { /* ignored */ }
    clearSession()
    navigate('/login/suser', { replace: true })
  }

  return (
    <div className="sh sh--operations">
      {/* ── Sidebar ── */}
      <aside className={`sh__sidebar${menuOpen ? ' is-open' : ''}`} aria-label="Operations navigation">

        {/* Logo + badge */}
        <div className="sh__brand">
          <Link to="/operations/overview" aria-label="AURUM HR overview" className="sh__logo-link">
            <Logo size="sm" tone="light" />
          </Link>
          <span className="sh__badge">Operations</span>
          <button type="button" className="sh__drawer-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <Icon name="close" size={16} />
          </button>
        </div>


        {/* Nav */}
        <nav id="sh-nav" className="sh__nav" aria-label="Operations menu">
          {MENUS.map((group) => (
            <div className="sh__nav-group" key={group.label}>
              <span className="sh__nav-label">{group.label}</span>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `sh__nav-link${isActive ? ' is-active' : ''}`}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
                  {counts[item.label] > 0 && (
                    <span className="sh__nav-notification" aria-label={`${counts[item.label]} ${item.label.toLowerCase()}`}>
                      <Icon name="message-square" size={13} />
                      <span className="sh__nav-badge">
                        {counts[item.label] > 99 ? '99+' : counts[item.label]}
                      </span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sh__foot">
          <span className="sh__foot-dot" />
          <div>
            <strong>All systems live</strong>
            <span>Network status</span>
          </div>
        </div>
      </aside>

      {/* Scrim */}
      {menuOpen && (
        <button type="button" className="sh__scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      )}

      {/* ── Body ── */}
      <div className="sh__body">
        {/* Topbar */}
        <header className="sh__topbar">
          <button
            type="button"
            className="sh__menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="sh-nav"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={18} />
          </button>

          <nav className="sh__crumbs" aria-label="Breadcrumb">
            <span>Aurum HR</span>
            <span className="sh__crumb-sep">/</span>
            <strong>{pageTitle}</strong>
          </nav>

          <div className="sh__topbar-right">
            <div className="sh__topbar-user" onClick={() => setUserMenuOpen((v) => !v)}>
              <span className="sh__topbar-av">{initials}</span>
              {userMenuOpen && (
                <div className="sh__user-menu">
                  <div className="sh__user-meta">
                    <strong>{name}</strong>
                    <small>{email}</small>
                  </div>
                  <button type="button" onClick={requestSignOut}>Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="sh__content">
          <Outlet />
        </main>
      </div>
{confirmOpen && (
        <div className="sh__confirm-backdrop" onClick={() => setConfirmOpen(false)}>
          <div className="sh__confirm" onClick={(e) => e.stopPropagation()}>
            <h3>Sign out?</h3>
            <p>Are you sure you want to end your operations session?</p>
            <div className="sh__confirm-actions">
              <button type="button" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="button" className="sh__confirm-danger" onClick={confirmSignOut}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
