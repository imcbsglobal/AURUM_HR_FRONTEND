import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'
import { authApi, profileApi } from '../../api'
import { clearSession, readSession, readUiState, saveUiState } from '../../lib/session'

export default function PortalShell({ role, workspace, defaultSection, renderSidebarDetails, renderMain }) {
  const navigate = useNavigate()
  const session = readSession()
  const [user, setUser] = useState(session?.user || null)
  const [candidateProfile, setCandidateProfile] = useState(null)
  const sectionKey = `${role}:${session?.user?.username || session?.user?.id || 'guest'}:section`
  const [activeSection, setActiveSection] = useState(() => {
    const saved = readUiState()[sectionKey]
    const allowed = [
      defaultSection,
      ...workspace.cards.map((card) => card.title),
      ...(role === 'clinic' ? ['clinic'] : []),
    ]
    return allowed.includes(saved) ? saved : defaultSection
  })
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    saveUiState({ [sectionKey]: activeSection })
  }, [sectionKey, activeSection])

  useEffect(() => {
    const current = document.title
    document.title = 'Your workspace · AURUM HR'
    return () => {
      document.title = current
    }
  }, [])

  useEffect(() => {
    if (!session?.token) return undefined
    let active = true
    authApi
      .me(session.token)
      .then((data) => {
        if (active) setUser(data)
      })
      .catch(() => {
        if (!active) return
        clearSession()
        navigate(role === 'clinic' ? '/login/clinic' : '/login/candidate', { replace: true })
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [activeSection])

  useEffect(() => {
    if (role !== 'candidate' || !session?.token) return undefined
    let active = true
    profileApi.getCandidate(session.token)
      .then((data) => {
        if (active) setCandidateProfile(data)
      })
      .catch(() => {
        if (active) setCandidateProfile(null)
      })
    return () => {
      active = false
    }
  }, [role, session?.token])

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

  if (!session) {
    return <Navigate to="/login" replace />
  }

  const effectiveRole = user?.role || session.user?.role
  if (effectiveRole === 'operations') {
    return <Navigate to="/operations" replace />
  }
  if (effectiveRole !== role) {
    return <Navigate to={effectiveRole === 'clinic' ? '/portal/clinic' : '/portal/candidate'} replace />
  }

  const name = user?.name || session.user?.name || session.user?.username || 'there'
  const label = user?.label || session.user?.label || 'Access verified'
  const roleTag = role === 'clinic' ? 'Clinic' : 'Candidate'
  const clinicProfile = user?.profile || {}
  const selectedCard = workspace.cards.find((card) => card.title === activeSection)
  const sectionTitle = activeSection === 'profile'
    ? 'Profile setup'
    : activeSection === 'overview'
      ? 'Overview'
      : activeSection === 'clinic'
        ? 'Clinic details'
        : (selectedCard?.title || 'Workspace')
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const signOut = async () => {
    try {
      await authApi.logout(session.token)
    } catch {}
    clearSession()
    navigate(role === 'clinic' ? '/login/clinic' : '/login/candidate', { replace: true })
  }

  const context = {
    user, session, candidateProfile, setCandidateProfile, activeSection,
    name, label, roleTag, clinicProfile, initials, signOut,
  }

  return (
    <div className="member-portal">
      <aside className={`member-portal__sidebar${menuOpen ? ' is-open' : ''}`}>
        <div className="member-portal__brand">
          <Link to="/" aria-label="AURUM HR home">
            <Logo size="md" tone="dark" />
          </Link>
          <span className="member-portal__brand-tag">{roleTag}</span>
          <button
            type="button"
            className="member-portal__drawer-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav id="member-nav" className="member-portal__nav" aria-label={`${roleTag} menus`}>
          <div className="member-portal__nav-group">
            <span className="member-portal__nav-label">Workspace</span>
            <button
              type="button"
              className={`member-portal__link${activeSection === defaultSection ? ' is-active' : ''}`}
              onClick={() => setActiveSection(defaultSection)}
            >
              <Icon name={role === 'clinic' ? 'chart' : 'badge'} size={17} />
              <span>{role === 'clinic' ? 'Overview' : 'Profile setup'}</span>
            </button>
            {workspace.cards.map((item) => (
              <button
                key={item.title}
                type="button"
                className={`member-portal__link${activeSection === item.title ? ' is-active' : ''}`}
                onClick={() => setActiveSection(item.title)}
              >
                <Icon name={item.icon} size={17} />
                <span>{item.title}</span>
              </button>
            ))}
            {role === 'clinic' && (
              <button
                type="button"
                className={`member-portal__link${activeSection === 'clinic' ? ' is-active' : ''}`}
                onClick={() => setActiveSection('clinic')}
              >
                <Icon name="building" size={17} />
                <span>Clinic details</span>
              </button>
            )}
          </div>

          <div className="member-portal__nav-group">
            <span className="member-portal__nav-label">
              {role === 'clinic' ? 'Your clinic' : 'Your profile'}
            </span>
            <div className="member-portal__details">
              <span className="member-portal__avatar">{initials}</span>
              <div>
                <strong>
                  {role === 'clinic'
                    ? (clinicProfile.clinic_name || 'Clinic not set')
                    : (candidateProfile?.full_name || name)}
                </strong>
                <small>
                  {role === 'clinic'
                    ? (clinicProfile.contact_name || name)
                    : (candidateProfile?.specialty || 'Specialty not set')}
                </small>
              </div>
            </div>
            {renderSidebarDetails(context)}
          </div>
        </nav>

        <div className="member-portal__side-foot">
          <span className="member-portal__side-dot" />
          <span>
            {role === 'clinic' ? 'Verified network' : 'Consent first'}
            <strong>
              {role === 'clinic'
                ? 'Listings go live after AURUM review'
                : 'Clinics see only what you share'}
            </strong>
          </span>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="member-portal__scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        >
          <span className="member-portal__scrim-hint"><Icon name="close" size={18} /></span>
        </button>
      )}

      <div className="member-portal__body">
        <header className="member-portal__topbar">
          <button
            type="button"
            className="member-portal__menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="member-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
          </button>
          <div className="member-portal__crumbs">
            <span>AURUM HR</span>
            <span>/</span>
            <strong>{sectionTitle}</strong>
          </div>
          <div className="member-portal__top-actions">
            <div className="member-portal__user">
              <span className="member-portal__avatar">{initials}</span>
              <span className="member-portal__user-meta">
                <strong>{name}</strong>
                <small>{roleTag}</small>
              </span>
            </div>
            <button type="button" className="btn btn--ghost btn--sm member-portal__signout" onClick={signOut}>
              <Icon name="arrow" size={16} className="member-portal__signout-icon" />
              <span className="member-portal__signout-label">Sign out</span>
            </button>
          </div>
        </header>

        <main className="portal__main member-portal__main">
          {activeSection === defaultSection && (
            <>
              <span className="eyebrow">
                <span className="dot" />
                Role &amp; access check passed
              </span>
              <h1>
                Welcome, <span className="serif grad-text">{name}</span>
              </h1>
              <p className="lede portal__lede">{workspace.lede}</p>
            </>
          )}
          {renderMain(context)}
          <div className="portal__foot">
            <Link className="link-arrow" to="/">
              Back to the public site
              <Icon name="arrow" size={15} />
            </Link>
            <span className="portal__meta">{workspace.heading} &middot; demo data only</span>
          </div>
        </main>
      </div>
    </div>
  )
}
