import { useCallback, useEffect, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { vacanciesApi } from '../../api'
import { readSession } from '../../lib/session'
import VacancyForm from './VacancyForm'

export default function ClinicVacancies() {
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)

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
      } else {
        await vacanciesApi.create(session.token, values)
      }
      closeForm()
      await refresh()
    } catch (requestError) {
      setError(requestError.message || 'Could not save the vacancy.')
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
      await refresh()
    } catch (requestError) {
      setError(requestError.message || 'Could not delete the vacancy.')
    } finally {
      setBusy(false)
    }
  }

  const publishedCount = vacancies.filter((item) => item.status === 'Published').length
  const draftCount = vacancies.filter((item) => item.status === 'Draft').length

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

      {loading ? (
        <p className="vacancy-empty">Loading vacancies…</p>
      ) : vacancies.length === 0 ? (
        <div className="vacancy-empty">
          <Icon name="briefcase" size={26} />
          <strong>No vacancies yet</strong>
          <span>Use “Create vacancy” to add your first role.</span>
        </div>
      ) : (
        <div className="vacancy-table-wrap">
          <table className="vacancy-table">
            <thead>
              <tr>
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
              {vacancies.map((vacancy) => (
                <tr key={vacancy.id}>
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
      )}
    </section>
  )
}
