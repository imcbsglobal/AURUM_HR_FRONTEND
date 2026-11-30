import Icon from '../../components/ui/Icon'
import PortalShell from '../shared/PortalShell'
import CandidateProfile from './CandidateProfile'
import CandidateVacancies from '../vacancies/CandidateVacancies'
import CandidateApplications from '../applications/CandidateApplications'
import CandidateInterviews from '../applications/CandidateInterviews'

const WORKSPACE = {
  heading: 'Candidate workspace',
  lede: 'Your profile, credentials and applications will live here. Clinics only see what you consent to share.',
  cards: [
    { icon: 'briefcase', title: 'Job openings', note: 'Roles matched to your specialty and city' },
    { icon: 'file', title: 'My applications', note: 'Applications and submitted CVs' },
    { icon: 'calendar', title: 'Interview invites', note: 'Confirmed interview slots from clinics' },
  ],
}

export default function CandidatePortal() {
  return (
    <PortalShell
      role="candidate"
      workspace={WORKSPACE}
      defaultSection="profile"
      renderSidebarDetails={({ candidateProfile }) => (
        <>
          <div className="member-portal__detail-row">
            <span>City</span>
            <strong>{candidateProfile?.location || 'Not set'}</strong>
          </div>
          <div className="member-portal__detail-row">
            <span>Profile</span>
            <strong className={candidateProfile?.details_confirmed ? 'is-good' : 'is-pending'}>
              {candidateProfile?.details_confirmed ? 'Confirmed' : 'Setup pending'}
            </strong>
          </div>
        </>
      )}
      renderMain={({ session, name, activeSection, candidateProfile, setCandidateProfile }) => (
        <>
          {activeSection === 'profile' && (
            <CandidateProfile
              token={session.token}
              name={name}
              onProfileChange={setCandidateProfile}
            />
          )}
          {activeSection === 'Job openings' && <CandidateVacancies profile={candidateProfile} />}
          {activeSection === 'My applications' && <CandidateApplications />}
          {activeSection === 'Interview invites' && <CandidateInterviews />}
          {WORKSPACE.cards.some((card) => card.title === activeSection && !['Job openings', 'My applications', 'Interview invites'].includes(card.title)) && (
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
