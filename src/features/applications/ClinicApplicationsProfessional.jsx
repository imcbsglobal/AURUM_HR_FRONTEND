import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import ApplicationDetail from './ApplicationDetail'
import InterviewScheduleForm from './InterviewScheduleForm'

export default function ClinicApplicationsProfessional() {
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortConfig, setSortConfig] = useState({ key: 'full_name', direction: 'asc' })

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
      const data = await applicationsApi.listClinic(token)
      setApplications(data)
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

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const sortedApplications = useMemo(() => {
    if (!sortConfig.key) return applications
    
    return [...applications].sort((a, b) => {
      let aVal = a[sortConfig.key]
      let bVal = b[sortConfig.key]
      
      // Handle special cases
      if (sortConfig.key === 'experience_years') {
        aVal = aVal || 0
        bVal = bVal || 0
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [applications, sortConfig])

  const counts = useMemo(() => ({
    All: applications.length,
    'Interview set': applications.filter((item) => item.scheduled).length,
    'Not scheduled': applications.filter((item) => !item.scheduled).length,
  }), [applications])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return sortedApplications.filter((item) => {
      if (statusFilter === 'Interview set' && !item.scheduled) return false
      if (statusFilter === 'Not scheduled' && item.scheduled) return false
      if (!term) return true
      return `${item.full_name} ${item.specialty} ${item.vacancy_title} ${item.location} ${item.experience_years}`
        .toLowerCase()
        .includes(term)
    })
  }, [sortedApplications, query, statusFilter])
  const pagination = useTablePagination(visible)

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <Icon name="sort" size={12} className="table-sort-icon-professional" />
    return (
      <Icon 
        name={sortConfig.direction === 'asc' ? 'arrow-up' : 'arrow-down'} 
        size={12} 
        className="table-sort-icon-professional table-sort-icon-professional--active"
      />
    )
  }

  return (
    <section className="professional-panel">
      <div className="professional-header">
        <div>
          <h2 className="professional-title">
            <Icon name="users" size={18} />
            Applicants
          </h2>
          <p className="professional-subtitle">
            Review and manage candidate applications for your clinic
          </p>
        </div>
        
        <div className="professional-controls">
          <div className="professional-search">
            <Icon name="search" size={16} className="search-icon-professional" />
            <input
              type="search"
              value={query}
              placeholder="Search applicants..."
              onChange={(event) => setQuery(event.target.value)}
              className="search-input-professional"
            />
            {query && (
              <button 
                type="button" 
                className="search-clear-professional"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="filter-buttons-professional" role="group" aria-label="Filter applicants by interview status">
          {['All', 'Interview set', 'Not scheduled'].map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-btn-professional ${statusFilter === item ? 'active' : ''}`}
              onClick={() => setStatusFilter(item)}
            >
              {item} <span className="filter-count-professional">{counts[item]}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="professional-error" role="alert">
          <Icon name="alert" size={14} />
          <span>{error}</span>
          <button type="button" className="error-retry-professional" onClick={refresh}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="professional-loading">
          <div className="loading-spinner-professional"></div>
          <p>Loading applicants...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="professional-empty">
          <div className="empty-icon-professional">
            <Icon name="users" size={24} />
          </div>
          <h3>No applicants found</h3>
          <p>
            {applications.length === 0
              ? 'Applications will appear here once candidates apply.'
              : 'No applicants match your search or filter.'}
          </p>
          {applications.length > 0 && (
            <div className="empty-actions">
              {query && (
                <button
                  type="button"
                  className="btn-clear-search-professional"
                  onClick={() => setQuery('')}
                >
                  Clear Search
                </button>
              )}
              {statusFilter !== 'All' && (
                <button
                  type="button"
                  className="btn-clear-search-professional"
                  onClick={() => setStatusFilter('All')}
                >
                  Clear Filter
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="professional-table-container">
          <div className="professional-table-wrapper">
            <table className="professional-table">
              <thead>
                <tr>
                  <th className="table-number" scope="col">No.</th>
                  <th 
                    className="sortable"
                    onClick={() => handleSort('full_name')}
                  >
                    <span>Candidate</span>
                    <SortIcon columnKey="full_name" />
                  </th>
                  <th 
                    className="sortable"
                    onClick={() => handleSort('vacancy_title')}
                  >
                    <span>Position</span>
                    <SortIcon columnKey="vacancy_title" />
                  </th>
                  <th 
                    className="sortable"
                    onClick={() => handleSort('specialty')}
                  >
                    <span>Specialty</span>
                    <SortIcon columnKey="specialty" />
                  </th>
                  <th 
                    className="sortable"
                    onClick={() => handleSort('experience_years')}
                  >
                    <span>Experience</span>
                    <SortIcon columnKey="experience_years" />
                  </th>
                  <th 
                    className="sortable"
                    onClick={() => handleSort('scheduled')}
                  >
                    <span>Status</span>
                    <SortIcon columnKey="scheduled" />
                  </th>
                  <th className="col-actions-professional">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagination.pageRows.map((item, index) => (
                  <tr 
                    key={item.id} 
                    className={selected?.id === item.id ? 'selected' : ''}
                    onClick={() => setSelected(item)}
                  >
                    <td className="table-number">{pagination.start + index + 1}</td>
                    <td className="col-candidate-professional">
                      <div className="candidate-info-professional">
                        <div className="candidate-avatar-professional">
                          {item.full_name?.charAt(0) || 'C'}
                        </div>
                        <div className="candidate-details-professional">
                          <div className="candidate-name-professional">{item.full_name}</div>
                          <div className="candidate-meta-professional">{item.location || 'Location not set'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="col-position-professional">
                      <div className="position-info-professional">
                        <div className="position-title-professional">{item.vacancy_title}</div>
                        <div className="position-department-professional">Clinic Department</div>
                      </div>
                    </td>
                    <td className="col-specialty-professional">
                      <span className="specialty-badge-professional">
                        {item.specialty || 'Not specified'}
                      </span>
                    </td>
                    <td className="col-experience-professional">
                      {item.experience_years || 0} years
                    </td>
                    <td className="col-status-professional">
                      <div className={`status-indicator-professional ${item.scheduled ? 'status-scheduled-professional' : 'status-pending-professional'}`}>
                        <span className="status-dot-professional"></span>
                        <span>
                          {item.scheduled ? 'Scheduled' : 'Pending'}
                        </span>
                      </div>
                    </td>
                    <td className="col-actions-professional" onClick={(e) => e.stopPropagation()}>
                      <div className="action-buttons-professional">
                        <button 
                          type="button" 
                          className="btn-action-professional btn-view-professional"
                          onClick={() => setSelected(item)}
                          aria-label={`View ${item.full_name}`}
                        >
                          <Icon name="eye" size={12} />
                          <span>View</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="table-footer-professional">
            <div className="footer-info-professional">
              <TablePagination pagination={pagination} itemLabel="applicants" />
              {query && (
                <span className="search-info-professional">
                  · Filtered by: "{query}"
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job vacancy-drawer--applicant"
            role="dialog"
            aria-modal="true"
            aria-label={`Applicant ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div className="applicant-drawer__identity">
                <span className="applicant-drawer__avatar" aria-hidden="true">
                  {(selected.full_name || '?')
                    .split(' ')
                    .filter(Boolean)
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <div className="applicant-drawer__copy">
                  <span className="eyebrow"><span className="dot" /> Applicant</span>
                  <h3>{selected.full_name}</h3>
                  <p>{selected.vacancy_title} · {selected.specialty || 'Specialty not set'}</p>
                </div>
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
              <button type="button" className="btn btn--ghost btn--sm applicant-drawer__close" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
