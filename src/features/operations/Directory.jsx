import { Fragment, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { API_BASE_URL } from '../../api'
import Icon from '../../components/ui/Icon'
import { useToast } from '../../components/ui/Toast'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import { useOperations } from './store'
import { readSession } from '../../lib/session'

function valueOrDash(v) { return v || '—' }

function formatLoginTime(value) {
  if (!value) return 'Never'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

function cvHref(url) {
  if (!url) return ''
  return /^https?:\/\//.test(url) ? url : `${API_BASE_URL}${url}`
}

/** Two-letter initials from a name */
function getInitials(name) {
  if (!name) return '?'
  return name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

/** Pick a colour from a small palette based on the string */
const AVATAR_COLORS = [
  { bg: '#FEF3E2', fg: '#D45B55' },
  { bg: '#E8F5E9', fg: '#2a9d8f' },
  { bg: '#FDE8E8', fg: '#c94632' },
  { bg: '#E3F0FF', fg: '#5B9BEF' },
  { bg: '#FFF8E1', fg: '#F9B000' },
  { bg: '#F3E8FF', fg: '#B98796' },
]

const REJECTION_REASONS = [
  'Clinic licence details are missing or invalid.',
  'Clinic contact details need to be corrected.',
  'The submitted clinic information could not be verified.',
  'Please provide more information for verification.',
  'Other',
]

function avatarColor(name) {
  if (!name) return AVATAR_COLORS[0]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

/** Status pill with dot */
function StatusPill({ status }) {
  const s = (status || '').toLowerCase()
  let cls = 'dir-status'
  if (s === 'verified') cls += ' dir-status--verified'
  else if (s === 'pending') cls += ' dir-status--pending'
  else if (s === 'rejected') cls += ' dir-status--rejected'
  return (
    <span className={cls}>
      <span className="dir-status__dot" />
      {status || '—'}
    </span>
  )
}


export default function Directory({ type }) {
  const {
    clinics, candidates,
    clinicLoading, clinicError, candidateLoading, candidateError,
    refreshClinics, refreshCandidates,
    verifyClinic,
    verifyCandidate,
    createClinic, createCandidate, updateCandidate, deleteCandidate, updateClinic, deleteClinic,
  } = useOperations()
  const { pushToast } = useToast()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [openId, setOpenId] = useState(null)
  const [candidateStatusMenu, setCandidateStatusMenu] = useState(null)
  const [clinicStatusMenu, setClinicStatusMenu] = useState(null)
  const [verifyBusyId, setVerifyBusyId] = useState(null)
  const [verifyError, setVerifyError] = useState('')
  const [rejectingClinic, setRejectingClinic] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectReasonChoice, setRejectReasonChoice] = useState('')
  const [previewDocument, setPreviewDocument] = useState(null)
  const [previewSource, setPreviewSource] = useState('')
  const [previewError, setPreviewError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [candidateCreateOpen, setCandidateCreateOpen] = useState(false)
  const [editingCandidateId, setEditingCandidateId] = useState(null)
  const [createBusy, setCreateBusy] = useState(false)
  const [candidateCreateBusy, setCandidateCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [candidateCreateError, setCandidateCreateError] = useState('')
  const [candidateCreated, setCandidateCreated] = useState(null)
  const [candidatePasswordCopied, setCandidatePasswordCopied] = useState(false)
  const [showClinicPassword, setShowClinicPassword] = useState(false)
  const [showCandidatePassword, setShowCandidatePassword] = useState(false)
  const [editingClinicId, setEditingClinicId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [clinicForm, setClinicForm] = useState({
    clinic_name: '', contact_name: '', username: '', email: '', password: '',
    phone: '', address: '', city: '', licence_number: '',
  })
  const [candidateForm, setCandidateForm] = useState({
    full_name: '', email: '', password: '', phone: '', specialty: '', location: '',
  })

  useEffect(() => {
    setOpenId(null)
    setCandidateStatusMenu(null)
    setClinicStatusMenu(null)
  }, [type])

  useEffect(() => {
    if (!candidateStatusMenu && !clinicStatusMenu) return undefined
    const closeMenu = (event) => {
      if (!event.target.closest('[data-candidate-status-menu]')) {
        setOpenId((current) => (current?.startsWith('status-') ? null : current))
        setCandidateStatusMenu(null)
        setClinicStatusMenu(null)
      }
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenId((current) => (current?.startsWith('status-') ? null : current))
        setCandidateStatusMenu(null)
        setClinicStatusMenu(null)
      }
    }
    document.addEventListener('pointerdown', closeMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [candidateStatusMenu, clinicStatusMenu])

  useEffect(() => {
    if (!previewDocument) {
      setPreviewSource('')
      setPreviewError('')
      return undefined
    }

    let active = true
    let objectUrl = ''
    const token = readSession()?.token
    setPreviewSource('')
    setPreviewError('')
    fetch(previewDocument.url, {
      headers: token ? { Authorization: `Token ${token}` } : {},
    })
      .then((response) => {
        if (!response.ok) throw new Error('The document could not be loaded.')
        return response.blob()
      })
      .then((blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setPreviewSource(objectUrl)
      })
      .catch((error) => {
        if (active) setPreviewError(error.message || 'The document could not be loaded.')
      })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [previewDocument])

  const isClinic = type === 'clinic'
  const rows = isClinic ? clinics : candidates
  const canManageAccounts = rows.some((row) => row.operations_managed)

  const loading = isClinic ? clinicLoading : candidateLoading
  const error = isClinic ? clinicError : candidateError
  const retry = isClinic ? refreshClinics : refreshCandidates

  async function handleVerify(userId, nextStatus, reason = '') {
    setVerifyError('')
    setVerifyBusyId(userId)
    try {
      await verifyClinic(userId, nextStatus, reason)
      setOpenId(null)
      pushToast(
        `Clinic status updated to ${nextStatus}.`,
        nextStatus === 'Verified' ? 'success' : nextStatus === 'Rejected' ? 'warning' : 'info',
      )
      return true
    } catch (e) {
      const msg = e.message || 'Could not update clinic status.'
      setVerifyError(msg)
      pushToast(msg, 'error')
      return false
    } finally {
      setVerifyBusyId(null)
    }
  }

  async function handleCandidateVerify(userId, nextStatus) {
    setVerifyError('')
    setVerifyBusyId(userId)
    try {
      await verifyCandidate(userId, nextStatus)
      setOpenId(null)
      pushToast(`Candidate status updated to ${nextStatus}.`, nextStatus === 'Verified' ? 'success' : 'info')
    } catch (e) {
      const msg = e.message || 'Could not update candidate status.'
      setVerifyError(msg)
      pushToast(msg, 'error')
    } finally {
      setVerifyBusyId(null)
    }
  }

  function updateClinicField(event) {
    const { name, value } = event.target
    setClinicForm((current) => ({ ...current, [name]: value }))
  }

  function updateCandidateField(event) {
    const { name, value } = event.target
    setCandidateForm((current) => ({ ...current, [name]: value }))
  }

  async function submitCreateClinic(event) {
    event.preventDefault()
    setCreateError('')
    setCreateBusy(true)
    try {
      if (editingClinicId) await updateClinic(editingClinicId, clinicForm)
      else await createClinic(clinicForm)
      setCreateOpen(false)
      setEditingClinicId(null)
      setClinicForm({ clinic_name: '', contact_name: '', username: '', email: '', password: '', phone: '', address: '', city: '', licence_number: '' })
      pushToast(editingClinicId ? 'Clinic account updated.' : 'Clinic account created. It can use username/password now and Google sign-in with this email.', 'success')
    } catch (error) {
      setCreateError(error.message || 'Could not create the clinic account.')
    } finally {
      setCreateBusy(false)
    }
  }

  async function submitCreateCandidate(event) {
    event.preventDefault()
    setCandidateCreateError('')
    setCandidateCreateBusy(true)
    try {
      const enteredPassword = candidateForm.password
      const created = editingCandidateId
        ? await updateCandidate(editingCandidateId, { ...candidateForm, password: undefined })
        : await createCandidate(candidateForm)
      setCandidateCreateOpen(false)
      setEditingCandidateId(null)
      setCandidateForm({ full_name: '', email: '', password: '', phone: '', specialty: '', location: '' })
      setCandidatePasswordCopied(false)
      if (editingCandidateId) {
        pushToast(`Candidate account updated for ${created.email}.`, 'success')
      } else {
        setCandidateCreated({ name: created.name, email: created.email, password: enteredPassword })
        pushToast(`Candidate account created for ${created.email}.`, 'success')
      }
    } catch (error) {
      setCandidateCreateError(error.message || 'Could not create the candidate account.')
    } finally {
      setCandidateCreateBusy(false)
    }
  }

  function openEditCandidate(item) {
    setOpenId(null)
    setCandidateCreateError('')
    setShowCandidatePassword(false)
    setEditingCandidateId(item.id)
    setCandidateForm({
      full_name: item.name || '', email: item.email || '', password: '', phone: item.phone === '—' ? '' : (item.phone || ''),
      specialty: item.specialty === '—' ? '' : (item.specialty || ''), location: item.location === '—' ? '' : (item.location || ''),
    })
    setCandidateCreateOpen(true)
  }

  async function confirmDeleteCandidate() {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      await deleteCandidate(deleteTarget.id)
      setDeleteTarget(null)
      setOpenId(null)
      pushToast('Candidate account was deleted.', 'success')
    } catch (error) {
      pushToast(error.message || 'Could not delete this candidate account.', 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  function openEditClinic(item) {
    setOpenId(null)
    setCreateError('')
    setShowClinicPassword(false)
    setEditingClinicId(item.id)
    setClinicForm({
      clinic_name: item.name || '', contact_name: item.contact || '', username: item.username || '',
      email: item.email || '', password: '', phone: item.phone === 'â€”' ? '' : (item.phone || ''),
      address: item.address || '', city: item.city === 'â€”' ? '' : (item.city || ''), licence_number: item.licence === 'â€”' ? '' : (item.licence || ''),
    })
    setCreateOpen(true)
  }

  async function confirmDeleteClinic() {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      await deleteClinic(deleteTarget.id)
      setDeleteTarget(null)
      setOpenId(null)
      pushToast('Clinic account and its clinic data were deleted.', 'success')
    } catch (error) {
      pushToast(error.message || 'Could not delete this clinic account.', 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  function openRejectDialog(item) {
    setOpenId(null)
    setVerifyError('')
    const existingReason = item.rejection_reason || ''
    setRejectReason(existingReason)
    setRejectReasonChoice(REJECTION_REASONS.includes(existingReason) ? existingReason : existingReason ? 'Other' : '')
    setRejectingClinic(item)
  }

  async function submitRejection() {
    const reason = rejectReason.trim()
    if (!reason) {
      setVerifyError('Please enter a reason before rejecting this clinic.')
      return
    }
    const saved = await handleVerify(rejectingClinic.id, 'Rejected', reason)
    if (saved) {
      setRejectingClinic(null)
      setRejectReason('')
      setRejectReasonChoice('')
    }
  }

  /* ── Filtered rows ── */
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((item) => {
      if (isClinic && statusFilter !== 'All' && item.status !== statusFilter) return false
      if (!term) return true
      const hay = isClinic
        ? `${item.name} ${item.city} ${item.contact} ${item.email} ${item.licence}`.toLowerCase()
        : `${item.name} ${item.specialty} ${item.email} ${item.location}`.toLowerCase()
      return hay.includes(term)
    })
  }, [rows, query, statusFilter, isClinic])
  const pagination = useTablePagination(visible)

  const title   = isClinic ? 'Clinics' : 'Candidates'
  const verifiedCount = rows.filter((item) => item.status === 'Verified').length
  const pendingCount = rows.filter((item) => item.status === 'Pending').length
  const rejectedCount = rows.filter((item) => item.status === 'Rejected').length
  const selectedItem = openId && !String(openId).startsWith('status-')
    ? rows.find((item) => item.id === openId)
    : null

  return (
    <div className={`dir-page dir-page--artifact dir-page--${type}`}>
      {/* ── Table card ── */}
      <section className="dir-summary" aria-label={`${title} summary`}>
        <article className="dir-summary__card dir-summary__card--orange">
          <span className="dir-summary__label">Total {title.toLowerCase()}</span>
          <strong>{rows.length}</strong>
          <small>All registered profiles</small>
        </article>
        {isClinic && <article className="dir-summary__card dir-summary__card--teal">
          <span className="dir-summary__label">Verified</span>
          <strong>{verifiedCount}</strong>
          <small>Ready in the network</small>
        </article>}
        {isClinic && <article className="dir-summary__card dir-summary__card--violet">
          <span className="dir-summary__label">Needs review</span>
          <strong>{pendingCount}</strong>
          <small>{rejectedCount} rejected · {pendingCount} pending</small>
        </article>}
      </section>

      <div className="dir-card">
        {/* Toolbar */}
        <div className="dir-toolbar">
          <label className="dir-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder={isClinic ? 'Search clinics, cities, contacts…' : 'Search names, specialties…'}
              onChange={(e) => { setQuery(e.target.value); setOpenId(null) }}
            />
          </label>
          {isClinic && <div className="dir-filters" role="group" aria-label="Filter by status">
            {(isClinic
              ? ['All', 'Verified', 'Pending', 'Rejected']
              : ['All', 'Verified', 'Pending']
            ).map((f) => (
              <button
                key={f}
                type="button"
                className={`dir-filter${statusFilter === f ? ' is-active' : ''}`}
                onClick={() => { setStatusFilter(f); setOpenId(null) }}
              >
                {f}
              </button>
            ))}
          </div>}
          <span className="dir-count">{visible.length} {visible.length === 1 ? 'record' : 'records'}</span>
          {isClinic && (
            <button type="button" className="dir-btn dir-btn--primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}>
              <Icon name="plus" size={14} /> Add clinic
            </button>
          )}
          {!isClinic && (
            <button type="button" className="dir-btn dir-btn--primary" onClick={() => { setCandidateCreateError(''); setShowCandidatePassword(false); setCandidateCreateOpen(true) }}>
              <Icon name="plus" size={14} /> Add candidate
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="dir-empty">
            <div className="dir-empty__icon"><Icon name={isClinic ? 'building' : 'users'} size={22} /></div>
            <strong>Loading {title.toLowerCase()}…</strong>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="dir-empty">
            <div className="dir-empty__icon"><Icon name="close" size={22} /></div>
            <strong>Couldn't load {title.toLowerCase()}</strong>
            <span>{error}</span>
            <button type="button" className="dir-btn" onClick={retry} style={{ marginTop: 10 }}>Try again</button>
          </div>
        )}
        {verifyError && (
          <div className="dir-empty" style={{ padding: '12px 18px' }}>
            <span style={{ color: '#c94632', fontSize: '0.85rem' }}>{verifyError}</span>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <>
            <div className="dir-table-wrap">
              <table className="dir-table">
                <thead>
                  <tr>
                    <th className="table-number" scope="col">No.</th>
                    <th>{isClinic ? 'Clinic' : 'Candidate'}</th>
                    <th>Location</th>
                    <th>{isClinic ? 'Primary contact' : 'Specialty'}</th>
                    <th>Status</th>
                          <th>Action</th>
                          {canManageAccounts && <><th>Edit</th><th>Delete</th></>}
                  </tr>
                </thead>
                <tbody>
                  {pagination.pageRows.map((item, index) => {
                    const initials = getInitials(item.name)
                    const color    = avatarColor(item.name)
                    const location = isClinic
                      ? (item.city ? `${item.city}, Kerala` : '—')
                      : (item.location || '—')
                    const contactName  = isClinic ? item.contact : item.specialty
                    const contactEmail = isClinic ? item.email   : item.email

                    return (
                      <Fragment key={item.id}>
                        <tr className={openId === item.id ? 'is-open' : ''}>
                          <td className="table-number">{pagination.start + index + 1}</td>
                          <td>
                            <div className="dir-row-name">
                              <span
                                className="dir-av"
                                style={{ background: color.bg, color: color.fg }}
                              >
                                {initials}
                              </span>
                              <div className="dir-row-name__copy">
                                <strong>{item.name}</strong>
                                <small>Joined {item.joined || '—'}</small>
                              </div>
                            </div>
                          </td>
                          <td className="dir-cell-muted">{location}</td>
                          <td>
                            <div className="dir-contact">
                              <span>{valueOrDash(contactName)}</span>
                              {contactEmail && <small>{contactEmail}</small>}
                            </div>
                          </td>
                          <td style={{ position: 'relative' }}>
                            {isClinic ? (
                              <>
                                <button
                                  type="button"
                                  data-candidate-status-menu
                                  className="dir-btn dir-btn--ghost"
                                  style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                                  disabled={verifyBusyId === item.id}
                                  onClick={(event) => {
                                    if (openId === `status-${item.id}`) {
                                      setOpenId(null)
                                      setClinicStatusMenu(null)
                                      return
                                    }
                                    const rect = event.currentTarget.getBoundingClientRect()
                                    const menuHeight = 112
                                    const top = rect.bottom + 6 + menuHeight > window.innerHeight
                                      ? Math.max(8, rect.top - menuHeight - 6)
                                      : rect.bottom + 6
                                    setClinicStatusMenu({ top, left: rect.left })
                                    setOpenId(`status-${item.id}`)
                                  }}
                                  aria-expanded={openId === `status-${item.id}`}
                                >
                                  <StatusPill status={item.status} />
                                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{verifyBusyId === item.id ? 'Saving…' : '▾'}</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  data-candidate-status-menu
                                  className="dir-btn dir-btn--ghost"
                                  style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                                  disabled={verifyBusyId === item.id}
                                  onClick={(event) => {
                                    if (openId === `status-${item.id}`) {
                                      setOpenId(null)
                                      setCandidateStatusMenu(null)
                                      return
                                    }
                                    const rect = event.currentTarget.getBoundingClientRect()
                                    const menuHeight = 112
                                    const top = rect.bottom + 6 + menuHeight > window.innerHeight
                                      ? Math.max(8, rect.top - menuHeight - 6)
                                      : rect.bottom + 6
                                    setCandidateStatusMenu({ top, left: rect.left })
                                    setOpenId(`status-${item.id}`)
                                  }}
                                  aria-expanded={openId === `status-${item.id}`}
                                >
                                  <StatusPill status={item.status} />
                                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{verifyBusyId === item.id ? 'Saving…' : '⌄'}</span>
                                </button>
                              </>
                            )}
                          </td>
                          <td>
                            <div className="dir-action-group">
                            <button
                              type="button"
                              className="dir-btn"
                              aria-expanded={openId === item.id}
                              onClick={() => setOpenId(openId === item.id ? null : item.id)}
                            >
                              {openId === item.id ? 'Hide' : 'Details'}
                            </button>
                            </div>
                          </td>
                          {canManageAccounts && <>
                            <td>{item.operations_managed && <button type="button" className="dir-btn dir-btn--ghost dir-btn--icon-action" onClick={() => isClinic ? openEditClinic(item) : openEditCandidate(item)} aria-label={`Edit ${item.name}`} title={`Edit ${isClinic ? 'clinic' : 'candidate'}`}><Icon name="edit" size={14} /></button>}</td>
                            <td>{item.operations_managed && <button type="button" className="dir-btn dir-btn--danger dir-btn--icon-action" onClick={() => setDeleteTarget({ ...item, entityType: isClinic ? 'clinic' : 'candidate' })} aria-label={`Delete ${item.name}`} title={`Delete ${isClinic ? 'clinic' : 'candidate'}`}><Icon name="trash" size={14} /></button>}</td>
                          </>}
                        </tr>

                        {/* Detail panel */}
                        {false && openId === item.id && (
                          <tr className="dir-detail-row">
                            <td colSpan={8}>
                              <div className="dir-detail">
                                <div className="dir-detail__head">
                                  <div className="dir-row-name">
                                    <span className="dir-av" style={{ background: color.bg, color: color.fg }}>
                                      {initials}
                                    </span>
                                    <div className="dir-row-name__copy">
                                      <strong>{item.name}</strong>
                                      <small>{valueOrDash(item.email)}</small>
                                    </div>
                                  </div>
                                  <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setOpenId(null)}>
                                    Close
                                  </button>
                                </div>

                                {isClinic ? (
                                  <dl className="dir-dl">
                                    <div><dt>Clinic name</dt><dd>{valueOrDash(item.name)}</dd></div>
                                    <div><dt>Primary contact</dt><dd>{valueOrDash(item.contact)}</dd></div>
                                    <div><dt>Work email</dt><dd>{valueOrDash(item.email)}</dd></div>
                                    <div><dt>Mobile</dt><dd>{valueOrDash(item.phone)}</dd></div>
                                    <div><dt>City</dt><dd>{valueOrDash(item.city)}</dd></div>
                                    <div><dt>Licence no.</dt><dd>{valueOrDash(item.licence)}</dd></div>
                                    <div><dt>Username</dt><dd>{valueOrDash(item.username)}</dd></div>
                                  </dl>
                                ) : (
                                  <>
                                    <dl className="dir-dl">
                                      <div><dt>Phone</dt><dd>{valueOrDash(item.phone)}</dd></div>
                                      <div><dt>Location</dt><dd>{valueOrDash(item.location)}</dd></div>
                                      <div><dt>Experience</dt><dd>{item.experience ? `${item.experience} yrs` : '—'}</dd></div>
                                      <div><dt>Education</dt><dd>{valueOrDash(item.education)}</dd></div>
                                      <div><dt>Skills</dt><dd>{valueOrDash(item.skills)}</dd></div>
                                      <div><dt>Summary</dt><dd>{valueOrDash(item.summary)}</dd></div>
                                      <div><dt>Profile</dt><dd>{item.details_confirmed ? 'Confirmed' : 'Awaiting review'}</dd></div>
                                    </dl>
                                    {item.resume_url && (
                                      <div className="dir-cv">
                                        <div className="dir-cv__head">
                                          <div>
                                            <strong>CV file</strong>
                                            <small>{valueOrDash(item.resume_name)}</small>
                                          </div>
                                          <a className="dir-btn" href={cvHref(item.resume_url)}>
                                            Open CV <Icon name="arrow" size={12} />
                                          </a>
                                        </div>
                                        {/\.pdf(?:$|\?)/i.test(item.resume_name || '') ? (
                                          <iframe className="dir-cv__frame" src={cvHref(item.resume_url)} title={`CV — ${item.name}`} />
                                        ) : (
                                          <div className="dir-cv__nofile">
                                            <Icon name="file" size={18} />
                                            <span>Open the file to preview non-PDF CVs.</span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {candidateStatusMenu && openId?.startsWith('status-') && createPortal((
              <div data-candidate-status-menu style={{ position: 'fixed', top: candidateStatusMenu.top, left: candidateStatusMenu.left, zIndex: 1000, minWidth: 180, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 8px 24px rgba(15,23,42,0.16)', padding: 6, display: 'grid', gap: 4 }}>
                <button type="button" className="dir-btn" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => handleCandidateVerify(Number(openId.replace('status-', '')), 'Verified')}>Verify candidate</button>
                <button type="button" className="dir-btn dir-btn--ghost" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => handleCandidateVerify(Number(openId.replace('status-', '')), 'Rejected')}>Reject candidate</button>
                <button type="button" className="dir-btn dir-btn--ghost" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => handleCandidateVerify(Number(openId.replace('status-', '')), 'Pending')}>Set pending</button>
              </div>
            ), document.body)}
            {clinicStatusMenu && openId?.startsWith('status-') && createPortal((
              <div data-candidate-status-menu style={{ position: 'fixed', top: clinicStatusMenu.top, left: clinicStatusMenu.left, zIndex: 1000, minWidth: 180, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 8px 24px rgba(15,23,42,0.16)', padding: 6, display: 'grid', gap: 4 }}>
                <button type="button" className="dir-btn" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => handleVerify(Number(openId.replace('status-', '')), 'Verified')}>Verify</button>
                <button type="button" className="dir-btn dir-btn--ghost" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => openRejectDialog(rows.find((row) => row.id === Number(openId.replace('status-', ''))))}>Reject</button>
                <button type="button" className="dir-btn dir-btn--ghost" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => handleVerify(Number(openId.replace('status-', '')), 'Pending')}>Set pending</button>
              </div>
            ), document.body)}

            {visible.length === 0 && (
              <div className="dir-empty">
                <div className="dir-empty__icon"><Icon name="search" size={20} /></div>
                <strong>Nothing matched</strong>
                <span>Try adjusting your search or filter.</span>
              </div>
            )}

            <div className="dir-foot">
              <TablePagination pagination={pagination} itemLabel={title.toLowerCase()} />
            </div>
          </>
        )}
      </div>

      {selectedItem && (
        <div className="dir-modal" role="presentation" onClick={() => setOpenId(null)}>
          <div
            className="dir-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="directory-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dir-detail__head">
              <div className="dir-row-name">
                <span
                  className="dir-av"
                  style={{ background: avatarColor(selectedItem.name).bg, color: avatarColor(selectedItem.name).fg }}
                >
                  {getInitials(selectedItem.name)}
                </span>
                <div className="dir-row-name__copy">
                  <strong id="directory-detail-title">{selectedItem.name}</strong>
                  <small>{valueOrDash(selectedItem.email)}</small>
                </div>
              </div>
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setOpenId(null)}>
                Close
              </button>
            </div>

            {isClinic ? (
              <>
                <dl className="dir-dl">
                <div><dt>Clinic name</dt><dd>{valueOrDash(selectedItem.name)}</dd></div>
                <div><dt>Primary contact</dt><dd>{valueOrDash(selectedItem.contact)}</dd></div>
                <div><dt>Work email</dt><dd>{valueOrDash(selectedItem.email)}</dd></div>
                <div><dt>Mobile</dt><dd>{valueOrDash(selectedItem.phone)}</dd></div>
                <div><dt>City</dt><dd>{valueOrDash(selectedItem.city)}</dd></div>
                <div><dt>Licence no.</dt><dd>{valueOrDash(selectedItem.licence)}</dd></div>
                <div><dt>Username</dt><dd>{valueOrDash(selectedItem.username)}</dd></div>
                  <div><dt>Last login</dt><dd>{formatLoginTime(selectedItem.last_login)}</dd></div>
                </dl>
                {selectedItem.documents?.length > 0 && (
                  <div className="dir-modal-documents">
                    <strong>Verification documents</strong>
                    <div className="dir-document-grid">
                      {selectedItem.documents.map((document) => (
                        <button
                          type="button"
                          className="dir-document-card"
                          key={document.id}
                          onClick={() => setPreviewDocument(document)}
                        >
                          <span className="dir-document-card__icon"><Icon name="file" size={17} /></span>
                          <span className="dir-document-card__copy"><strong>{document.name}</strong><small>Click to preview</small></span>
                          <Icon name="arrow" size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {selectedItem.operations_managed && <div className="dir-modal__actions">
                  <button type="button" className="dir-btn dir-btn--ghost" onClick={() => openEditClinic(selectedItem)}><Icon name="edit" size={14} /> Edit clinic</button>
                  <button type="button" className="dir-btn dir-btn--danger" onClick={() => setDeleteTarget(selectedItem)}><Icon name="trash" size={14} /> Delete clinic account</button>
                </div>}
              </>
            ) : (
              <>
                <dl className="dir-dl">
                  <div><dt>Phone</dt><dd>{valueOrDash(selectedItem.phone)}</dd></div>
                  <div><dt>Location</dt><dd>{valueOrDash(selectedItem.location)}</dd></div>
                  <div><dt>Experience</dt><dd>{selectedItem.experience ? `${selectedItem.experience} yrs` : 'â€”'}</dd></div>
                  <div><dt>Education</dt><dd>{valueOrDash(selectedItem.education)}</dd></div>
                  <div><dt>Skills</dt><dd>{valueOrDash(selectedItem.skills)}</dd></div>
                  <div><dt>Summary</dt><dd>{valueOrDash(selectedItem.summary)}</dd></div>
                  <div><dt>Profile</dt><dd>{selectedItem.details_confirmed ? 'Confirmed' : 'Awaiting review'}</dd></div>
                </dl>
                {selectedItem.resume_url && (
                  <div className="dir-cv">
                    <div className="dir-cv__head">
                      <div>
                        <strong>CV file</strong>
                        <small>{valueOrDash(selectedItem.resume_name)}</small>
                      </div>
                      <a className="dir-btn" href={cvHref(selectedItem.resume_url)}>
                        Open CV <Icon name="arrow" size={12} />
                      </a>
                    </div>
                    {/\.pdf(?:$|\?)/i.test(selectedItem.resume_name || '') ? (
                      <iframe className="dir-cv__frame" src={cvHref(selectedItem.resume_url)} title={`CV â€” ${selectedItem.name}`} />
                    ) : (
                      <div className="dir-cv__nofile">
                        <Icon name="file" size={18} />
                        <span>Open the file to preview non-PDF CVs.</span>
                      </div>
                    )}
                  </div>
                )}
                {selectedItem.operations_managed && <div className="dir-modal__actions">
                  <button type="button" className="dir-btn dir-btn--ghost" onClick={() => openEditCandidate(selectedItem)}><Icon name="edit" size={14} /> Edit candidate</button>
                  <button type="button" className="dir-btn dir-btn--danger" onClick={() => setDeleteTarget({ ...selectedItem, entityType: 'candidate' })}><Icon name="trash" size={14} /> Delete candidate account</button>
                </div>}
              </>
            )}
          </div>
        </div>
      )}

      {createOpen && (
        <div className="dir-modal" role="presentation">
          <form className="dir-modal__dialog dir-create-dialog" role="dialog" aria-modal="true" onSubmit={submitCreateClinic} onClick={(event) => event.stopPropagation()}>
            <div className="dir-detail__head">
              <div><span className="dir-modal__eyebrow">Operations access</span><h2 className="dir-modal__title">{editingClinicId ? 'Edit clinic account' : 'Add clinic account'}</h2></div>
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => { setCreateOpen(false); setEditingClinicId(null) }} disabled={createBusy}>Close</button>
            </div>
            <p className="dir-modal__copy">{editingClinicId ? 'Update the clinic details or leave the password blank to keep the current password.' : 'Create one clinic login. The email can later be linked to Google sign-in, while the username and password work immediately.'}</p>
            <div className="dir-create-grid">
              {[['clinic_name', 'Clinic name', true], ['contact_name', 'Contact person', false], ['email', 'Google / email address', true], ['password', 'Temporary password', true], ['phone', 'Mobile number', false], ['city', 'City', false], ['licence_number', 'Licence number', false]].map(([name, label, required]) => (
                <label key={name} className={name === 'address' ? 'dir-create-field dir-create-field--wide' : 'dir-create-field'}>
                  <span>{label}{required && !(editingClinicId && name === 'password') ? ' *' : ''}</span>
                  <span className={name === 'password' ? 'dir-password-control' : undefined}>
                    <input name={name} type={name === 'password' && !showClinicPassword ? 'password' : 'text'} value={clinicForm[name]} onChange={updateClinicField} required={required && !(editingClinicId && name === 'password')} minLength={name === 'password' && clinicForm[name] ? 8 : undefined} autoComplete={name === 'password' ? 'new-password' : 'off'} disabled={editingClinicId && name === 'email'} aria-disabled={editingClinicId && name === 'email'} title={editingClinicId && name === 'email' ? 'Google/email address cannot be changed after creation.' : undefined} />
                    {name === 'password' && (
                      <button
                        type="button"
                        className="dir-password-toggle"
                        onClick={() => setShowClinicPassword((visible) => !visible)}
                        aria-label={showClinicPassword ? 'Hide temporary password' : 'Show temporary password'}
                        title={showClinicPassword ? 'Hide password' : 'Show password'}
                      >
                        <Icon name={showClinicPassword ? 'eye-off' : 'eye'} size={16} />
                      </button>
                    )}
                  </span>
                </label>
              ))}
              <label className="dir-create-field dir-create-field--wide"><span>Company address</span><input name="address" value={clinicForm.address} onChange={updateClinicField} /></label>
            </div>
            {createError && <p className="dir-reject-error" role="alert">{createError}</p>}
            <div className="dir-reject-actions"><button type="button" className="dir-btn dir-btn--ghost" onClick={() => { setCreateOpen(false); setEditingClinicId(null) }} disabled={createBusy}>Cancel</button><button type="submit" className="dir-btn dir-btn--primary" disabled={createBusy}>{createBusy ? 'Saving…' : editingClinicId ? 'Save changes' : 'Create clinic'}</button></div>
          </form>
        </div>
      )}

      {candidateCreateOpen && (
        <div className="dir-modal" role="presentation">
          <form className="dir-modal__dialog dir-create-dialog" role="dialog" aria-modal="true" onSubmit={submitCreateCandidate} onClick={(event) => event.stopPropagation()}>
            <div className="dir-detail__head">
              <div><span className="dir-modal__eyebrow">Operations access</span><h2 className="dir-modal__title">{editingCandidateId ? 'Edit candidate account' : 'Add candidate account'}</h2></div>
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setCandidateCreateOpen(false)} disabled={candidateCreateBusy}>Close</button>
            </div>
            <p className="dir-modal__copy">{editingCandidateId ? 'Update the candidate profile details.' : 'Create a candidate login manually. They can sign in with this email and password, or choose Continue with Google using this exact email address.'}</p>
            <div className="dir-create-grid">
              {[
                ['full_name', 'Full name', 'text', true],
                ['email', 'Email address', 'email', true],
                ['password', editingCandidateId ? 'New password (optional)' : 'Temporary password', 'password', !editingCandidateId],
                ['phone', 'Mobile number', 'tel', false],
                ['specialty', 'Specialty', 'text', false],
                ['location', 'City / location', 'text', false],
              ].map(([name, label, type, required]) => (
                <label key={name} className={`dir-create-field${editingCandidateId && name === 'email' ? ' dir-create-field--readonly' : ''}`}>
                  <span>{label}{required ? ' *' : ''}</span>
                  <span className={name === 'password' ? 'dir-password-control' : undefined}>
                    <input name={name} type={name === 'password' && !showCandidatePassword ? 'password' : type} value={candidateForm[name]} onChange={updateCandidateField} required={required} readOnly={Boolean(editingCandidateId && name === 'email')} minLength={name === 'password' ? 8 : undefined} autoComplete={name === 'password' ? 'new-password' : name === 'email' ? 'email' : 'off'} />
                    {name === 'password' && (
                      <button
                        type="button"
                        className="dir-password-toggle"
                        onClick={() => setShowCandidatePassword((visible) => !visible)}
                        aria-label={showCandidatePassword ? 'Hide temporary password' : 'Show temporary password'}
                        title={showCandidatePassword ? 'Hide password' : 'Show password'}
                      >
                        <Icon name={showCandidatePassword ? 'eye-off' : 'eye'} size={16} />
                      </button>
                    )}
                  </span>
                </label>
              ))}
            </div>
            {candidateCreateError && <p className="dir-reject-error" role="alert">{candidateCreateError}</p>}
            <div className="dir-reject-actions"><button type="button" className="dir-btn dir-btn--ghost" onClick={() => { setCandidateCreateOpen(false); setEditingCandidateId(null) }} disabled={candidateCreateBusy}>Cancel</button><button type="submit" className="dir-btn dir-btn--primary" disabled={candidateCreateBusy}>{candidateCreateBusy ? 'Saving…' : editingCandidateId ? 'Save changes' : 'Create candidate'}</button></div>
          </form>
        </div>
      )}

      {candidateCreated && (
        <div className="dir-modal" role="presentation">
          <div className="dir-modal__dialog dir-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="candidate-created-title" onClick={(event) => event.stopPropagation()}>
            <span className="dir-modal__eyebrow">Account created</span>
            <h2 id="candidate-created-title" className="dir-modal__title">Candidate login details</h2>
            <p className="dir-modal__copy">Share these exact credentials with {candidateCreated.name || 'the candidate'}. They can also choose Continue with Google using the same email address shown below.</p>
            <div className="dir-credentials">
              <div><span>Email address</span><strong>{candidateCreated.email}</strong></div>
              <div><span>Password</span><code>{candidateCreated.password}</code></div>
            </div>
            <p className="dir-modal__copy dir-modal__copy--muted">For security, this password will not be shown again after closing this message.</p>
            <div className="dir-reject-actions">
              <button
                type="button"
                className="dir-btn dir-btn--ghost"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`Email: ${candidateCreated.email}\nPassword: ${candidateCreated.password}`)
                    setCandidatePasswordCopied(true)
                  } catch {
                    setCandidatePasswordCopied(false)
                  }
                }}
              >
                <Icon name="copy" size={14} /> {candidatePasswordCopied ? 'Copied' : 'Copy credentials'}
              </button>
              <button type="button" className="dir-btn dir-btn--primary" onClick={() => { setCandidateCreated(null); setCandidatePasswordCopied(false) }}>Done</button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="dir-modal" role="presentation" onClick={() => !deleteBusy && setDeleteTarget(null)}>
          <div className="dir-modal__dialog dir-confirm-dialog" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <span className="dir-modal__eyebrow dir-modal__eyebrow--danger">Permanent action</span>
            <h2 className="dir-modal__title">Delete {deleteTarget.name}?</h2>
            <p className="dir-modal__copy">This removes the {deleteTarget.entityType || 'clinic'} login, profile, and related data. AURUM superuser accounts are protected and are not affected.</p>
            <div className="dir-reject-actions"><button type="button" className="dir-btn dir-btn--ghost" onClick={() => setDeleteTarget(null)} disabled={deleteBusy}>Keep {deleteTarget.entityType || 'clinic'}</button><button type="button" className="dir-btn dir-btn--danger" onClick={deleteTarget.entityType === 'candidate' ? confirmDeleteCandidate : confirmDeleteClinic} disabled={deleteBusy}>{deleteBusy ? 'Deleting…' : 'Delete permanently'}</button></div>
          </div>
        </div>
      )}

      {previewDocument && (
        <div className="dir-document-preview" role="presentation" onClick={() => setPreviewDocument(null)}>
          <div
            className="dir-document-preview__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="directory-document-preview-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="dir-document-preview__head">
              <div>
                <span className="dir-modal__eyebrow">Verification document</span>
                <h2 id="directory-document-preview-title">{previewDocument.name}</h2>
              </div>
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setPreviewDocument(null)}>Close</button>
            </header>
            <div className="dir-document-preview__body">
              {previewError ? (
                <div className="dir-document-preview__unsupported"><Icon name="shield" size={30} /><strong>{previewError}</strong><span>Use the open file action below to try again.</span></div>
              ) : !previewSource ? (
                <div className="dir-document-preview__unsupported"><Icon name="loader" size={30} /><span>Loading document…</span></div>
              ) : /\.(?:png|jpe?g|gif|webp|svg)(?:$|\?)/i.test(previewDocument.name || previewDocument.url || '') ? (
                <img src={previewSource} alt={previewDocument.name} />
              ) : /\.pdf(?:$|\?)/i.test(previewDocument.name || previewDocument.url || '') ? (
                <iframe src={previewSource} title={previewDocument.name} />
              ) : (
                <div className="dir-document-preview__unsupported">
                  <Icon name="file" size={30} />
                  <strong>Preview unavailable</strong>
                  <span>Open this file in a new browser tab to view it.</span>
                </div>
              )}
            </div>
            <footer className="dir-document-preview__foot">
              <a className="dir-btn" href={previewDocument.url}>Open file <Icon name="arrow" size={12} /></a>
            </footer>
          </div>
        </div>
      )}

      {rejectingClinic && (
        <div className="dir-modal" role="presentation" onClick={() => setRejectingClinic(null)}>
          <div
            className="dir-modal__dialog dir-reject-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-clinic-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dir-detail__head">
              <div>
                <span className="dir-modal__eyebrow">Verification decision</span>
                <h2 id="reject-clinic-title" className="dir-modal__title">Reject {rejectingClinic.name}?</h2>
              </div>
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setRejectingClinic(null)}>Close</button>
            </div>
            <p className="dir-modal__copy">Add a clear reason so the clinic knows what needs to be corrected before requesting verification again.</p>
            <label className="dir-reject-field">
              <span>Choose a rejection reason</span>
              <select
                value={rejectReasonChoice}
                onChange={(event) => {
                  const choice = event.target.value
                  setRejectReasonChoice(choice)
                  setRejectReason(choice === 'Other' ? '' : choice)
                  setVerifyError('')
                }}
              >
                <option value="">Select a reason</option>
                {REJECTION_REASONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
              </select>
            </label>
            {rejectReasonChoice === 'Other' && (
              <label className="dir-reject-field dir-reject-field--custom">
                <span>Custom reason</span>
                <textarea
                  value={rejectReason}
                  onChange={(event) => { setRejectReason(event.target.value); setVerifyError('') }}
                  placeholder="Enter the reason for rejection."
                  maxLength={1000}
                  rows={4}
                  autoFocus
                />
                <small>{rejectReason.length}/1000</small>
              </label>
            )}
            {verifyError && <p className="dir-reject-error" role="alert">{verifyError}</p>}
            <div className="dir-reject-actions">
              <button type="button" className="dir-btn dir-btn--ghost" onClick={() => setRejectingClinic(null)}>Cancel</button>
              <button type="button" className="dir-btn dir-btn--danger" onClick={submitRejection} disabled={verifyBusyId === rejectingClinic.id}>
                {verifyBusyId === rejectingClinic.id ? 'Saving…' : 'Reject clinic'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
