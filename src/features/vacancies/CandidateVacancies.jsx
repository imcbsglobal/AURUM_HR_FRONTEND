import { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { profileApi, vacanciesApi } from '../../api'
import { readSession } from '../../lib/session'
import ApplyButton from '../applications/ApplyButton'

export default function CandidateVacancies({ profile, embedded = false, savedOnly = false, onOpenProfile }) {
  const [vacancies, setVacancies] = useState([])
  const [titleQuery, setTitleQuery] = useState('')
  const [placeQuery, setPlaceQuery] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [savedIds, setSavedIds] = useState(() => new Set())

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
      let loaded
      if (savedOnly) {
        loaded = await profileApi.listSavedJobs(session.token)
      } else {
        const [published, saved] = await Promise.all([
          vacanciesApi.listPublished(session.token),
          profileApi.listSavedJobs(session.token),
        ])
        loaded = published
        setSavedIds(new Set(saved.map((item) => item.id)))
      }
      setVacancies(loaded)
      if (savedOnly) setSavedIds(new Set(loaded.map((item) => item.id)))
    } catch (requestError) {
      setError(requestError.message || 'Could not load job openings.')
      setVacancies([])
    } finally {
      setLoading(false)
    }
  }, [savedOnly])

    useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!selected) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [selected])

  const specialty =
 (profile?.specialty || '').trim().toLowerCase()
  const city = (profile?.location || '').trim().toLowerCase()

  const ranked = useMemo(() => vacancies
    .map((vacancy, index) => {
      const specialtyMatch = Boolean(specialty && vacancy.specialty?.toLowerCase() === specialty)
      const cityMatch = Boolean(city && vacancy.city?.toLowerCase() === city)
      return {
        ...vacancy,
        index,
        specialtyMatch,
        cityMatch,
        score: (specialtyMatch ? 2 : 0) + (cityMatch ? 1 : 0),
      }
    })
    .sort((a, b) => b.score - a.score || a.index - b.index), [vacancies, specialty, city])

  const titleTerm = titleQuery.trim().toLowerCase()
  const placeTerm = placeQuery.trim().toLowerCase()
  const specialtyOptions = useMemo(() => [...new Set(vacancies.map((item) => item.specialty).filter(Boolean))].sort(), [vacancies])

  const clearFilters = () => {
    setTitleQuery('')
    setPlaceQuery('')
    setSpecialtyFilter('')
  }

  const visible = ranked.filter((item) => {
    if (titleTerm && !`${item.title} ${item.specialty}`.toLowerCase().includes(titleTerm)) return false
    if (placeTerm && !`${item.city} ${item.clinic}`.toLowerCase().includes(placeTerm)) return false
    if (specialtyFilter && item.specialty !== specialtyFilter) return false
    return true
  })

  const filtersActive = Boolean(titleQuery || placeQuery || specialtyFilter)
  const profileReady = Boolean(
    (profile?.resume_name || profile?.resume_url || profile?.resume_uploaded_at)
      && profile?.is_complete,
  )

  const toggleSaved = async (id) => {
    const session = readSession()
    if (!session?.token) return
    const isSaved = savedIds.has(id)
    setSavedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    try {
      if (isSaved) {
        await profileApi.removeSavedJob(session.token, id)
        if (savedOnly) setVacancies((current) => current.filter((item) => item.id !== id))
      } else {
        await profileApi.saveJob(session.token, id)
      }
    } catch (requestError) {
      setSavedIds((current) => {
        const next = new Set(current)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      setError(requestError.message || 'Could not update saved jobs.')
    }
  }

  const filterControls = (
    <div className="job-filter-row" aria-label="Filter job openings">
      <label className="job-filter-select">
        <span>Specialty</span>
        <select value={specialtyFilter} onChange={(event) => setSpecialtyFilter(event.target.value)}>
          <option value="">All specialties</option>
          {specialtyOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
      {filtersActive && (
        <button type="button" className="job-filter-clear" onClick={clearFilters}>Clear filters</button>
      )}
    </div>
  )

  return (
    <section className={embedded ? 'vacancy-panel--jobs' : 'vacancy-panel vacancy-panel--jobs'}>
      {!embedded && (
        <div className="job-toolbar">
          <div className="job-toolbar__heading">
            <span className="eyebrow"><span className="dot" /> Job board</span>
            <h2>Job openings</h2>
            <p>Specialty matches first</p>
          </div>

          <div className="job-search">
            <label className="ops-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                value={titleQuery}
                placeholder="Job title or specialty"
                onChange={(event) => setTitleQuery(event.target.value)}
              />
            </label>
            <label className="ops-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                value={placeQuery}
                placeholder="Place or clinic"
                onChange={(event) => setPlaceQuery(event.target.value)}
              />
            </label>
          </div>
        </div>
      )}
      {embedded && (
        <div className="job-search job-search--embedded">
          <label className="ops-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={titleQuery}
              placeholder="Job title or specialty"
              onChange={(event) => setTitleQuery(event.target.value)}
            />
          </label>
          <label className="ops-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={placeQuery}
              placeholder="Place or clinic"
              onChange={(event) => setPlaceQuery(event.target.value)}
            />
          </label>
        </div>
      )}

      {filterControls}

      {error && <p className="auth__error" role="alert">{error}</p>}

      {loading ? (
        <p className="vacancy-empty">Loading openings…</p>
      ) : visible.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="search" size={26} />
          <strong>No openings found</strong>
          <span>Published roles will appear here as clinics add them.</span>
        </div>
      ) : (
        <div className="job-list">
          {visible.map((item) => (
            <article
              className="job-card"
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelected(item)
                }
              }}
            >
              <span className="job-card__body">
                <span className="job-card__apply">Easily apply</span>
                <strong>{item.title}</strong>
                <span className="job-card__company">{item.clinic}</span>
                <span className="job-card__location">{item.city}</span>
                <span className="job-card__meta">
                  {item.salary && <span className="job-card__chip job-card__chip--salary"><Icon name="check" size={14} />{item.salary}</span>}
                  {item.employment_type && <span className="job-card__chip"><Icon name="check" size={14} />{item.employment_type}</span>}
                </span>
              </span>
              <span className="job-card__actions">
                <button
                  type="button"
                  className={`job-card__action${savedIds.has(item.id) ? ' is-active' : ''}`}
                  aria-label={savedIds.has(item.id) ? 'Remove saved job' : 'Save job'}
                  aria-pressed={savedIds.has(item.id)}
                  onClick={(event) => { event.stopPropagation(); toggleSaved(item.id) }}
                >
                  <Icon name="bookmark" size={25} />
                </button>
              </span>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Job details</span>
                <h3>{selected.title}</h3>
                <p>{selected.clinic} · {selected.city}</p>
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
              {selected.specialtyMatch && (
                <span className="job-card__match"><Icon name="check" size={13} /> Specialty match</span>
              )}

              <div className="job-detail__meta">
                <span>{selected.specialty}</span>
                <span>{selected.employment_type}</span>
                <span>{selected.experience_years}+ yrs</span>
                {selected.salary && <span>{selected.salary}</span>}
              </div>

              <div className="job-detail__block">
                <h4>About the role</h4>
                <p>{selected.description || 'No description provided for this role.'}</p>
              </div>

              <div className="job-detail__facts">
                <div><span>Posted</span><strong>{selected.posted}</strong></div>
                <div><span>Status</span><strong>{selected.status}</strong></div>
              </div>

              <div className="job-detail__actions">
                <ApplyButton
                  vacancyId={selected.id}
                  vacancyTitle={selected.title}
                  profileReady={profileReady}
                  onOpenProfile={onOpenProfile}
                />
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(null)}>
                  Back to jobs
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
