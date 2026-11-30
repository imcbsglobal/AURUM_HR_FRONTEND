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

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  if (!session || session.user?.role !== 'operations') {
    return <Navigate to="/login/suser" replace />
  }

  const name = session.user?.name || session.user?.username || 'Operations user'
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const signOut = async () => {
    try {
      await authApi.logout(session.token)
    } catch {
      /* local session is cleared either way */
    }
    clearSession()
    navigate('/login/suser', { replace: true })
  }

  return (
    <div className="ops">
      <aside className={`ops__sidebar${menuOpen ? ' is-open' : ''}`}>
        <div className="ops__brand">
          <Link to="/operations/overview" aria-label="AURUM HR overview">
            <Logo size="md" tone="dark" />
          </Link>
          <span className="ops__brand-tag">Operations</span>
          <button
            type="button"
            className="ops__drawer-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav id="operations-nav" className="ops__nav" aria-label="Operations menus">
          {MENUS.map((group) => (
            <div className="ops__nav-group" key={group.label}>
              <span className="ops__nav-label">{group.label}</span>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `ops__link${isActive ? ' is-active' : ''}`}
                >
                  <Icon name={item.icon} size={17} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="ops__side-foot">
          <span className="ops__side-dot" />
          <span>
            Network status
            <strong>All systems live</strong>
          </span>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="ops__scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        >
          <span className="ops__scrim-hint">
            <Icon name="close" size={18} />
          </span>
        </button>
      )}

      <div className="ops__body">
        <header className="ops__topbar">
          <button
            type="button"
            className="ops__menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="operations-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
          </button>

          <div className="ops__crumbs">
            <span>AURUM HR</span>
            <span>/</span>
            <strong>{titleFor(pathname)}</strong>
          </div>

          <div className="ops__top-actions">
            <div className="ops__user">
              <span className="ops__avatar">{initials}</span>
              <span className="ops__user-meta">
                <strong>{name}</strong>
                <small>AURUM operations</small>
              </span>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm ops__signout"
              aria-label="Sign out"
              onClick={signOut}
            >
              <Icon name="arrow" size={16} className="ops__signout-icon" />
              <span className="ops__signout-label">Sign out</span>
            </button>
          </div>
        </header>

        <main className="ops__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
