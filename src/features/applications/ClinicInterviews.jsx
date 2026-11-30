import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import ApplicationDetail from './ApplicationDetail'
import InterviewScheduleForm from './InterviewScheduleForm'
import SelectionControl from './SelectionControl'
import { statusTone } from './utils'

const FILTERS = ['All', 'Selected', 'Not selected', 'Pending']

export default function ClinicInterviews() {
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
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
      setApplications(await applicationsApi.listClinic(token, { scheduled: 'true' }))
    } catch (requestError) {
      setError(requestError.message || 'Could not load interviews.')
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

  const applyUpdate = (updated) => {
    setApplications((rows) => rows.map((row) => (row.id === updated.id ? updated : row)))
    setSelected(updated)
  }

  const counts = useMemo(() => ({
    All: applications.length,
    Selected: applications.filter((item) => item.selection_status === 'Selected').length,
    'Not selected': applications.filter((item) => item.selection_status === 'Not selected').length,
    Pending: applications.filter((item) => item.selection_status === 'Pending').length,
  }), [applications])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return applications.filter((item) => {
      if (filter !== 'All' && item.selection_status !== filter) return false
      if (!term) return true
      return `${item.full_name} ${item.vacancy_title} ${item.specialty} ${item.interview_date}`
        .toLowerCase()
        .includes(term)
    })
  }, [applications, filter, query])

  return (
    <section className="app-panel">
      <div className="app-toolbar">
        <div className="app-toolbar__heading">
          <span className="eyebrow"><span className="dot" /> Your clinic</span>
          <h2>Interviews</h2>
          <p>Scheduled slots and selection decisions</p>
        </div>
        <label className="ops-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            placeholder="Search candidate, role or date"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="app-filters" role="group" aria-label="Filter interviews by selection">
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

      {loading ? (
        <p className="vacancy-empty">Loading interviews…</p>
      ) : visible.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="calendar" size={26} />
          <strong>{applications.length === 0 ? 'No interviews scheduled' : 'Nothing matched'}</strong>
          <span>
            {applications.length === 0
              ? 'Open an applicant and save a date and time to schedule one.'
              : 'Try a different search or selection filter.'}
          </span>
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
                <strong>{item.full_name}</strong>
                <span>{item.vacancy_title} · {item.specialty || 'Specialty not set'}</span>
              </span>
              <span className="app-row__meta">
                <span className={`app-status app-status--${statusTone(item.selection_status)}`}>
                  {item.selection_status}
                </span>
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
            aria-label={`Interview for ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Interview</span>
                <h3>{selected.full_name}</h3>
                <p>{selected.interview_date} · {selected.interview_time}</p>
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
              <ApplicationDetail application={selected} showSelection />
              <InterviewScheduleForm
                key={`schedule-${selected.id}`}
                application={selected}
                onSaved={applyUpdate}
              />
              <SelectionControl
                key={`selection-${selected.id}`}
                application={selected}
                onChanged={applyUpdate}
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
