import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../../api'
import Icon from '../../components/ui/Icon'
import PageHeader from './components/PageHeader'
import { useOperations } from './store'

function valueOrDash(value) {
  return value || '—'
}

function cvHref(url) {
  if (!url) return ''
  return /^https?:\/\//.test(url) ? url : `${API_BASE_URL}${url}`
}

export default function Directory({ type }) {
  const {
    clinics,
    candidates,
    clinicLoading,
    clinicError,
    candidateLoading,
    candidateError,
    refreshClinics,
    refreshCandidates,
  } = useOperations()
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(null)

  const isClinic = type === 'clinic'
  const rows = isClinic ? clinics : candidates

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((item) => {
      const haystack = isClinic
        ? `${item.name} ${item.city} ${item.contact} ${item.email} ${item.licence}`.toLowerCase()
        : `${item.name} ${item.specialty} ${item.email} ${item.location}`.toLowerCase()
      return !term || haystack.includes(term)
    })
  }, [rows, query, isClinic])

  const title = isClinic ? 'Clinics' : 'Candidates'
  const showRows = isClinic
    ? (!clinicLoading && !clinicError)
    : (!candidateLoading && !candidateError)

  return (
    <>
      <PageHeader
        eyebrow="Network directory"
        title={title}
        description={
          isClinic
            ? 'Every registered clinic, with the contact details on file.'
            : 'Every registered candidate profile, with the details needed to shortlist them.'
        }
        actions={
          <Link
            className="btn btn--brand btn--sm"
            to={isClinic ? '/operations/candidates' : '/operations/clinics'}
          >
            {isClinic ? 'View candidates' : 'View clinics'}
            <Icon name="arrow" size={15} />
          </Link>
        }
      />

      <section className="ops-card">
        <div className="ops-toolbar">
          <label className="ops-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              placeholder={isClinic ? 'Search clinics, cities, contacts' : 'Search names, specialties, reg. no.'}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>

        {isClinic && clinicLoading && (
          <div className="ops-empty ops-empty--large">
            <Icon name="building" size={22} />
            <strong>Loading registered clinics…</strong>
            <span>Reading clinic profiles from AURUM.</span>
          </div>
        )}

        {isClinic && clinicError && (
          <div className="ops-empty ops-empty--large ops-empty--error">
            <Icon name="close" size={22} />
            <strong>Couldn't load clinics</strong>
            <span>{clinicError}</span>
            <button type="button" className="ops-btn ops-btn--small" onClick={refreshClinics}>
              Try again
            </button>
          </div>
        )}

        {!isClinic && candidateLoading && (
          <div className="ops-empty ops-empty--large">
            <Icon name="users" size={22} />
            <strong>Loading registered candidates…</strong>
            <span>Reading candidate profiles from AURUM.</span>
          </div>
        )}

        {!isClinic && candidateError && (
          <div className="ops-empty ops-empty--large ops-empty--error">
            <Icon name="close" size={22} />
            <strong>Couldn't load candidates</strong>
            <span>{candidateError}</span>
            <button type="button" className="ops-btn ops-btn--small" onClick={refreshCandidates}>
              Try again
            </button>
          </div>
        )}

        {showRows && (
          <div className="ops-table-wrap">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>{isClinic ? 'Clinic' : 'Candidate'}</th>
                  <th>{isClinic ? 'Location' : 'Specialty'}</th>
                  <th>{isClinic ? 'Primary contact' : 'Email'}</th>
                  <th>{isClinic ? 'Email' : 'Experience'}</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <Fragment key={item.id}>
                    <tr>
                      <td>
                        <span className="ops-cell-title">
                          <span className={`ops-cell-icon ops-cell-icon--${type}`}>
                            <Icon name={isClinic ? 'building' : 'badge'} size={15} />
                          </span>
                          <span>
                            <strong>{item.name}</strong>
                            <small>Joined {item.joined}</small>
                          </span>
                        </span>
                      </td>
                      <td>{isClinic ? item.city : item.specialty}</td>
                      <td>{isClinic ? item.contact : valueOrDash(item.email)}</td>
                      <td>{isClinic ? valueOrDash(item.email) : `${item.experience} yrs`}</td>
                      <td>
                        <button
                          type="button"
                          className="ops-btn ops-btn--small ops-btn--quiet"
                          aria-expanded={openId === item.id}
                          onClick={() => setOpenId(openId === item.id ? null : item.id)}
                        >
                          {openId === item.id ? 'Hide' : 'Details'}
                        </button>
                      </td>
                    </tr>

                    {openId === item.id && (
                      <tr className="ops-details-row">
                        <td colSpan={5}>
                          <div className="ops-details-panel">
                            <div className="ops-details-panel__head">
                              <span>
                                <strong>{item.name}</strong>
                                <small>{valueOrDash(item.email)}</small>
                              </span>
                              <button
                                type="button"
                                className="ops-btn ops-btn--small ops-btn--quiet"
                                onClick={() => setOpenId(null)}
                              >
                                Close
                              </button>
                            </div>
                            {isClinic ? (
                              <dl className="ops-details">
                                <dt>Clinic name</dt>
                                <dd>{valueOrDash(item.name)}</dd>
                                <dt>Primary contact</dt>
                                <dd>{valueOrDash(item.contact)}</dd>
                                <dt>Work email</dt>
                                <dd>{valueOrDash(item.email)}</dd>
                                <dt>Mobile number</dt>
                                <dd>{valueOrDash(item.phone)}</dd>
                                <dt>City</dt>
                                <dd>{valueOrDash(item.city)}</dd>
                                <dt>Licence number</dt>
                                <dd>{valueOrDash(item.licence)}</dd>
                                <dt>Username</dt>
                                <dd>{valueOrDash(item.username)}</dd>
                              </dl>
                            ) : (
                              <>
                                <dl className="ops-details">
                                  <dt>Phone</dt>
                                  <dd>{valueOrDash(item.phone)}</dd>
                                  <dt>Location</dt>
                                  <dd>{valueOrDash(item.location)}</dd>
                                  <dt>Experience</dt>
                                  <dd>{item.experience ? `${item.experience} yrs` : '—'}</dd>
                                  <dt>Education</dt>
                                  <dd>{valueOrDash(item.education)}</dd>
                                  <dt>Skills</dt>
                                  <dd>{valueOrDash(item.skills)}</dd>
                                  <dt>Summary</dt>
                                  <dd>{valueOrDash(item.summary)}</dd>
                                  <dt>Profile review</dt>
                                  <dd>{item.details_confirmed ? 'Confirmed by candidate' : 'Awaiting candidate review'}</dd>
                                </dl>
                                {item.resume_url ? (
                                  <div className="ops-cv-preview">
                                    <div className="ops-cv-preview__head">
                                      <div>
                                        <strong>CV preview</strong>
                                        <small>{valueOrDash(item.resume_name)}</small>
                                      </div>
                                      <a
                                        className="ops-btn ops-btn--small"
                                        href={cvHref(item.resume_url)}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        Open CV <Icon name="arrow" size={14} />
                                      </a>
                                    </div>
                                    {/\.pdf(?:$|\?)/i.test(item.resume_name || '') ? (
                                      <iframe
                                        className="ops-cv-preview__frame"
                                        src={cvHref(item.resume_url)}
                                        title={`CV preview for ${item.name}`}
                                      />
                                    ) : (
                                      <div className="ops-cv-preview__fallback">
                                        <Icon name="file" size={22} />
                                        <span>Inline preview is available for PDF. Open the CV to view this file.</span>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span className="ops-details__cv ops-details__cv--muted">No CV uploaded</span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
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
        )}

        <footer className="ops-table-foot">
          {showRows
            ? `Showing ${visible.length} of ${rows.length} ${title.toLowerCase()}`
            : `${title} directory unavailable`}
        </footer>
      </section>
    </>
  )
}
