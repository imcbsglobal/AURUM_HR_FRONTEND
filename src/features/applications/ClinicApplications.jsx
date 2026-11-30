import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import ApplicationDetail from './ApplicationDetail'
import InterviewScheduleForm from './InterviewScheduleForm'

export default function ClinicApplications() {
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
      setApplications(await applicationsApi.listClinic(token))
    } catch (requestError) {
      setError(requestError.message || 'Could not load applicants.')
      setApplications([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const applyUpdate = (updated) => {
    setApplications((rows) => rows.map((row) => (row.id === updated.id ? updated : row)))
    setSelected(updated)
  }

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
      `${item.full_name} ${item.specialty} ${item.vacancy_title} ${item.location}`
        .toLowerCase()
        .includes(term)
    )
  }, [applications, query])

  return (
    <section className="app-panel">
      <div className="app-toolbar">
        <div className="app-toolbar__heading">
          <span className="eyebrow"><span className="dot" /> Your clinic</span>
          <h2>Applicants</h2>
          <p>Shared by AURUM after candidate consent</p>
        </div>
        <label className="ops-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            placeholder="Search applicants"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {error && <p className="auth__error" role="alert">{error}</p>}

      {loading ? (
        <p className="vacancy-empty">Loading applicants…</p>
      ) : visible.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="users" size={26} />
          <strong>No applicants shared yet</strong>
          <span>Applications shared by AURUM will appear here.</span>
        </div>
      ) : (
        <div className="app-list">
          {visible.map((item) => (
            <button type="button" className="app-row" key={item.id} onClick={() => setSelected(item)}>
              <span className="app-row__icon"><Icon name="users" size={18} /></span>
              <span className="app-row__body">
                <strong>{item.full_name}</strong>
                <span>{item.vacancy_title} · {item.specialty || 'Specialty not set'}</span>
              </span>
              <span className="app-row__meta">
                <span>{item.experience_years || 0} yrs</span>
                <span>{item.scheduled ? `Interview ${item.interview_date}` : 'Interview not set'}</span>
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
            aria-label={`Applicant ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Applicant</span>
                <h3>{selected.full_name}</h3>
                <p>{selected.vacancy_title} · {selected.specialty || 'Specialty not set'}</p>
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
              <ApplicationDetail application={selected} />
              <InterviewScheduleForm
                key={`schedule-${selected.id}`}
                application={selected}
                onSaved={applyUpdate}
              />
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
