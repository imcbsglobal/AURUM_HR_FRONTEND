import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import ApplicationDetail from './ApplicationDetail'

export default function CandidateInterviews({ embedded = false }) {
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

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
      setApplications(await applicationsApi.listMine(token, { scheduled: 'true' }))
    } catch (requestError) {
      setError(requestError.message || 'Could not load interview invitations.')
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
    if (!term) return applications
    return applications.filter((item) =>
      `${item.vacancy_title} ${item.clinic} ${item.interview_date} ${item.interview_time} ${item.interview_note}`
        .toLowerCase()
        .includes(term)
    )
  }, [applications, query])

  return (
    <section className={embedded ? '' : 'app-panel'}>
      {!embedded && (
        <div className="app-toolbar">
          <div className="app-toolbar__heading">
            <span className="eyebrow"><span className="dot" /> Candidate</span>
            <h2>Interview invites</h2>
            <p>Slots shared by clinics for your applications</p>
          </div>
          <label className="ops-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder="Search role, clinic or date"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
      )}
      {embedded && (
        <label className="ops-search" style={{ marginBottom: 14, maxWidth: 360 }}>
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            placeholder="Search role, clinic or date"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}

      {error && <p className="auth__error" role="alert">{error}</p>}

      {loading ? (
        <p className="vacancy-empty">Loading invitations…</p>
      ) : visible.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="calendar" size={26} />
          <strong>No interview invitations yet</strong>
          <span>Scheduled interviews will appear here after a clinic confirms a slot.</span>
        </div>
      ) : (
        <div className="app-list">
          {visible.map((item) => (
            <button type="button" className="app-row app-row--interview" key={item.id} onClick={() => setSelected(item)}>
              <span className="app-row__date">
                <strong>{item.interview_date}</strong>
                <span>{item.interview_time}</span>
              </span>
              <span className="app-row__body">
                <strong>{item.vacancy_title}</strong>
                <span>{item.clinic} · {item.specialty || 'Specialty not set'}</span>
              </span>
              <span className="app-row__meta">
                <span>Invitation received</span>
                {item.interview_note && <span>{item.interview_note}</span>}
              </span>
              <Icon name="arrow" size={17} className="app-row__chevron" />
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job"
            role="dialog"
            aria-modal="true"
            aria-label={`Interview invitation for ${selected.vacancy_title}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Interview invitation</span>
                <h3>{selected.vacancy_title}</h3>
                <p>{selected.clinic} · {selected.interview_date} · {selected.interview_time}</p>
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
              <ApplicationDetail application={selected} showWorkflowStatus={false} />
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
