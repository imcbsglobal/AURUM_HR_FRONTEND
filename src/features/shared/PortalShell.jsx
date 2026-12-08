import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'
import { applicationsApi, authApi, profileApi } from '../../api'
import { clearSession, readSession, readUiState, saveUiState } from '../../lib/session'

export default function PortalShell({
  role,
  workspace,
  defaultSection,
  renderSidebarDetails,
  renderMain,
}) {
  const navigate = useNavigate()
  const session  = readSession()

  const [user, setUser]                       = useState(session?.user || null)
  const [candidateProfile, setCandidateProfile] = useState(null)
  const clinicReadApplicationsKey = `clinic:${session?.user?.username || session?.user?.id || 'guest'}:read-applications`
  const [clinicReadApplicationIds, setClinicReadApplicationIds] = useState(() => readUiState()[clinicReadApplicationsKey] || [])
  const [clinicApplications, setClinicApplications] = useState([])

  const sectionKey = `${role}:${session?.user?.username || session?.user?.id || 'guest'}:section`
  const [activeSection, setActiveSection] = useState(() => {
    const saved   = readUiState()[sectionKey]
    const allowed = [
      defaultSection,
      ...workspace.cards.map((c) => c.title),
      ...(role === 'clinic' ? ['clinic'] : []),
    ]
    return role === 'candidate'
      ? (workspace.cards[0]?.title || defaultSection)
      : (allowed.includes(saved) ? saved : defaultSection)
  })

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const [menuOpen, setMenuOpen]           = useState(false)
  const [confirmOpen, setConfirmOpen]     = useState(false)

  /* ── Persist active section ── */
  useEffect(() => { saveUiState({ [sectionKey]: activeSection }) }, [sectionKey, activeSection])

  /* ── Page title ── */
  useEffect(() => {
    const prev = document.title
    document.title = 'Your workspace · AURUM HR'
    return () => { document.title = prev }
  }, [])

  /* ── Auth check ── */
  useEffect(() => {
    if (!session?.token) return undefined
    let active = true
    authApi.me(session.token)
      .then((data) => { if (active) setUser(data) })
      .catch(() => {
        if (!active) return
        clearSession()
        navigate(role === 'clinic' ? '/login/clinic' : '/login/candidate', { replace: true })
      })
    return () => { active = false }
  }, [])

  /* ── Close drawer on nav ── */
  useEffect(() => { setMenuOpen(false) }, [activeSection])

  /* ── Lock scroll when drawer open ── */
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    const prev  = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!userMenuOpen) return undefined
    const closeOnOutsideClick = (event) => {
      if (!userMenuRef.current?.contains(event.target)) setUserMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [userMenuOpen])

  /* ── Load candidate profile ── */
  useEffect(() => {
    if (role !== 'candidate' || !session?.token) return undefined
    let active = true
    profileApi.getCandidate(session.token)
      .then((data) => { if (active) setCandidateProfile(data) })
      .catch(() => { if (active) setCandidateProfile(null) })
    return () => { active = false }
  }, [role, session?.token])

  /* Load shared clinic applications so the Applicants menu can show unread work. */
  useEffect(() => {
    if (role !== 'clinic' || !session?.token) return undefined
    let active = true
    const loadApplications = async () => {
      try {
        const rows = await applicationsApi.listClinic(session.token)
        if (active) setClinicApplications(rows)
      } catch {
        if (active) setClinicApplications([])
      }
    }
    loadApplications()
    const timer = window.setInterval(loadApplications, 30000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [role, session?.token])

  useEffect(() => {
    if (role !== 'clinic' || activeSection !== 'Applicants' || !clinicApplications.length) return
    const readIds = clinicApplications.map((application) => application.id)
    setClinicReadApplicationIds(readIds)
    saveUiState({ [clinicReadApplicationsKey]: readIds })
  }, [role, activeSection, clinicApplications, clinicReadApplicationsKey])

  useEffect(() => {
    const documentsReady = role !== 'clinic' || Number(user?.profile?.documents_count || 0) > 0
    if (role === 'clinic' && user?.profile && !documentsReady && activeSection !== defaultSection && activeSection !== 'clinic') {
      setActiveSection('clinic')
    }
  }, [role, user?.profile?.documents_count, activeSection, defaultSection])

  /* ── Guards ── */
  if (!session) return <Navigate to="/login" replace />

  const effectiveRole = user?.role || session.user?.role
  if (effectiveRole === 'operations') return <Navigate to="/operations" replace />
  if (effectiveRole !== role)
    return <Navigate to={effectiveRole === 'clinic' ? '/portal/clinic' : '/portal/candidate'} replace />

  /* ── Derived values ── */
  const name         = user?.name || session.user?.name || session.user?.username || 'there'
  const email        = user?.email || session.user?.email || name
  const roleTag      = role === 'clinic' ? 'Clinic' : 'Candidate'
  const clinicProfile = user?.profile || {}
  const clinicDocumentsReady = role !== 'clinic' || Number(clinicProfile.documents_count || 0) > 0
  const clinicUnreadApplicationCount = role === 'clinic'
    ? clinicApplications.filter((application) => !clinicReadApplicationIds.includes(application.id)).length
    : 0
  const initials     = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()

  const displayName = role === 'clinic'
    ? (clinicProfile.clinic_name || name)
    : (candidateProfile?.full_name || name)

  const displaySub = role === 'clinic'
    ? (clinicProfile.contact_name || 'Clinic')
    : (candidateProfile?.specialty || 'Candidate')

  const sidebarInitials = role === 'candidate'
    ? (candidateProfile?.full_name || name)
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : initials

  const sectionTitle = activeSection === 'profile'      ? 'Profile setup'
    : activeSection === 'overview'   ? 'Overview'
    : activeSection === 'clinic'     ? 'Clinic details'
    : (workspace.cards.find((c) => c.title === activeSection)?.title || 'Workspace')

  const requestSignOut = () => {
    setUserMenuOpen(false)
    setConfirmOpen(true)
  }
  const signOut = async () => {
    setConfirmOpen(false)
    try { await authApi.logout(session.token) } catch { /* ignored */ }
    clearSession()
    navigate(role === 'clinic' ? '/login/clinic' : '/login/candidate', { replace: true })
  }

  /* Badge colour: teal for candidate, amber for clinic */
  const badgeCls = role === 'clinic' ? 'sh__badge sh__badge--amber' : 'sh__badge sh__badge--teal'

  /* Avatar gradient */
  const avStyle = role === 'clinic'
    ? { background: 'linear-gradient(135deg,#F9B000,#E8872A)' }
    : { background: 'linear-gradient(135deg,#2a9d8f,#5B9BEF)' }

  const context = {
    user, setUser, session, candidateProfile, setCandidateProfile, activeSection,
    name, email, roleTag, clinicProfile, initials, signOut,
    label: user?.label || session.user?.label || 'Access verified',
  }

  const isCandidate = role === 'candidate'
  const profileSection = isCandidate ? 'profile' : defaultSection

  return (
    <div className={`sh sh--${role}${isCandidate ? ' sh--topnav' : ''}`}>
      {/* ── Sidebar (clinic only) ── */}
      {!isCandidate && (
      <aside className={`sh__sidebar${menuOpen ? ' is-open' : ''}`} aria-label={`${roleTag} navigation`}>

        {/* Brand */}
        <div className="sh__brand">
          <Link to="/" aria-label="AURUM HR home" className="sh__logo-link">
            <Logo size="sm" tone="light" />
          </Link>
          <span className={badgeCls}>{roleTag}</span>
          <button type="button" className="sh__drawer-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <Icon name="close" size={16} />
          </button>
        </div>



        {/* Nav */}
        <nav id="sh-nav" className="sh__nav" aria-label={`${roleTag} menu`}>


          <div className="sh__nav-group">
            <span className="sh__nav-label">Workspace</span>

            <button
              type="button"
              className={`sh__nav-link${activeSection === defaultSection ? ' is-active' : ''}`}
              onClick={() => setActiveSection(defaultSection)}
            >
              <Icon name={role === 'clinic' ? 'chart' : 'badge'} size={15} />
              <span>{role === 'clinic' ? 'Overview' : 'Profile setup'}</span>
            </button>

            {workspace.cards.map((item) => (
              <button
                key={item.title}
                type="button"
                className={`sh__nav-link${activeSection === item.title ? ' is-active' : ''}${role === 'clinic' && !clinicDocumentsReady ? ' is-locked' : ''}`}
                disabled={role === 'clinic' && !clinicDocumentsReady}
                onClick={() => setActiveSection(item.title)}
              >
                <Icon name={item.icon} size={15} />
                <span>{item.title}{role === 'clinic' && !clinicDocumentsReady ? ' · document required' : ''}</span>
                {role === 'clinic' && item.title === 'Applicants' && clinicUnreadApplicationCount > 0 && (
                  <span className="sh__nav-notification" aria-label={`${clinicUnreadApplicationCount} unread applications`}>
                    <Icon name="message-square" size={13} />
                    <span className="sh__nav-badge">
                      {clinicUnreadApplicationCount > 99 ? '99+' : clinicUnreadApplicationCount}
                    </span>
                  </span>
                )}
              </button>
            ))}

            {role === 'clinic' && (
              <button
                type="button"
                className={`sh__nav-link${activeSection === 'clinic' ? ' is-active' : ''}`}
                onClick={() => setActiveSection('clinic')}
              >
                <Icon name="building" size={15} />
                <span>Clinic details</span>
              </button>
            )}
          </div>
        </nav>

        {/* Footer */}
        <div className="sh__foot">
          <span className="sh__foot-dot" />
          <div>
            <strong>{role === 'clinic' ? 'Verified network' : 'Consent first'}</strong>
            <span>{role === 'clinic' ? 'Listings go live after AURUM review' : 'Clinics see only what you share'}</span>
          </div>
        </div>
      </aside>
      )}

      {/* Scrim (clinic drawer only) */}
      {!isCandidate && menuOpen && (
        <button type="button" className="sh__scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      )}

      {/* ── Body ── */}
      <div className="sh__body">
        {/* Topbar */}
        {isCandidate ? (
          <header className="sh__topnav">
            <div className="sh__topnav-bar">
              <span className="sh__topnav-brand" aria-label="AURUM HR">
                <Logo size="sm" tone="dark" />
              </span>

              <nav className="sh__topnav-links" aria-label={`${roleTag} navigation`}>
                <button
                  type="button"
                  className={`sh__topnav-link${activeSection === profileSection ? ' is-active' : ''}`}
                  onClick={() => setActiveSection(profileSection)}
                >
                  <Icon name="badge" size={15} />
                  <span>Profile setup</span>
                </button>

                {workspace.cards.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    className={`sh__topnav-link${activeSection === item.title ? ' is-active' : ''}`}
                    onClick={() => setActiveSection(item.title)}
                  >
                    <Icon name={item.icon} size={15} />
                    <span>{item.title}</span>
                  </button>
                ))}
              </nav>

              <div className="sh__topnav-right">
                <div ref={userMenuRef} className="sh__topbar-user">
                  <button
                    type="button"
                    className="sh__topbar-user-trigger"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setUserMenuOpen((v) => !v)}
                  >
                    <Icon name="user" size={18} />
                    <span className="sh__topbar-av" style={avStyle}>{initials}</span>
                    <span className="sh__topbar-meta">
                      <strong>{displayName}</strong>
                      <small>{displaySub}</small>
                    </span>
                    <span className="sh__topbar-chevron" aria-hidden="true">⌄</span>
                  </button>
                  {userMenuOpen && (
                    <div className="sh__user-menu" role="menu" onClick={(e) => e.stopPropagation()}>
                      <div className="sh__user-meta">
                        <strong>{name}</strong>
                        <small>{email}</small>
                      </div>
                      <button className="sh__user-menu-link" type="button" role="menuitem" onClick={() => { setActiveSection(profileSection); setUserMenuOpen(false) }}>
                        <Icon name="badge" size={15} /> Profile setup
                      </button>
                      {isCandidate && (
                        <button className="sh__user-menu-link" type="button" role="menuitem" onClick={() => { setActiveSection('Job openings'); setUserMenuOpen(false) }}>
                          <Icon name="briefcase" size={15} /> Job openings
                        </button>
                      )}
                      <button type="button" role="menuitem" onClick={requestSignOut}>Sign out</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>
        ) : (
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
              <span>AURUM HR</span>
              <span className="sh__crumb-sep">/</span>
              <strong>{sectionTitle}</strong>
            </nav>

            <div className="sh__topbar-right">
              <div ref={userMenuRef} className="sh__topbar-user" onClick={() => setUserMenuOpen((v) => !v)}>
                <span className="sh__topbar-av" style={avStyle}>{initials}</span>
                <div className="sh__topbar-meta">
                  <strong>{name}</strong>
                  <small>{roleTag}</small>
                </div>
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
        )}

        {/* Main content */}
        <main className="sh__content">
          {activeSection === defaultSection && (
            <div className="psh-welcome">
              <div className="psh-welcome__eyebrow">
                <span className="psh-welcome__dot" />
                Role &amp; access check passed
              </div>
              <h1 className="psh-welcome__title">
                Welcome, <span className="grad-text serif">{name}</span>
              </h1>
              <p className="psh-welcome__lede">{workspace.lede}</p>
            </div>
          )}

          {renderMain(context)}

          <div className="psh-foot">
            <Link className="psh-foot__link" to="/">
              <Icon name="arrow" size={13} style={{ transform: 'rotate(180deg)' }} />
              Back to public site
            </Link>
            <span className="psh-foot__meta">{workspace.heading}</span>
          </div>
        </main>
      </div>
      {confirmOpen && (
        <div className="sh__confirm-backdrop" onClick={() => setConfirmOpen(false)}>
          <div className="sh__confirm" onClick={(e) => e.stopPropagation()}>
            <h3>Sign out?</h3>
            <p>Are you sure you want to end your {roleTag.toLowerCase()} session?</p>
            <div className="sh__confirm-actions">
              <button type="button" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="button" className="sh__confirm-danger" onClick={signOut}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
