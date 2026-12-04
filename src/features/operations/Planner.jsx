import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import { useOperations } from './store'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'

function statusClass(s) {
  const k = (s || '').toLowerCase()
  if (k === 'live' || k === 'published') return 'dir-status dir-status--verified'
  if (k === 'pending' || k === 'inreview') return 'dir-status dir-status--pending'
  if (k === 'closed' || k === 'rejected') return 'dir-status dir-status--rejected'
  return 'dir-status'
}

export default function Planner() {
  const { vacancies, vacancyLoading, vacancyError } = useOperations()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const term = query.trim().toLowerCase()

  const visible = vacancies.filter((v) => {
    if (statusFilter === 'Published' && !['Published', 'Live'].includes(v.status)) return false
    if (statusFilter !== 'All' && statusFilter !== 'Published' && v.status !== statusFilter) return false
    return `${v.title} ${v.clinic} ${v.city}`.toLowerCase().includes(term)
  })
  const pagination = useTablePagination(visible)

  const publishedCount = vacancies.filter((item) => ['Published', 'Live'].includes(item.status)).length
  const draftCount = vacancies.filter((item) => item.status === 'Draft').length
  const closedCount = vacancies.filter((item) => item.status === 'Closed').length

  return (
    <div className="dir-page dir-page--artifact dir-page--vacancies">
      {/* Header */}
      <div className="dir-head">
        <div>
          <h1 className="dir-head__title">Vacancies</h1>
          <p className="dir-head__sub">Roles published across the clinic network. Moderate before they go live.</p>
        </div>
      </div>

      <section className="dir-summary" aria-label="Vacancy summary">
        <article className="dir-summary__card dir-summary__card--orange">
          <span className="dir-summary__label">Total vacancies</span>
          <strong>{vacancies.length}</strong>
          <small>All roles in the network</small>
        </article>
        <article className="dir-summary__card dir-summary__card--teal">
          <span className="dir-summary__label">Live now</span>
          <strong>{publishedCount}</strong>
          <small>Visible to candidates</small>
        </article>
        <article className="dir-summary__card dir-summary__card--violet">
          <span className="dir-summary__label">Draft & closed</span>
          <strong>{draftCount + closedCount}</strong>
          <small>{draftCount} draft · {closedCount} closed</small>
        </article>
      </section>

      {/* Table card */}
      <div className="dir-card">
        <div className="dir-toolbar">
          <label className="dir-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              placeholder="Search roles, clinics or cities…"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="dir-filters" role="group" aria-label="Filter vacancies by status">
            {['All', 'Published', 'Draft', 'Closed'].map((item) => (
              <button
                key={item}
                type="button"
                className={`dir-filter${statusFilter === item ? ' is-active' : ''}`}
                onClick={() => setStatusFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="dir-count">{visible.length} records</span>
        </div>

        {vacancyError && (
          <div className="dir-empty">
            <div className="dir-empty__icon"><Icon name="close" size={20} /></div>
            <strong>Couldn't load vacancies</strong>
            <span>{vacancyError}</span>
          </div>
        )}

        {vacancyLoading && (
          <div className="dir-empty">
            <div className="dir-empty__icon"><Icon name="briefcase" size={22} /></div>
            <strong>Loading vacancies…</strong>
          </div>
        )}

        {!vacancyLoading && (
          <>
            <div className="dir-table-wrap">
              <table className="dir-table">
                <thead>
                  <tr>
                    <th className="table-number" scope="col">No.</th>
                    <th>Role</th>
                    <th>Clinic</th>
                    <th>City</th>
                    <th>Posted</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.pageRows.map((item, index) => (
                    <tr key={item.id}>
                      <td className="table-number">{pagination.start + index + 1}</td>
                      <td>
                        <div className="dir-row-name">
                          <span className="dir-av" style={{ background: '#FEF0E6', color: '#E8872A' }}>
                            {(item.title || '?').slice(0, 2).toUpperCase()}
                          </span>
                          <div className="dir-row-name__copy">
                            <strong>{item.title}</strong>
                            <small>{item.specialty || '—'}</small>
                          </div>
                        </div>
                      </td>
                      <td className="dir-cell-muted">{item.clinic || '—'}</td>
                      <td className="dir-cell-muted">{item.city || '—'}</td>
                      <td className="dir-cell-muted">{item.posted || '—'}</td>
                      <td><span className={statusClass(item.status)}><span className="dir-status__dot" />{item.status || '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {visible.length === 0 && (
                <div className="dir-empty">
                  <div className="dir-empty__icon"><Icon name="search" size={20} /></div>
                  <strong>Nothing matched</strong>
                  <span>Try a different search.</span>
                </div>
              )}
            </div>
            <div className="dir-foot"><TablePagination pagination={pagination} itemLabel="vacancies" /></div>
          </>
        )}
      </div>
    </div>
  )
}
