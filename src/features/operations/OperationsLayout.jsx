import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'
import { authApi } from '../../api'
import { clearSession, readSession } from '../../lib/session'
import { MENUS } from './config'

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
  const [menuOpen, setMenuOpen] = useState(false)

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

  const signOut = async () => {
    try { await authApi.logout(session.token) } catch { /* ignored */ }
    clearSession()
    navigate('/login/suser', { replace: true })
  }

  return (
    <div className="sh">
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

        {/* User card */}
        <div className="sh__user">
          <span className="sh__user-av">{initials}</span>
          <div className="sh__user-info">
            <strong className="sh__user-name">{email}</strong>
            <small className="sh__user-role">AURUM Operations</small>
          </div>
          <span className="sh__online" title="Online" />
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
            <div className="sh__topbar-user">
              <span className="sh__topbar-av">{initials}</span>
              <div className="sh__topbar-meta">
                <strong>{email}</strong>
                <small>AURUM operations</small>
              </div>
            </div>
            <button type="button" className="sh__signout" aria-label="Sign out" onClick={signOut}>
              <Icon name="arrow" size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="sh__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
