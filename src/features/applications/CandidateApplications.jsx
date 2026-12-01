import { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { applicationsApi } from '../../api'
import { readSession } from '../../lib/session'
import ApplicationDetail from './ApplicationDetail'
import { cvHref } from './utils'

export default function CandidateApplications({ embedded = false }) {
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
      setApplications(await applicationsApi.listMine(token))
    } catch (requestError) {
      setError(requestError.message || 'Could not load your applications.')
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
      `${item.vacancy_title} ${item.clinic} ${item.specialty}`.toLowerCase().includes(term)
    )
  }, [applications, query])

  return (
    <section className={embedded ? '' : 'app-panel'}>
      {!embedded && (
        <div className="app-toolbar">
          <div className="app-toolbar__heading">
            <span className="eyebrow"><span className="dot" /> Candidate</span>
            <h2>My applications</h2>
            <p>Track every role you have applied to</p>
          </div>
          <label className="ops-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder="Search your applications"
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
            placeholder="Search your applications"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}

      {error && <p className="auth__error" role="alert">{error}</p>}

      {loading ? (
        <p className="vacancy-empty">Loading applications…</p>
      ) : visible.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="file" size={26} />
          <strong>No applications yet</strong>
          <span>Open a job from “Job openings” and apply with your profile and CV.</span>
        </div>
      ) : (
        <div className="app-list">
          {visible.map((item) => (
            <button type="button" className="app-row" key={item.id} onClick={() => setSelected(item)}>
              <span className="app-row__icon"><Icon name="briefcase" size={18} /></span>
              <span className="app-row__body">
                <strong>{item.vacancy_title}</strong>
                <span>{item.clinic} · Applied {item.applied}</span>
              </span>
              <span className="app-row__meta">
                <span>{item.scheduled ? 'Interview scheduled' : 'Submitted'}</span>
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
            aria-label={selected.vacancy_title}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Application</span>
                <h3>{selected.vacancy_title}</h3>
                <p>{selected.clinic}</p>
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
              {selected.cv_url && (
                <a className="btn btn--ghost btn--sm" href={cvHref(selected.cv_url)} target="_blank" rel="noreferrer">
                  <Icon name="file" size={15} /> View submitted CV
                </a>
              )}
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
