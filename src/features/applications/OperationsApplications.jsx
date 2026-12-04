import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import ApplicationDetail from './ApplicationDetail'
import { statusTone } from './utils'
import { useToast } from '../../components/ui/Toast'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'

const FILTERS = ['All', 'Pending', 'Shared', 'Declined']

function PageHead({ eyebrow, title, description, actions }) {
  return (
    <header className="ops2-page-head ops2-page-head--hero">
      <div>
        <span className="ops2-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="ops2-page-head__actions">{actions}</div>}
    </header>
  )
}

export default function OperationsApplications() {
  const { pushToast } = useToast()
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    const token = readSession()?.token
    if (!token) {
      setApplications([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      setApplications(await applicationsApi.listOperations(token))
    } catch (requestError) {
      setError(requestError.message || 'Could not load applications.')
      setApplications([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  useEffect(() => {
    if (!selected) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [selected])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return applications.filter((item) => {
      if (filter !== 'All' && item.status !== filter) return false
      if (!term) return true
      return `${item.full_name} ${item.email} ${item.vacancy_title} ${item.clinic} ${item.specialty}`
        .toLowerCase()
        .includes(term)
    })
  }, [applications, filter, query])

  const counts = useMemo(() => ({
    All: applications.length,
    Pending: applications.filter((i) => i.status === 'Pending').length,
    Shared: applications.filter((i) => i.status === 'Shared').length,
    Declined: applications.filter((i) => i.status === 'Declined').length,
  }), [applications])
  const pagination = useTablePagination(visible)

  const share = async () => {
    const token = readSession()?.token
    if (!token || !selected || busy || selected.status === 'Shared') return
    setBusy(true)
    setNotice('')
    try {
      const updated = await applicationsApi.share(token, selected.id)
      setApplications((rows) => rows.map((r) => (r.id === updated.id ? updated : r)))
      setSelected(updated)
      setNotice('Shared with the clinic.')
      pushToast('Application shared with the clinic.', 'success')
    } catch (requestError) {
      const message = requestError.message || 'Could not share this application.'
      setNotice(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const statusClass = (s) => {
    const tone = statusTone(s)
    if (tone === 'good') return 'ops2-status ops2-status--live'
    if (tone === 'warn') return 'ops2-status ops2-status--pending'
    if (tone === 'bad') return 'ops2-status ops2-status--closed'
    return 'ops2-status ops2-status--draft'
  }

  return (
    <div className="app-page app-page--artifact">
      <PageHead
        eyebrow="Hiring desk"
        title="Applications"
        description="Review candidate submissions and share consented profiles with clinics."
      />

      <section className="app-summary" aria-label="Application summary">
        <article className="app-summary__card app-summary__card--orange"><span>All applications</span><strong>{counts.All}</strong><small>Total submissions</small></article>
        <article className="app-summary__card app-summary__card--amber"><span>Pending review</span><strong>{counts.Pending}</strong><small>Need your attention</small></article>
        <article className="app-summary__card app-summary__card--violet"><span>Shared with clinics</span><strong>{counts.Shared}</strong><small>Profiles sent forward</small></article>
        <article className="app-summary__card app-summary__card--teal"><span>Declined</span><strong>{counts.Declined}</strong><small>Closed submissions</small></article>
      </section>

      <section className="ops2-card app-page__card">
        <div className="ops2-toolbar">
          <label className="ops2-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder="Search candidates, roles or clinics…"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="ops2-filters" role="group" aria-label="Filter applications">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={`ops2-filter${filter === item ? ' is-active' : ''}`}
                onClick={() => setFilter(item)}
              >
                {item} <span>{counts[item]}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="ops2-error" role="alert">
            <Icon name="shield" size={15} />
            {error}
          </div>
        )}

        {loading && (
          <div className="ops2-empty ops2-empty--lg">
            <div className="ops2-empty__icon">
              <Icon name="file" size={22} />
            </div>
            <strong>Loading applications…</strong>
          </div>
        )}

        {!loading && (
          <div className="ops2-table-wrap">
            <table className="ops2-table">
              <thead>
                <tr>
                  <th className="table-number" scope="col">No.</th>
                  <th>Candidate</th>
                  <th>Role</th>
                  <th>Clinic</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pagination.pageRows.map((item, index) => (
                  <tr key={item.id}>
                    <td className="table-number">{pagination.start + index + 1}</td>
                    <td>
                      <span className="ops2-cell-name">
                        <span className="ops2-cell-name__icon ops2-cell-name__icon--candidate">
                          <Icon name="file" size={14} />
                        </span>
                        <span className="ops2-cell-name__copy">
                          <strong>{item.full_name}</strong>
                          <small>{item.specialty || 'Specialty not set'}</small>
                        </span>
                      </span>
                    </td>
                    <td>{item.vacancy_title}</td>
                    <td>{item.clinic}</td>
                    <td>{item.applied}</td>
                    <td>
                      <span className={statusClass(item.status)}>{item.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ops2-btn ops2-btn--sm ops2-btn--ghost"
                        onClick={() => { setSelected(item); setNotice('') }}
                      >
                        Review <Icon name="arrow" size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {visible.length === 0 && (
              <div className="ops2-empty">
                <div className="ops2-empty__icon">
                  <Icon name="file" size={20} />
                </div>
                <strong>Nothing matched</strong>
                <span>Try a different search or status.</span>
              </div>
            )}
          </div>
        )}

        <footer className="ops2-table-foot">
          <TablePagination pagination={pagination} itemLabel="applications" />
        </footer>
      </section>

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job"
            role="dialog"
            aria-modal="true"
            aria-label={`Application from ${selected.full_name}`}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Candidate application</span>
                <h3>{selected.full_name}</h3>
                <p>{selected.vacancy_title} · {selected.clinic}</p>
              </div>
              <button
                type="button"
                className="vacancy-drawer__close"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <Icon name="close" size={18} />
              </button>
            </header>
            <div className="job-detail">
              <ApplicationDetail
                application={selected}
                footer={
                  <div className="app-share">
                    <button
                      type="button"
                      className="btn btn--brand btn--sm"
                      onClick={share}
                      disabled={busy || selected.status === 'Shared'}
                    >
                      <Icon name={selected.status === 'Shared' ? 'check' : 'send'} size={14} />
                      {busy ? 'Sharing…' : selected.status === 'Shared' ? 'Shared with clinic' : 'Share with clinic'}
                    </button>
                    {notice && <span className="app-share__notice">{notice}</span>}
                  </div>
                }
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
