import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import PageHeader from './components/PageHeader'
import Status from './components/Status'
import { useOperations } from './store'

export default function Planner() {
  const { vacancies, vacancyLoading, vacancyError } = useOperations()
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const visible = vacancies.filter((item) =>
    `${item.title} ${item.clinic} ${item.city}`.toLowerCase().includes(term)
  )

  return (
    <>
      <PageHeader
        eyebrow="Hiring desk"
        title="Vacancies"
        description="Roles published across the clinic network."
      />

      <section className="ops-card">
        <div className="ops-toolbar">
          <label className="ops-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              placeholder="Search roles or clinics"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span className="ops-chip">{visible.length} records</span>
        </div>

        {vacancyError && <p className="auth__error">{vacancyError}</p>}
        {vacancyLoading && <p className="ops-empty">Loading vacancies…</p>}

        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Clinic</th>
                <th>Posted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="ops-cell-title">
                      <span className="ops-cell-icon ops-cell-icon--violet">
                        <Icon name="briefcase" size={15} />
                      </span>
                      <strong>{item.title}</strong>
                    </span>
                  </td>
                  <td>{item.clinic}</td>
                  <td>{item.posted}</td>
                  <td><Status value={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          {visible.length === 0 && (
            <div className="ops-empty">
              <Icon name="search" size={22} />
              <strong>Nothing matched</strong>
              <span>Try a different search.</span>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
