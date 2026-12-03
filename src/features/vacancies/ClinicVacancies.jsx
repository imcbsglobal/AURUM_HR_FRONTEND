import { useCallback, useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import Icon from '../../components/ui/Icon'
import { vacanciesApi } from '../../api'
import { readSession } from '../../lib/session'
import VacancyForm from './VacancyForm'
import { useToast } from '../../components/ui/Toast.jsx'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import { request } from '../../api/client'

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
      <div className="vacancy-panel__head">
        <div>
          <span className="eyebrow"><span className="dot" /> Your listings</span>
          <h2>Vacancies</h2>
          <p>Create a role, choose when it goes live, and keep every listing in one place.</p>
        </div>
        <button type="button" className="btn btn--brand btn--sm" onClick={openCreate}>
          <Icon name="plus" size={16} />
          Create vacancy
        </button>
      </div>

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

      {/* QR Code Section - always visible when clinic has profile */}
      {clinicProfileId && !formOpen && (
        <section className="vacancy-qr-section">
          <div className="vacancy-qr-card">
            <div className="vacancy-qr__header">
              <div className="vacancy-qr__info">
                <span className="eyebrow"><span className="dot" /> Share with candidates</span>
                <h3>QR Code for Direct Applications</h3>
                <p>Candidates scan to apply instantly — no account needed.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setQrOpen(!qrOpen)}
                  aria-expanded={qrOpen}
                  aria-controls="qr-content"
                  disabled={!qrEnabled}
                >
                  {qrOpen ? 'Hide QR' : 'Show QR'} <Icon name={qrOpen ? 'eye-off' : 'eye'} size={14} />
                </button>
                <label className="qr-toggle">
                  <input
                    type="checkbox"
                    checked={qrEnabled}
                    onChange={toggleQr}
                    disabled={qrLoading}
                    aria-label="Enable/disable QR code for direct applications"
                  />
                  <span className="qr-toggle__slider" />
                  <span className="qr-toggle__label">{qrEnabled ? 'Enabled' : 'Disabled'}</span>
                </label>
              </div>
            </div>

            {!qrEnabled ? (
              <div className="vacancy-qr__disabled">
                <Icon name="lock" size={24} />
                <div>
                  <strong>QR code is disabled</strong>
                  <p>Enable the toggle above to allow candidates to scan and apply directly.</p>
                </div>
              </div>
            ) : (
              <>
                {qrOpen && (
                  <div id="qr-content" className="vacancy-qr__content">
                    <div className="vacancy-qr__code-wrap">
                      <div className="vacancy-qr__code-inner">
                        <QRCodeSVG
                          value={applyUrl}
                          size={200}
                          level="M"
                          includeMargin={true}
                          shape="square"
                        />
                      </div>
                      <div className="vacancy-qr__badge">
                        <Icon name="phone" size={14} />
                        <span>Scan to apply</span>
                      </div>
                    </div>
                    <div className="vacancy-qr__details">
                      <div className="vacancy-qr__url">
                        <label>Direct link:</label>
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
                            <Icon name="copy" size={14} /> Copy
                          </button>
                        </div>
                      </div>
                      <div className="vacancy-qr__steps">
                        <h4>How it works</h4>
                        <ol>
                          <li>
                            <span className="vacancy-qr__step-num">1</span>
                            <span>Display this QR code on your notice board, website, or social media</span>
                          </li>
                          <li>
                            <span className="vacancy-qr__step-num">2</span>
                            <span>Candidates scan with their phone camera — no app needed</span>
                          </li>
                          <li>
                            <span className="vacancy-qr__step-num">3</span>
                            <span>They see your open vacancies and apply instantly with CV upload</span>
                          </li>
                          <li>
                            <span className="vacancy-qr__step-num">4</span>
                            <span>You receive applications in your <strong>Applicants</strong> tab</span>
                          </li>
                        </ol>
                      </div>
                      <div className="vacancy-qr__tip">
                        <Icon name="info" size={16} />
                        <span>Only <strong>Published</strong> vacancies from <strong>Verified</strong> clinics appear to candidates.</span>
                      </div>
                      <div className="vacancy-qr__actions">
                        <button
                          type="button"
                          className="btn btn--brand"
                          onClick={async () => {
                            await navigator.clipboard.writeText(applyUrl)
                            pushToast('Link copied to clipboard!', 'success')
                          }}
                        >
                          <Icon name="copy" size={16} /> Copy link to share
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost"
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
                          <Icon name="printer" size={16} /> Print QR
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {!formOpen && error && <p className="auth__error" role="alert">{error}</p>}

      {!loading && vacancies.length > 0 && (
        <div className="vacancy-summary">
          <div className="vacancy-summary__item">
            <strong>{vacancies.length}</strong>
            <span>Total roles</span>
          </div>
          <div className="vacancy-summary__item">
            <strong>{publishedCount}</strong>
            <span>Published</span>
          </div>
          <div className="vacancy-summary__item">
            <strong>{draftCount}</strong>
            <span>Drafts</span>
          </div>
          <div className="vacancy-summary__item vacancy-summary__item--hint">
            <Icon name="briefcase" size={20} />
            <span>Keep your listings live and up to date.</span>
          </div>
        </div>
      )}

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
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pagination.pageRows.map((vacancy, index) => (
                <tr key={vacancy.id}>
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
                  <td>
                    <div className="vacancy-item__actions">
                      <button type="button" className="link-arrow" onClick={() => openEdit(vacancy)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-arrow link-arrow--danger"
                        onClick={() => remove(vacancy)}
                        disabled={busy}
                      >
                        Delete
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
