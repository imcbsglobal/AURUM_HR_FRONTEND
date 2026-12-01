import { useCallback, useEffect, useMemo, useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'
import { TablePagination, useTablePagination } from '../../components/ui/TablePagination'
import ApplicationDetail from './ApplicationDetail'
import InterviewScheduleForm from './InterviewScheduleForm'

export default function ClinicApplicationsEnhanced() {
  const [applications, setApplications] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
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
      
      if (sortConfig.key === 'interview_date' && a.scheduled && b.scheduled) {
        aVal = new Date(a.interview_date)
        bVal = new Date(b.interview_date)
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [applications, sortConfig])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return sortedApplications
    return sortedApplications.filter((item) =>
      `${item.full_name} ${item.specialty} ${item.vacancy_title} ${item.location} ${item.experience_years}`
        .toLowerCase()
        .includes(term)
    )
  }, [sortedApplications, query])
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

  return (
    <section className="enhanced-panel">
      <div className="enhanced-header">
        <div className="enhanced-header__content">
          <div className="eyebrow enhanced-eyebrow">
            <span className="dot" /> Your Clinic
          </div>
          <h2 className="enhanced-title">Applicants Dashboard</h2>
          <p className="enhanced-subtitle">
            Manage and review applicants shared by AURUM HR after candidate consent
          </p>
        </div>
        
        <div className="enhanced-controls">
          <div className="enhanced-search">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="search"
              value={query}
              placeholder="Search applicants by name, specialty, or role..."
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
            <div className="stat-item">
              <span className="stat-label">With Interview</span>
              <span className="stat-value">
                {applications.filter(app => app.scheduled).length}
              </span>
            </div>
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
          <p>Loading applicants data...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="enhanced-empty">
          <div className="empty-icon">
            <Icon name="users" size={32} />
          </div>
          <h3>No applicants found</h3>
          <p>
            {applications.length === 0 
              ? 'Applications shared by AURUM will appear here once candidates consent.'
              : 'No applicants match your search criteria. Try a different search term.'}
          </p>
          {applications.length > 0 && (
            <button 
              type="button" 
              className="btn-clear-search"
              onClick={() => setQuery('')}
            >
              Clear Search
            </button>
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
                    className="table-col-name sortable"
                    onClick={() => handleSort('full_name')}
                  >
                    <span>Candidate</span>
                    <SortIcon columnKey="full_name" />
                  </th>
                  <th 
                    className="table-col-role sortable"
                    onClick={() => handleSort('vacancy_title')}
                  >
                    <span>Position</span>
                    <SortIcon columnKey="vacancy_title" />
                  </th>
                  <th 
                    className="table-col-specialty sortable"
                    onClick={() => handleSort('specialty')}
                  >
                    <span>Specialty</span>
                    <SortIcon columnKey="specialty" />
                  </th>
                  <th 
                    className="table-col-experience sortable"
                    onClick={() => handleSort('experience_years')}
                  >
                    <span>Experience</span>
                    <SortIcon columnKey="experience_years" />
                  </th>
                  <th 
                    className="table-col-status sortable"
                    onClick={() => handleSort('scheduled')}
                  >
                    <span>Interview Status</span>
                    <SortIcon columnKey="scheduled" />
                  </th>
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
                    <td className="table-col-name">
                      <div className="candidate-info">
                        <div className="candidate-avatar">
                          {item.full_name?.charAt(0) || 'C'}
                        </div>
                        <div className="candidate-details">
                          <strong className="candidate-name">{item.full_name}</strong>
                          <span className="candidate-location">{item.location || 'Location not set'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="table-col-role">
                      <div className="role-info">
                        <strong className="role-title">{item.vacancy_title}</strong>
                        <span className="role-department">Clinic Department</span>
                      </div>
                    </td>
                    <td className="table-col-specialty">
                      <span className={`specialty-badge ${item.specialty ? 'has-specialty' : 'no-specialty'}`}>
                        {item.specialty || 'Not specified'}
                      </span>
                    </td>
                    <td className="table-col-experience">
                      {item.experience_years || 0} years
                    </td>
                    <td className="table-col-status">
                      <div className={`status-indicator ${item.scheduled ? 'scheduled' : 'pending'}`}>
                        <span className="status-dot"></span>
                        <span className="status-text">
                          {item.scheduled 
                            ? `Scheduled: ${item.interview_date || 'Date set'}`
                            : 'Awaiting schedule'
                          }
                        </span>
                      </div>
                    </td>
                    <td className="table-col-actions" onClick={(e) => e.stopPropagation()}>
                      <div className="action-buttons">
                        <button 
                          type="button" 
                          className="btn-action btn-view"
                          onClick={() => setSelected(item)}
                          aria-label={`View details for ${item.full_name}`}
                        >
                          <Icon name="eye" size={14} />
                          <span>View</span>
                        </button>
                        <button 
                          type="button" 
                          className="btn-action btn-schedule"
                          onClick={() => setSelected(item)}
                          aria-label={`Schedule interview for ${item.full_name}`}
                        >
                          <Icon name="calendar" size={14} />
                          <span>Schedule</span>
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
              <TablePagination pagination={pagination} itemLabel="applicants" />
              {query && (
                <span className="search-info">
                  · Filtered by: "{query}"
                </span>
              )}
            </div>
            <div className="footer-actions">
              <button type="button" className="btn-footer btn-bulk">
                <Icon name="mail" size={14} />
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
            aria-label={`Applicant details: ${selected.full_name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="drawer-header">
              <div className="drawer-title">
                <div className="eyebrow drawer-eyebrow">
                  <span className="dot" /> Applicant Details
                </div>
                <h3>{selected.full_name}</h3>
                <p>{selected.vacancy_title} · {selected.specialty || 'Specialty not set'}</p>
              </div>
              <div className="drawer-header-actions">
                <button
                  type="button"
                  className="btn-drawer btn-print"
                  aria-label="Print details"
                >
                  <Icon name="printer" size={16} />
                </button>
                <button
                  type="button"
                  className="btn-drawer btn-share"
                  aria-label="Share profile"
                >
                  <Icon name="share" size={16} />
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
                  Candidate Information
                </h4>
                <ApplicationDetail application={selected} />
              </div>
              
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="calendar" size={16} />
                  Interview Scheduling
                </h4>
                <InterviewScheduleForm
                  key={`schedule-${selected.id}`}
                  application={selected}
                  onSaved={applyUpdate}
                />
              </div>
              
              <div className="drawer-section">
                <h4 className="section-title">
                  <Icon name="file-text" size={16} />
                  Notes & Evaluation
                </h4>
                <div className="notes-section">
                  <textarea 
                    className="notes-input"
                    placeholder="Add your evaluation notes here..."
                    rows={4}
                  />
                  <div className="notes-actions">
                    <button type="button" className="btn-save-notes">
                      Save Notes
                    </button>
                    <button type="button" className="btn-clear-notes">
                      Clear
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
                  // Handle primary action
                  setSelected(null)
                }}
              >
                Save Changes
              </button>
            </footer>
          </aside>
        </div>
      )}
    </section>
  )
}
