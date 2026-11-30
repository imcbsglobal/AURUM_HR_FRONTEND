import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import PageHeader from '../operations/components/PageHeader'
import ApplicationDetail from './ApplicationDetail'
import { statusTone } from './utils'

const FILTERS = ['All', 'Pending', 'Shared', 'Declined']

export default function OperationsApplications() {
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
    Pending: applications.filter((item) => item.status === 'Pending').length,
    Shared: applications.filter((item) => item.status === 'Shared').length,
    Declined: applications.filter((item) => item.status === 'Declined').length,
  }), [applications])

  const share = async () => {
    const token = readSession()?.token
    if (!token || !selected || busy || selected.status === 'Shared') return
    setBusy(true)
    setNotice('')
    try {
      const updated = await applicationsApi.share(token, selected.id)
      setApplications((rows) => rows.map((row) => (row.id === updated.id ? updated : row)))
      setSelected(updated)
      setNotice('Shared with the clinic.')
    } catch (requestError) {
      setNotice(requestError.message || 'Could not share this application.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Hiring desk"
        title="Applications"
        description="Review candidate submissions and share consented profiles with clinics."
      />

      <section className="ops-card app-card">
        <div className="ops-toolbar app-toolbar">
          <label className="ops-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              placeholder="Search candidates, roles or clinics"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="app-filters" role="group" aria-label="Filter applications">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'is-active' : ''}
                onClick={() => setFilter(item)}
              >
                {item} <span>{counts[item]}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="auth__error" role="alert">{error}</p>}
        {loading && <p className="ops-empty">Loading applications…</p>}

        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>Clinic</th>
                <th>Applied</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="ops-cell-title">
                      <span className="ops-cell-icon ops-cell-icon--violet">
                        <Icon name="file" size={15} />
                      </span>
                      <span>
                        <strong>{item.full_name}</strong>
                        <small>{item.specialty || 'Specialty not set'}</small>
                      </span>
                    </span>
                  </td>
                  <td>{item.vacancy_title}</td>
                  <td>{item.clinic}</td>
                  <td>{item.applied}</td>
                  <td>
                    <span className={`app-status app-status--${statusTone(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="link-arrow"
                      onClick={() => { setSelected(item); setNotice('') }}
                    >
                      Review <Icon name="arrow" size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visible.length === 0 && !loading && (
            <div className="ops-empty">
              <Icon name="file" size={22} />
              <strong>Nothing matched</strong>
              <span>Try a different search or status.</span>
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job"
            role="dialog"
            aria-modal="true"
            aria-label={`Application from ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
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
                      <Icon name={selected.status === 'Shared' ? 'check' : 'send'} size={15} />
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
    </>
  )
}
