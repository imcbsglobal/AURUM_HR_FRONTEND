import Icon from '../../components/ui/Icon'
import { cvHref, statusTone, valueOrDash } from './utils'

function DetailRow({ label, value, wide = false }) {
  return (
    <div className={`app-detail__row${wide ? ' app-detail__row--wide' : ''}`}>
      <span>{label}</span>
      <strong>{valueOrDash(value)}</strong>
    </div>
  )
}

export default function ApplicationDetail({
  application,
  footer,
  showSelection = false,
  showWorkflowStatus = true,
}) {
  const href = cvHref(application.cv_url)

  return (
    <div className="app-detail">
      <div className="app-detail__band">
        {showWorkflowStatus && (
          <span className={`app-status app-status--${statusTone(application.status)}`}>
            {application.status}
          </span>
        )}
        <span>Applied {valueOrDash(application.applied)}</span>
        {showWorkflowStatus && application.shared_at && (
          <span>Shared {application.shared_at}</span>
        )}
      </div>

      <section className="app-detail__section">
        <h4>Candidate</h4>
        <div className="app-detail__grid">
          <DetailRow label="Full name" value={application.full_name} />
          <DetailRow label="Email" value={application.email} />
          <DetailRow label="Mobile" value={application.phone} />
          <DetailRow label="City" value={application.location} />
          <DetailRow label="Specialty" value={application.specialty} />
          <DetailRow label="Experience" value={`${application.experience_years || 0} years`} />
          <DetailRow label="Council reg. no." value={application.registration_number} />
          <DetailRow label="Profile confirmed" value={application.details_confirmed ? 'Yes' : 'No'} />
        </div>
      </section>

      <section className="app-detail__section">
        <h4>Interview</h4>
        {application.scheduled ? (
          <div className="app-detail__grid">
            <DetailRow label="Date" value={application.interview_date} />
            <DetailRow label="Time" value={application.interview_time} />
            {showSelection && <DetailRow label="Selection" value={application.selection_status} wide />}
            {application.interview_note && (
              <DetailRow label="Note" value={application.interview_note} wide />
            )}
          </div>
        ) : (
          <>
            <p className="app-detail__muted">No interview scheduled yet.</p>
            {showSelection && (
              <div className="app-detail__band app-detail__band--tight">
                <span className={`app-status app-status--${statusTone(application.selection_status)}`}>
                  {application.selection_status}
                </span>
              </div>
            )}
          </>
        )}
      </section>

      <section className="app-detail__section">
        <h4>Professional details</h4>
        <div className="app-detail__text">
          <span>Education</span>
          <p>{valueOrDash(application.education)}</p>
        </div>
        <div className="app-detail__text">
          <span>Skills</span>
          <p>{valueOrDash(application.skills)}</p>
        </div>
        <div className="app-detail__text">
          <span>Summary</span>
          <p>{valueOrDash(application.summary)}</p>
        </div>
      </section>

      <section className="app-detail__section">
        <h4>Curriculum vitae</h4>
        {href ? (
          <div className="app-cv">
            <span className="app-cv__icon"><Icon name="file" size={19} /></span>
            <div>
              <strong>{valueOrDash(application.cv_name)}</strong>
              <span>Attached with this application</span>
            </div>
            <a className="link-arrow" href={href} target="_blank" rel="noreferrer">
              Open CV <Icon name="arrow" size={14} />
            </a>
          </div>
        ) : (
          <p className="app-detail__muted">No CV was attached to this application.</p>
        )}
      </section>

      {footer && <div className="app-detail__footer">{footer}</div>}
    </div>
  )
}
