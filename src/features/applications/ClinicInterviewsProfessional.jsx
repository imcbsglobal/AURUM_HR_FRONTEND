import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import ApplicationDetail from './ApplicationDetail'
import InterviewScheduleForm from './InterviewScheduleForm'
import SelectionControl from './SelectionControl'
import { statusTone } from './utils'

const FILTERS = ['All', 'Selected', 'Not selected', 'Pending']

export default function ClinicInterviewsProfessional() {
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: 'interview_date', direction: 'asc' })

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
      const data = await applicationsApi.listClinic(token, { scheduled: 'true' })
      setApplications(data)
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

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const counts = useMemo(() => ({
    All: applications.length,
    Selected: applications.filter((item) => item.selection_status === 'Selected').length,
    'Not selected': applications.filter((item) => item.selection_status === 'Not selected').length,
    Pending: applications.filter((item) => item.selection_status === 'Pending').length,
  }), [applications])

  const sortedApplications = useMemo(() => {
    if (!sortConfig.key) return applications
    
    return [...applications].sort((a, b) => {
      let aVal = a[sortConfig.key]
      let bVal = b[sortConfig.key]
      
      // Handle special cases
      if (sortConfig.key === 'interview_date') {
        if (!a.scheduled && !b.scheduled) return 0
        if (!a.scheduled) return 1
        if (!b.scheduled) return -1
        aVal = new Date(a.interview_date)
        bVal = new Date(b.interview_date)
      }
      
      if (sortConfig.key === 'selection_status') {
        const statusOrder = { 'Selected': 1, 'Pending': 2, 'Not selected': 3 }
        aVal = statusOrder[a.selection_status] || 4
        bVal = statusOrder[b.selection_status] || 4
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [applications, sortConfig])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return sortedApplications.filter((item) => {
      if (filter !== 'All' && item.selection_status !== filter) return false
      if (!term) return true
      return `${item.full_name} ${item.vacancy_title} ${item.specialty} ${item.interview_date} ${item.interview_time}`
        .toLowerCase()
        .includes(term)
    })
  }, [sortedApplications, filter, query])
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

  const getStatusClass = (status) => {
    switch (status) {
      case 'Selected': return 'status-selected-professional'
      case 'Not selected': return 'status-not-selected-professional'
      case 'Pending': return 'status-pending-professional'
      default: return ''
    }
  }

  return (
    <section className="professional-panel">
      <div className="professional-header">
        <div>
          <h2 className="professional-title">
            <Icon name="calendar" size={18} />
            Interviews
          </h2>
          <p className="professional-subtitle">
            Manage scheduled interviews and track selection decisions
          </p>
        </div>
        
        <div className="professional-controls">
          <div className="professional-search">
            <Icon name="search" size={16} className="search-icon-professional" />
            <input
              type="search"
              value={query}
              placeholder="Search interviews..."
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
        
        <div className="filter-buttons-professional">
          {FILTERS.map((filterType) => (
            <button
              key={filterType}
              type="button"
              className={`filter-btn-professional ${filter === filterType ? 'active' : ''}`}
              onClick={() => setFilter(filterType)}
            >
              {filterType} <span className="filter-count-professional">{counts[filterType]}</span>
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
          <p>Loading interviews...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="professional-empty">
          <div className="empty-icon-professional">
            <Icon name="calendar" size={24} />
          </div>
          <h3>No interviews found</h3>
          <p>
            {applications.length === 0
              ? 'Schedule interviews from the applicants dashboard.'
              : 'No interviews match your current filters.'}
          </p>
          {applications.length > 0 && (
            <div className="empty-actions">
              <button 
                type="button" 
                className="btn-clear-search-professional"
                onClick={() => setQuery('')}
              >
                Clear Search
              </button>
              <button 
                type="button" 
                className="btn-clear-search-professional"
                onClick={() => setFilter('All')}
              >
                Clear Filter
              </button>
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
                    className="sortable col-date-professional"
                    onClick={() => handleSort('interview_date')}
                  >
                    <span>Date & Time</span>
                    <SortIcon columnKey="interview_date" />
                  </th>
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
                    className="sortable col-interview-status-professional"
                    onClick={() => handleSort('selection_status')}
                  >
                    <span>Status</span>
                    <SortIcon columnKey="selection_status" />
                  </th>
                  <th className="col-notes-professional">Notes</th>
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
                    <td className="col-date-professional">
                      <div className="interview-time-professional">
                        <div className="date-display-professional">
                          <div className="date-day-professional">
                            {item.interview_date ? new Date(item.interview_date).toLocaleDateString('en-US', { 
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            }) : 'Not set'}
                          </div>
                          <div className="time-slot-professional">
                            {item.interview_time || 'Time not set'}
                          </div>
                        </div>
                        {item.interview_date && (
                          <div className="date-relative-professional">
                            {(() => {
                              const interviewDate = new Date(item.interview_date)
                              const today = new Date()
                              const diffTime = interviewDate - today
                              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                              
                              if (diffDays === 0) return 'Today'
                              if (diffDays === 1) return 'Tomorrow'
                              if (diffDays > 1) return `In ${diffDays} days`
                              if (diffDays === -1) return 'Yesterday'
                              return `${Math.abs(diffDays)} days ago`
                            })()}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="candidate-info-professional">
                        <div className="candidate-avatar-professional">
                          {item.full_name?.charAt(0) || 'C'}
                        </div>
                        <div className="candidate-details-professional">
                          <div className="candidate-name-professional">{item.full_name}</div>
                          <div className="candidate-meta-professional">{item.specialty || 'No specialty'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="position-info-professional">
                        <div className="position-title-professional">{item.vacancy_title}</div>
                        <div className="position-department-professional">Clinic Department</div>
                      </div>
                    </td>
                    <td className="col-interview-status-professional">
                      <div className={`selection-status-professional ${getStatusClass(item.selection_status)}`}>
                        <span>{item.selection_status}</span>
                      </div>
                    </td>
                    <td className="col-notes-professional">
                      <div className="interview-notes-professional">
                        {item.interview_note ? (
                          <>
                            <p className="notes-preview-professional">{item.interview_note}</p>
                            {item.interview_note.length > 100 && (
                              <button 
                                type="button" 
                                className="btn-view-notes-professional"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelected(item)
                                }}
                              >
                                View notes
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="no-notes-professional">No notes</span>
                        )}
                      </div>
                    </td>
                    <td className="col-actions-professional" onClick={(e) => e.stopPropagation()}>
                      <div className="action-buttons-professional">
                        <button 
                          type="button" 
                          className="btn-action-professional btn-view-details-professional"
                          onClick={() => setSelected(item)}
                          aria-label={`View ${item.full_name}`}
                        >
                          <Icon name="eye" size={12} />
                        </button>
                        <button 
                          type="button" 
                          className="btn-action-professional btn-reschedule-professional"
                          onClick={() => setSelected(item)}
                          aria-label={`Reschedule ${item.full_name}`}
                        >
                          <Icon name="calendar" size={12} />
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
              <TablePagination pagination={pagination} itemLabel="interviews" />
              {query && (
                <span className="search-info-professional">
                  · Filtered by: "{query}"
                </span>
              )}
              {filter !== 'All' && (
                <span className="search-info-professional">
                  · Status: <strong>{filter}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="vacancy-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="vacancy-drawer vacancy-drawer--job"
            role="dialog"
            aria-modal="true"
            aria-label={`Interview ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="vacancy-drawer__head">
              <div>
                <span className="eyebrow"><span className="dot" /> Interview</span>
                <h3>{selected.full_name}</h3>
                <p>
                  {selected.interview_date ? new Date(selected.interview_date).toLocaleDateString('en-US', { 
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'Date not set'}
                  {selected.interview_time && ` · ${selected.interview_time}`}
                </p>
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
