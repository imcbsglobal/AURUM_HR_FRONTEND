import Icon from '../../components/ui/Icon'
import PortalShell from '../shared/PortalShell'
import ClinicDetails from './ClinicDetails'
import ClinicVacancies from '../vacancies/ClinicVacancies'
import ClinicApplications from '../applications/ClinicApplications'
import ClinicInterviews from '../applications/ClinicInterviews'

const WORKSPACE = {
  heading: 'Clinic workspace',
  lede: 'Your vacancies, applications and interviews will live here. AURUM verifies the clinic before anything goes live.',
  cards: [
    { icon: 'briefcase', title: 'Vacancies', note: 'Create roles and manage listing status' },
    { icon: 'users', title: 'Applicants', note: 'Shared profiles to screen and compare' },
    { icon: 'calendar', title: 'Interviews', note: 'Scheduled slots and selection decisions' },
  ],
}

export default function ClinicPortal() {
  return (
    <PortalShell
      role="clinic"
      workspace={WORKSPACE}
      defaultSection="overview"
      renderSidebarDetails={({ clinicProfile }) => (
        <>
          <div className="member-portal__detail-row">
            <span>City</span>
            <strong>{clinicProfile.city || 'Not set'}</strong>
          </div>
          <div className="member-portal__detail-row">
            <span>Phone</span>
            <strong>{clinicProfile.phone || 'Not set'}</strong>
          </div>
        </>
      )}
      renderMain={({ user, clinicProfile, name, activeSection }) => (
        <>
          {activeSection === 'overview' && (
            <div className="portal__grid">
              {WORKSPACE.cards.map((item) => (
                <article className="portal__card" key={item.title}>
                  <span className="portal__icon">
                    <Icon name={item.icon} size={19} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.note}</p>
                  <span className="portal__status">Ready</span>
                </article>
              ))}
            </div>
          )}
          {activeSection === 'clinic' && (
            <ClinicDetails clinicProfile={clinicProfile} user={user} name={name} />
          )}
          {activeSection === 'Vacancies' && <ClinicVacancies />}
          {activeSection === 'Applicants' && <ClinicApplications />}
          {activeSection === 'Interviews' && <ClinicInterviews />}
          {WORKSPACE.cards.some((card) => card.title === activeSection && !['Vacancies', 'Applicants', 'Interviews'].includes(card.title)) && (
            <div className="candidate-placeholder">
              <span className="candidate-placeholder__icon">
                <Icon name={WORKSPACE.cards.find((card) => card.title === activeSection).icon} size={24} />
              </span>
              <h2>{activeSection}</h2>
              <p>{WORKSPACE.cards.find((card) => card.title === activeSection).note}</p>
              <span className="tag">Queued for this build</span>
            </div>
          )}
        </>
      )}
    />
  )
}
