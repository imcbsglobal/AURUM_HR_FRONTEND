import { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { vacanciesApi } from '../../api'
import { readSession } from '../../lib/session'
import VacancyForm from './VacancyForm'
import { useToast } from '../../components/ui/Toast.jsx'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'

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
