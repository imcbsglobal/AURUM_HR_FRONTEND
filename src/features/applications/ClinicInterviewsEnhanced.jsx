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

export default function ClinicInterviewsEnhanced() {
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
      return `${item.full_name} ${item.vacancy_title} ${item.specialty} ${item.interview_date} ${item.interview_time} ${item.interview_note || ''}`
        .toLowerCase()
        .includes(term)
    })
  }, [sortedApplications, filter, query])
  const pagination = useTablePagination(visible)

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <Icon name="sort" size={12} className="table-sort-icon" />
    return (
      <Icon 
        name={sortConfig.direction === 'asc' ? 'arrow-up' : 'arrow-down'} 
        size={12} 
        className="table-sort-icon table-sort-icon--active"
      />
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Selected': return 'var(--teal)'
      case 'Not selected': return 'var(--coral)'
      case 'Pending': return 'var(--amber)'
      default: return 'var(--ink-3)'
    }
  }

  const getStatusBg = (status) => {
    switch (status) {
      case 'Selected': return 'rgba(42, 157, 143, 0.1)'
      case 'Not selected': return 'rgba(212, 91, 85, 0.1)'
      case 'Pending': return 'rgba(249, 176, 0, 0.1)'
      default: return 'rgba(42, 28, 12, 0.05)'
    }
  }

  return (
    <section className="enhanced-panel">
      <div className="enhanced-header">
        <div className="enhanced-header__content">
          <div className="eyebrow enhanced-eyebrow">
            <span className="dot" /> Interview Management
          </div>
          <h2 className="enhanced-title">Scheduled Interviews</h2>
          <p className="enhanced-subtitle">
            Manage interview schedules, track candidate status, and make selection decisions
          </p>
        </div>
        
        <div className="enhanced-controls">
          <div className="enhanced-search">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="search"
              value={query}
              placeholder="Search by candidate, role, date, or notes..."
              onChange={(event) => setQuery(event.target.value)}
              className="search-input"
            />
            {query && (
              <button 
                type="button" 
                className="search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </div>
          
          <div className="enhanced-stats">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{applications.length}</span>
            </div>
            {FILTERS.map((filterType) => (
              filterType !== 'All' && (
                <div 
                  key={filterType}
                  className={`stat-item ${filter === filterType ? 'stat-item-active' : ''}`}
                  onClick={() => setFilter(filterType)}
                  style={{ 
                    cursor: 'pointer',
                    borderColor: filter === filterType ? getStatusColor(filterType) : undefined
                  }}
                >
                  <span className="stat-label">{filterType}</span>
                  <span className="stat-value">{counts[filterType]}</span>
                </div>
              )
            ))}
            <button 
              type="button" 
              className="btn-refresh"
              onClick={refresh}
              disabled={loading}
              aria-label="Refresh data"
            >
              <Icon name="refresh" size={14} />
            </button>
          </div>
        </div>
        
        <div className="filter-buttons">
          {FILTERS.map((filterType) => (
            <button
              key={filterType}
              type="button"
              className={`filter-btn ${filter === filterType ? 'is-active' : ''}`}
              onClick={() => setFilter(filterType)}
              style={{
                backgroundColor: filter === filterType ? getStatusBg(filterType) : 'transparent',
                borderColor: filter === filterType ? getStatusColor(filterType) : 'var(--line)',
                color: filter === filterType ? getStatusColor(filterType) : 'var(--ink-3)',
              }}
            >
              {filterType} <span className="filter-count">{counts[filterType]}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="enhanced-error" role="alert">
          <Icon name="alert" size={16} />
          <span>{error}</span>
          <button type="button" className="error-retry" onClick={refresh}>
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="enhanced-loading">
          <div className="loading-spinner"></div>
          <p>Loading interview schedule...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="enhanced-empty">
          <div className="empty-icon">
            <Icon name="calendar" size={32} />
          </div>
          <h3>No interviews found</h3>
          <p>
            {applications.length === 0
              ? 'Schedule interviews from the applicants dashboard to see them here.'
              : 'No interviews match your current filters. Try a different filter or search term.'}
          </p>
          {applications.length > 0 && (
            <div className="empty-actions">
              <button 
                type="button" 
                className="btn-clear-search"
                onClick={() => setQuery('')}
              >
                Clear Search
              </button>
              <button 
                type="button" 
                className="btn-clear-filter"
                onClick={() => setFilter('All')}
              >
                Clear Filter
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="enhanced-table-container">
          <div className="enhanced-table-wrapper">
            <table className="enhanced-table">
              <thead>
                <tr>
                  <th className="table-number" scope="col">No.</th>
                  <th 
                    className="table-col-date sortable"
                    onClick={() => handleSort('interview_date')}
                  >
                    <span>Interview Date & Time</span>
                    <SortIcon columnKey="interview_date" />
                  </th>
                  <th 
                    className="table-col-candidate sortable"
                    onClick={() => handleSort('full_name')}
                  >
                    <span>Candidate</span>
                    <SortIcon columnKey="full_name" />
                  </th>
                  <th 
                    className="table-col-position sortable"
                    onClick={() => handleSort('vacancy_title')}
                  >
                    <span>Position</span>
                    <SortIcon columnKey="vacancy_title" />
                  </th>
                  <th 
                    className="table-col-status sortable"
                    onClick={() => handleSort('selection_status')}
                  >
                    <span>Selection Status</span>
                    <SortIcon columnKey="selection_status" />
                  </th>
                  <th className="table-col-notes">Interview Notes</th>
                  <th className="table-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagination.pageRows.map((item, index) => (
                  <tr 
                    key={item.id} 
                    className={`table-row ${selected?.id === item.id ? 'is-selected' : ''}`}
                    onClick={() => setSelected(item)}
                  >
                    <td className="table-number">{pagination.start + index + 1}</td>
                    <td className="table-col-date">
                      <div className="interview-time">
                        <div className="date-display">
                          <strong className="date-day">
                            {item.interview_date ? new Date(item.interview_date).toLocaleDateString('en-US', { 
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            }) : 'Not set'}
                          </strong>
                          <span className="time-slot">
                            {item.interview_time || 'Time not set'}
                          </span>
                        </div>
                        {item.interview_date && (
                          <div className="date-relative">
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
                    <td className="table-col-candidate">
                      <div className="candidate-info">
                        <div className="candidate-avatar" style={{ 
                          background: `linear-gradient(135deg, ${getStatusColor(item.selection_status)}, ${getStatusColor(item.selection_status)}80)`
                        }}>
                          {item.full_name?.charAt(0) || 'C'}
                        </div>
                        <div className="candidate-details">
                          <strong className="candidate-name">{item.full_name}</strong>
                          <span className="candidate-specialty">{item.specialty || 'No specialty'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="table-col-position">
                      <div className="position-info">
                        <strong className="position-title">{item.vacancy_title}</strong>
                        <div className="position-meta">
                          <span className="experience-badge">
                            <Icon name="briefcase" size={12} />
                            {item.experience_years || 0} yrs
                          </span>
                          <span className="location-badge">
                            <Icon name="map-pin" size={12} />
                            {item.location || 'Remote'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="table-col-status">
                      <div 
                        className="selection-status"
                        style={{
                          backgroundColor: getStatusBg(item.selection_status),
                          borderColor: getStatusColor(item.selection_status),
                          color: getStatusColor(item.selection_status),
                        }}
                      >
                        <span className="status-indicator"></span>
                        <strong>{item.selection_status}</strong>
                      </div>
                    </td>
                    <td className="table-col-notes">
                      <div className="interview-notes">
                        {item.interview_note ? (
                          <>
                            <p className="notes-preview">{item.interview_note}</p>
                            {item.interview_note.length > 100 && (
                              <button 
                                type="button" 
                                className="btn-view-notes"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelected(item)
                                }}
                              >
                                View full notes
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="no-notes">No notes added</span>
                        )}
                      </div>
                    </td>
                    <td className="table-col-actions" onClick={(e) => e.stopPropagation()}>
                      <div className="action-buttons">
                        <button 
                          type="button" 
                          className="btn-action btn-view-details"
                          onClick={() => setSelected(item)}
                          aria-label={`View details for ${item.full_name}`}
                        >
                          <Icon name="eye" size={14} />
                        </button>
                        <button 
                          type="button" 
                          className="btn-action btn-reschedule"
                          onClick={() => setSelected(item)}
                          aria-label={`Reschedule interview for ${item.full_name}`}
                        >
                          <Icon name="calendar" size={14} />
                        </button>
                        <button 
                          type="button" 
                          className="btn-action btn-feedback"
                          onClick={() => setSelected(item)}
                          aria-label={`Add feedback for ${item.full_name}`}
                        >
                          <Icon name="message-square" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="table-footer">
            <div className="footer-info">
              <TablePagination pagination={pagination} itemLabel="interviews" />
              {query && (
                <span className="search-info">
                  · Filtered by: "{query}"
                </span>
              )}
              {filter !== 'All' && (
                <span className="filter-info">
                  · Status: <strong style={{ color: getStatusColor(filter) }}>{filter}</strong>
                </span>
              )}
            </div>
            <div className="footer-actions">
              <button type="button" className="btn-footer btn-add-interview">
                <Icon name="plus" size={14} />
                Add Interview
              </button>
              <button type="button" className="btn-footer btn-bulk-actions">
                <Icon name="more-horizontal" size={14} />
                Bulk Actions
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="enhanced-drawer-backdrop" onMouseDown={() => setSelected(null)}>
          <aside
            className="enhanced-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`Interview details: ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="drawer-header">
              <div className="drawer-title">
                <div className="eyebrow drawer-eyebrow">
                  <span className="dot" /> Interview Details
                </div>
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
              <div className="drawer-header-actions">
                <div 
                  className="drawer-status-badge"
                  style={{
                    backgroundColor: getStatusBg(selected.selection_status),
                    borderColor: getStatusColor(selected.selection_status),
                    color: getStatusColor(selected.selection_status),
                  }}
                >
                  {selected.selection_status}
                </div>
                <button
                  type="button"
                  className="btn-drawer btn-print"
                  aria-label="Print interview details"
                >
                  <Icon name="printer" size={16} />
                </button>
                <button
                  type="button"
                  className="drawer-close"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            </header>
            
            <div className="drawer-content">
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="user" size={16} />
                  Candidate Profile
                </h4>
                <ApplicationDetail application={selected} showSelection />
              </div>
              
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="calendar" size={16} />
                  Interview Schedule
                </h4>
                <InterviewScheduleForm
                  key={`schedule-${selected.id}`}
                  application={selected}
                  onSaved={applyUpdate}
                />
              </div>
              
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="target" size={16} />
                  Selection Decision
                </h4>
                <SelectionControl
                  key={`selection-${selected.id}`}
                  application={selected}
                  onChanged={applyUpdate}
                />
              </div>
              
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="file-text" size={16} />
                  Interview Notes & Feedback
                </h4>
                <div className="notes-section">
                  <textarea 
                    className="notes-input"
                    placeholder="Add interview notes, feedback, and evaluation..."
                    rows={6}
                    defaultValue={selected.interview_note || ''}
                  />
                  <div className="notes-actions">
                    <button 
                      type="button" 
                      className="btn-save-notes"
                      onClick={() => {
                        // Handle save notes
                        setSelected(null)
                      }}
                    >
                      Save Notes
                    </button>
                    <button 
                      type="button" 
                      className="btn-clear-notes"
                      onClick={() => setSelected(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <footer className="drawer-footer">
              <button 
                type="button" 
                className="btn-drawer-action btn-secondary"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              <button 
                type="button" 
                className="btn-drawer-action btn-primary"
                onClick={() => {
                  // Handle save all changes
                  setSelected(null)
                }}
              >
                Save All Changes
              </button>
            </footer>
          </aside>
        </div>
      )}
    </section>
  )
}
