import { useCallback, useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import Icon from '../../components/ui/Icon'
import { applicationsApi, vacanciesApi } from '../../api'
import { readSession } from '../../lib/session'
import VacancyForm from './VacancyForm'
import { useToast } from '../../components/ui/Toast.jsx'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import { request } from '../../api/client'

const MATCH_STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'this', 'that', 'your', 'our', 'role', 'job',
  'years', 'year', 'experience', 'will', 'have', 'has', 'are', 'you', 'clinic',
])

function matchKeywords(value) {
  return [...new Set(
    String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9+#.]+/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !MATCH_STOP_WORDS.has(word) && !/^\d+$/.test(word)),
  )]
}

function formatExpiryDate(value) {
  if (!value) return 'No expiry'
  const [year, month, day] = String(value).split('-').map(Number)
  const date = year && month && day ? new Date(year, month - 1, day) : new Date(value)
  return Number.isNaN(date.getTime())
    ? 'No expiry'
    : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function scoreApplication(vacancy, application) {
  const requiredKeywords = matchKeywords(`${vacancy.title} ${vacancy.specialty} ${vacancy.description}`)
  const candidateText = `${application.specialty} ${application.education} ${application.skills} ${application.summary}`.toLowerCase()
  const matchedKeywords = requiredKeywords.filter((keyword) => candidateText.includes(keyword))
  const missingKeywords = requiredKeywords.filter((keyword) => !matchedKeywords.includes(keyword))
  const keywordScore = requiredKeywords.length ? (matchedKeywords.length / requiredKeywords.length) * 100 : 0
  const roleScore = application.specialty && vacancy.specialty
    && (application.specialty.toLowerCase().includes(vacancy.specialty.toLowerCase())
      || vacancy.specialty.toLowerCase().includes(application.specialty.toLowerCase())) ? 100 : 0
  const requiredExperience = Number(vacancy.experience_years) || 0
  const candidateExperience = Number(application.experience_years) || 0
  const experienceScore = requiredExperience === 0
    ? 100
    : Math.min(100, (candidateExperience / requiredExperience) * 100)

  return {
    ...application,
    matchedKeywords,
    missingKeywords,
    score: Math.round(keywordScore * 0.7 + roleScore * 0.2 + experienceScore * 0.1),
    roleMatched: roleScore === 100,
    experienceMatched: candidateExperience >= requiredExperience,
  }
}

export default function ClinicVacancies() {
  const { pushToast } = useToast()
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [qrOpen, setQrOpen] = useState(false)
  const [qrEnabled, setQrEnabled] = useState(true)
  const [qrLoading, setQrLoading] = useState(false)
  const [matchingVacancy, setMatchingVacancy] = useState(null)
  const [deletingVacancy, setDeletingVacancy] = useState(null)
  const [matchApplications, setMatchApplications] = useState([])
  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState('')
  const [minimumMatch, setMinimumMatch] = useState(50)

  // Get clinic profile ID from session (user.profile.id is the clinic profile ID)
  const session = readSession()
  const clinicProfileId = session?.user?.profile?.id
  const applyUrl = clinicProfileId ? `${window.location.origin}/apply/clinic/${clinicProfileId}` : ''

  // Fetch QR enabled status from backend
  useEffect(() => {
    if (!clinicProfileId || !session?.token) return
    async function fetchQrStatus() {
      try {
        const response = await request(`/api/clinic/profile/`, { token: session.token })
        if (response?.qr_enabled !== undefined) {
          setQrEnabled(response.qr_enabled)
        }
      } catch (err) {
        console.warn('Could not fetch QR status:', err)
      }
    }
    fetchQrStatus()
  }, [clinicProfileId, session?.token])

  const toggleQr = async () => {
    if (!clinicProfileId || !session?.token) return
    setQrLoading(true)
    try {
      const newValue = !qrEnabled
      await request(`/api/clinic/profile/`, {
        method: 'PATCH',
        token: session.token,
        body: { qr_enabled: newValue },
      })
      setQrEnabled(newValue)
      pushToast(newValue ? 'QR code enabled' : 'QR code disabled', 'success')
    } catch (err) {
      pushToast('Failed to update QR setting', 'error')
    } finally {
      setQrLoading(false)
    }
  }

  const refresh = useCallback(async () => {
    const session = readSession()
    if (!session?.token) {
      setVacancies([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      setVacancies(await vacanciesApi.listMine(session.token))
    } catch (requestError) {
      setError(requestError.message || 'Could not load your vacancies.')
      setVacancies([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!formOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [formOpen])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (vacancy) => {
    setEditing(vacancy)
    setFormOpen(true)
  }

  const openMatchPanel = async (vacancy) => {
    const activeSession = readSession()
    setMatchingVacancy(vacancy)
    setMatchApplications([])
    setMatchError('')
    setMatchLoading(true)
    try {
      const applications = await applicationsApi.listClinic(activeSession?.token)
      setMatchApplications(applications.filter((application) => application.vacancy_id === vacancy.id))
    } catch (requestError) {
      setMatchError(requestError.message || 'Could not load candidate CVs.')
    } finally {
      setMatchLoading(false)
    }
  }

  const scoredApplications = useMemo(() => {
    if (!matchingVacancy) return []
    return matchApplications
      .map((application) => scoreApplication(matchingVacancy, application))
      .sort((a, b) => b.score - a.score)
      .filter((application) => application.score >= minimumMatch)
  }, [matchingVacancy, matchApplications, minimumMatch])

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setError('')
  }

  const save = async (values) => {
    const session = readSession()
    if (!session?.token) return
    setBusy(true)
    setError('')
    try {
      if (editing) {
        await vacanciesApi.update(session.token, editing.id, values)
        pushToast('Vacancy updated successfully.', 'info')
      } else {
        await vacanciesApi.create(session.token, values)
        pushToast('Vacancy created successfully.', 'success')
      }
      closeForm()
      await refresh()
    } catch (requestError) {
      const msg = requestError.message || 'Could not save the vacancy.'
      setError(msg)
      pushToast(msg, 'error')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (vacancy) => {
    const session = readSession()
    if (!session?.token) return
    setBusy(true)
    setError('')
    try {
      await vacanciesApi.remove(session.token, vacancy.id)
      pushToast('Vacancy deleted successfully.', 'warning')
      await refresh()
    } catch (requestError) {
      const msg = requestError.message || 'Could not delete the vacancy.'
      setError(msg)
      pushToast(msg, 'error')
    } finally {
      setBusy(false)
      setDeletingVacancy(null)
    }
  }

  const publishedCount = vacancies.filter((item) => item.status === 'Published').length
  const draftCount = vacancies.filter((item) => item.status === 'Draft').length

  const statusCounts = useMemo(() => ({
    All: vacancies.length,
    Published: publishedCount,
    Draft: draftCount,
    Closed: vacancies.filter((item) => item.status === 'Closed').length,
  }), [vacancies, publishedCount, draftCount])

  const visibleVacancies = useMemo(() => {
    const term = query.trim().toLowerCase()
    return vacancies.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (!term) return true
      return `${item.title} ${item.specialty} ${item.city} ${item.clinic || ''}`
        .toLowerCase()
        .includes(term)
    })
  }, [vacancies, query, statusFilter])
  const pagination = useTablePagination(visibleVacancies)

  return (
    <section className="vacancy-panel">
      {formOpen && (
        <div className="vacancy-drawer-backdrop" onMouseDown={closeForm}>
          <aside
            className="vacancy-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={editing ? 'Edit vacancy' : 'Create vacancy'}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> {editing ? 'Editing role' : 'New role'}</span>
                <h3>{editing ? editing.title : 'Create vacancy'}</h3>
              </div>
              <button type="button" className="vacancy-drawer__close" onClick={closeForm} aria-label="Close">
                <Icon name="close" size={18} />
              </button>
            </header>
            <VacancyForm
              initial={editing}
              onSubmit={save}
              onCancel={closeForm}
              busy={busy}
              error={error}
              compact
            />
          </aside>
        </div>
      )}

      {matchingVacancy && !formOpen && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setMatchingVacancy(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--match"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vacancy-match-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Candidate matching</span>
                <h3 id="vacancy-match-title">{matchingVacancy.title}</h3>
                <p>{matchingVacancy.specialty} · {matchingVacancy.experience_years}+ years experience</p>
              </div>
              <button type="button" className="vacancy-drawer__close" onClick={() => setMatchingVacancy(null)} aria-label="Close candidate matching">
                <Icon name="close" size={18} />
              </button>
            </header>

            <section className="vacancy-match-settings" aria-label="Candidate match settings">
              <div className="vacancy-match-settings__label">
                <strong>Minimum resume match</strong>
                <output>{minimumMatch}%</output>
              </div>
              <input
                className="vacancy-match-range"
                type="range"
                min="0"
                max="100"
                step="5"
                value={minimumMatch}
                onChange={(event) => setMinimumMatch(Number(event.target.value))}
                aria-label="Minimum resume match percentage"
              />
              <div className="vacancy-match-range__scale"><span>0%</span><span>100%</span></div>
              <p>Matches compare the role, specialty, description keywords, skills, education and experience.</p>
            </section>

            {matchError && <p className="auth__error" role="alert">{matchError}</p>}
            {matchLoading ? (
              <div className="vacancy-match-empty"><Icon name="refresh" size={20} /><span>Checking available CVs…</span></div>
            ) : scoredApplications.length === 0 ? (
              <div className="vacancy-match-empty">
                <Icon name="users" size={24} />
                <strong>No candidates at {minimumMatch}% or above</strong>
                <span>Lower the minimum match to see more shared CVs.</span>
              </div>
            ) : (
              <div className="vacancy-match-list">
                <div className="vacancy-match-list__summary">{scoredApplications.length} candidate{scoredApplications.length === 1 ? '' : 's'} match this role</div>
                {scoredApplications.map((application) => (
                  <article className="vacancy-match-card" key={application.id}>
                    <div className="vacancy-match-card__head">
                      <div>
                        <strong>{application.full_name}</strong>
                        <small>{application.specialty || 'Specialty not specified'} · {application.experience_years || 0} yrs · {application.location || 'Location not specified'}</small>
                      </div>
                      <span className="vacancy-match-score">{application.score}%</span>
                    </div>
                    <div className="vacancy-match-card__checks">
                      <span className={application.roleMatched ? 'is-matched' : ''}><Icon name={application.roleMatched ? 'check' : 'alert'} size={12} /> Role</span>
                      <span className={application.experienceMatched ? 'is-matched' : ''}><Icon name={application.experienceMatched ? 'check' : 'alert'} size={12} /> Experience</span>
                      <span className={application.cv_url ? 'is-matched' : ''}><Icon name={application.cv_url ? 'check' : 'alert'} size={12} /> CV available</span>
                    </div>
                    <div className="vacancy-match-keywords">
                      <span className="vacancy-match-keywords__label">Keyword comparison</span>
                      <div>
                        {application.matchedKeywords.slice(0, 8).map((keyword) => <span className="is-matched" key={`matched-${keyword}`}><Icon name="check" size={11} /> {keyword}</span>)}
                        {application.missingKeywords.slice(0, 4).map((keyword) => <span key={`missing-${keyword}`}>{keyword}</span>)}
                      </div>
                    </div>
                    <div className="vacancy-match-card__actions">
                      {application.cv_url ? <a className="btn btn--ghost btn--sm" href={application.cv_url} target="_blank" rel="noreferrer"><Icon name="file" size={13} /> View CV</a> : <span className="vacancy-match-no-cv">No CV uploaded</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {deletingVacancy && (
        <div className="vacancy-confirm-backdrop" role="presentation" onMouseDown={() => !busy && setDeletingVacancy(null)}>
          <section
            className="vacancy-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-vacancy-title"
            aria-describedby="delete-vacancy-copy"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="vacancy-confirm-dialog__icon"><Icon name="alert" size={22} /></div>
            <h3 id="delete-vacancy-title">Delete this vacancy?</h3>
            <p id="delete-vacancy-copy">
              <strong>{deletingVacancy.title}</strong> will be permanently removed. This action cannot be undone.
            </p>
            <div className="vacancy-confirm-dialog__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeletingVacancy(null)} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn--danger btn--sm" onClick={() => remove(deletingVacancy)} disabled={busy}>
                {busy ? 'Deleting…' : 'Delete vacancy'}
              </button>
            </div>
          </section>
        </div>
      )}

      {!formOpen && (
        <div className="vacancy-toolbar">
          <div className="vacancy-toolbar__title">
            <h2>Vacancies</h2>
            <p>
              {vacancies.length} {vacancies.length === 1 ? 'role' : 'roles'}
              {publishedCount ? ` · ${publishedCount} published` : ''}
            </p>
            <span className="vacancy-toolbar__hint"><Icon name="target" size={12} /> Select “Match CVs” on any role to find suitable candidates</span>
          </div>
          <button type="button" className="btn btn--brand btn--sm" onClick={openCreate}>
            <Icon name="plus" size={15} />
            Create vacancy
          </button>
        </div>
      )}

      {/* Direct apply QR — compact card */}
      {clinicProfileId && !formOpen && (
        <section className="vacancy-qr-section">
          <div className="vacancy-qr-card">
            <div className="vacancy-qr__bar">
              <div className="vacancy-qr__lead">
                <span className="vacancy-qr__dot" />
                <div className="vacancy-qr__lead-text">
                  <strong>Direct apply QR</strong>
                  <small>Candidates scan to apply — no account needed.</small>
                </div>
              </div>
              <div className="vacancy-qr__bar-actions">
                <label className="qr-toggle">
                  <input
                    type="checkbox"
                    checked={qrEnabled}
                    onChange={toggleQr}
                    disabled={qrLoading}
                    aria-label="Enable or disable the direct-apply QR code"
                  />
                  <span className="qr-toggle__slider" />
                  <span className="qr-toggle__label">{qrEnabled ? 'Enabled' : 'Disabled'}</span>
                </label>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setQrOpen(!qrOpen)}
                  aria-expanded={qrOpen}
                  aria-controls="qr-content"
                  disabled={!qrEnabled}
                >
                  {qrOpen ? 'Hide' : 'Show'} QR
                  <Icon name={qrOpen ? 'eye-off' : 'eye'} size={14} />
                </button>
              </div>
            </div>

            {!qrEnabled ? (
              <div className="vacancy-qr__disabled">
                <Icon name="lock" size={18} />
                <div>
                  <strong>QR code is disabled</strong>
                  <p>Enable it to let candidates scan and apply directly.</p>
                </div>
              </div>
            ) : (
              qrOpen && (
                <div id="qr-content" className="vacancy-qr__body">
                  <div className="vacancy-qr__code-wrap">
                    <div className="vacancy-qr__code-inner">
                      <QRCodeSVG
                        value={applyUrl}
                        size={124}
                        level="M"
                        includeMargin={true}
                        shape="square"
                      />
                    </div>
                    <span className="vacancy-qr__scan">
                      <Icon name="phone" size={12} /> Scan to apply
                    </span>
                  </div>
                  <div className="vacancy-qr__details">
                    <div className="vacancy-qr__url">
                      <span>Direct link</span>
                      <div className="vacancy-qr__url-row">
                        <code>{applyUrl}</code>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={async () => {
                            await navigator.clipboard.writeText(applyUrl)
                            pushToast('Link copied to clipboard!', 'success')
                          }}
                          aria-label="Copy link"
                        >
                          <Icon name="copy" size={13} />
                        </button>
                      </div>
                    </div>
                    <ul className="vacancy-qr__steps">
                      <li>
                        <span className="vacancy-qr__step-num">1</span>
                        <span>Display the QR on your notice board or website.</span>
                      </li>
                      <li>
                        <span className="vacancy-qr__step-num">2</span>
                        <span>Candidates scan with their phone — no app needed.</span>
                      </li>
                      <li>
                        <span className="vacancy-qr__step-num">3</span>
                        <span>Applications arrive in your <strong>Applicants</strong> tab.</span>
                      </li>
                    </ul>
                    <div className="vacancy-qr__tip">
                      <Icon name="info" size={13} />
                      <span>Only <strong>Published</strong> roles from <strong>Verified</strong> clinics appear to candidates.</span>
                    </div>
                    <div className="vacancy-qr__actions">
                      <button
                        type="button"
                        className="btn btn--brand btn--sm"
                        onClick={async () => {
                          await navigator.clipboard.writeText(applyUrl)
                          pushToast('Link copied to clipboard!', 'success')
                        }}
                      >
                        <Icon name="copy" size={13} /> Copy link
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          const printWindow = window.open('', '_blank')
                          printWindow.document.write(`
                            <html>
                              <head>
                                <title>QR Code - ${session?.user?.profile?.clinic_name || 'Clinic'}</title>
                                <style>
                                  body { font-family: system-ui; display: flex; flex-direction: column; align-items: center; padding: 40px; margin: 0; }
                                  .qr-print { text-align: center; }
                                  .qr-print h1 { margin: 0 0 8px; color: #1a1208; font-size: 1.5rem; }
                                  .qr-print p { color: #888; margin: 0 0 24px; }
                                  .qr-print svg { border: 1px solid #ebebeb; border-radius: 12px; padding: 20px; background: #fff; }
                                  .qr-print .tagline { margin-top: 16px; color: #666; font-size: 0.9rem; }
                                </style>
                              </head>
                              <body>
                                <div class="qr-print">
                                  <h1>${session?.user?.profile?.clinic_name || 'Clinic'}</h1>
                                  <p>Scan to apply for open positions</p>
                                  <div>${document.querySelector('#qr-content .vacancy-qr__code-inner')?.innerHTML || ''}</div>
                                  <p class="tagline">Powered by AURUM HR</p>
                                </div>
                                <script>window.onload = () => window.print()</script>
                              </body>
                            </html>
                          `)
                          printWindow.document.close()
                        }}
                      >
                        <Icon name="printer" size={13} /> Print QR
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </section>
      )}

      {!formOpen && error && <p className="auth__error" role="alert">{error}</p>}

      {!loading && vacancies.length > 0 && (
        <div className="vacancy-filter-bar">
          <label className="ops-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder="Search roles, specialties or cities"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="job-filters" role="group" aria-label="Filter vacancies by status">
            {['All', 'Published', 'Draft', 'Closed'].map((item) => (
              <button
                key={item}
                type="button"
                className={statusFilter === item ? 'is-active' : ''}
                onClick={() => setStatusFilter(item)}
              >
                {item} <span>{statusCounts[item]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p className="vacancy-empty">Loading vacancies…</p>
      ) : visibleVacancies.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="briefcase" size={26} />
          <strong>{vacancies.length === 0 ? 'No vacancies yet' : 'No vacancies found'}</strong>
          <span>
            {vacancies.length === 0
              ? 'Use “Create vacancy” to add your first role.'
              : 'No roles match your search or filter.'}
          </span>
          {vacancies.length > 0 && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => { setQuery(''); setStatusFilter('All') }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
        <div className="vacancy-table-wrap">
          <table className="vacancy-table">
            <thead>
              <tr>
                <th className="table-number" scope="col">No.</th>
                <th>Role</th>
                <th>Location</th>
                <th>Employment</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Expiry date</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pagination.pageRows.map((vacancy, index) => (
                <tr key={vacancy.id} className="vacancy-table__clickable-row" onClick={() => openMatchPanel(vacancy)}>
                  <td className="table-number">{pagination.start + index + 1}</td>
                  <td>
                    <div className="vacancy-table__role">
                      <span className="vacancy-item__icon"><Icon name="briefcase" size={17} /></span>
                      <div>
                        <strong>{vacancy.title}</strong>
                        <small>{vacancy.specialty}</small>
                      </div>
                    </div>
                  </td>
                  <td>{vacancy.city}</td>
                  <td><span className="vacancy-table__chip">{vacancy.employment_type}</span></td>
                  <td>
                    {vacancy.experience_years}+ yrs
                    {vacancy.salary && <small>{vacancy.salary}</small>}
                  </td>
                  <td>
                    <span className={`vacancy-badge vacancy-badge--${vacancy.status.toLowerCase()}`}>
                      {vacancy.status}
                    </span>
                  </td>
                  <td>{vacancy.posted}</td>
                  <td className={vacancy.expiry_date ? 'vacancy-table__expiry' : 'vacancy-table__expiry is-empty'}>
                    {formatExpiryDate(vacancy.expiry_date)}
                  </td>
                  <td>
                    <div className="vacancy-item__actions">
                      <button type="button" className="link-arrow" onClick={(event) => { event.stopPropagation(); openEdit(vacancy) }}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-arrow link-arrow--danger"
                        onClick={(event) => { event.stopPropagation(); setDeletingVacancy(vacancy) }}
                        disabled={busy}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="link-arrow link-arrow--match"
                        onClick={(event) => { event.stopPropagation(); openMatchPanel(vacancy) }}
                        aria-label={`Match candidate CVs for ${vacancy.title}`}
                      >
                        <Icon name="target" size={13} /> Match CVs
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination pagination={pagination} itemLabel="vacancies" />
        </>
      )}
    </section>
  )
}
