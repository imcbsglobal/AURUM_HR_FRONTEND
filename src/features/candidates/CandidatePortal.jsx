import { useState } from 'react'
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
    { icon: 'briefcase', title: 'Job openings', note: 'Browse roles, saved jobs and interview invites.' },
  ],
}

function JobOpeningsHub({ profile, onOpenProfile }) {
  const [tab, setTab] = useState('jobs')

  return (
    <section className="vacancy-panel vacancy-panel--jobs job-hub">
      <header className="job-hub__hero">
        <div className="job-hub__hero-copy">
          <p className="job-hub__eyebrow">
            <span className="job-hub__eyebrow-dot" aria-hidden="true" />
            Careers
          </p>
          <h2 className="job-hub__title">Job openings</h2>
          <p className="job-hub__lead">
            Browse roles, track applications, and review interview invites in one place.
          </p>
        </div>
        <div className="job-hub__hero-aside" aria-hidden="true">
          <span className="job-hub__hero-icon">
            <Icon name="briefcase" size={22} strokeWidth={1.75} />
          </span>
        </div>
      </header>

      <div className="job-hub__tabs-wrap" role="tablist" aria-label="Job openings sections">
        <button
          type="button"
          role="tab"
          id="job-hub-tab-jobs"
          aria-selected={tab === 'jobs'}
          aria-controls="job-hub-panel-jobs"
          className={`job-hub__tab${tab === 'jobs' ? ' is-active' : ''}`}
          onClick={() => setTab('jobs')}
        >
          Browse jobs
        </button>
        <button
          type="button"
          role="tab"
          id="job-hub-tab-saved"
          aria-selected={tab === 'saved'}
          aria-controls="job-hub-panel-saved"
          className={`job-hub__tab${tab === 'saved' ? ' is-active' : ''}`}
          onClick={() => setTab('saved')}
        >
          Saved jobs
        </button>
        <button
          type="button"
          role="tab"
          id="job-hub-tab-applied"
          aria-selected={tab === 'applied'}
          aria-controls="job-hub-panel-applied"
          className={`job-hub__tab${tab === 'applied' ? ' is-active' : ''}`}
          onClick={() => setTab('applied')}
        >
          Applied jobs
        </button>
        <button
          type="button"
          role="tab"
          id="job-hub-tab-interviews"
          aria-selected={tab === 'interviews'}
          aria-controls="job-hub-panel-interviews"
          className={`job-hub__tab${tab === 'interviews' ? ' is-active' : ''}`}
          onClick={() => setTab('interviews')}
        >
          Interview invites
        </button>
      </div>

      <div className="job-hub__panel">
        <div
          id="job-hub-panel-jobs"
          role="tabpanel"
          aria-labelledby="job-hub-tab-jobs"
          hidden={tab !== 'jobs'}
        >
          {tab === 'jobs' && <CandidateVacancies profile={profile} embedded onOpenProfile={onOpenProfile} />}
        </div>
        <div
          id="job-hub-panel-saved"
          role="tabpanel"
          aria-labelledby="job-hub-tab-saved"
          hidden={tab !== 'saved'}
        >
          {tab === 'saved' && <CandidateVacancies profile={profile} embedded savedOnly />}
        </div>
        <div
          id="job-hub-panel-applied"
          role="tabpanel"
          aria-labelledby="job-hub-tab-applied"
          hidden={tab !== 'applied'}
        >
          {tab === 'applied' && <CandidateApplications embedded />}
        </div>
        <div
          id="job-hub-panel-interviews"
          role="tabpanel"
          aria-labelledby="job-hub-tab-interviews"
          hidden={tab !== 'interviews'}
        >
          {tab === 'interviews' && <CandidateInterviews embedded />}
        </div>
      </div>
    </section>
  )
}

export default function CandidatePortal() {
  return (
    <PortalShell
      role="candidate"
      workspace={WORKSPACE}
      defaultSection="Job openings"
      renderSidebarDetails={({ candidateProfile }) => (
        <>
          <div className="sh__meta-row">
            <span>City</span>
            <strong>{candidateProfile?.location || 'Not set'}</strong>
          </div>
          <div className="sh__meta-row">
            <span>Profile</span>
            <strong className={candidateProfile?.details_confirmed ? 'sh__meta-good' : 'sh__meta-warn'}>
              {candidateProfile?.details_confirmed ? 'Confirmed' : 'Setup pending'}
            </strong>
          </div>
        </>
      )}
      renderMain={({ session, name, activeSection, candidateProfile, setCandidateProfile, setActiveSection }) => (
        <>
          {activeSection === 'profile' && (
            <CandidateProfile token={session.token} name={name} onProfileChange={setCandidateProfile} />
          )}
          {activeSection === 'Job openings' && <JobOpeningsHub profile={candidateProfile} onOpenProfile={() => setActiveSection('profile')} />}
          {WORKSPACE.cards.some((c) => c.title === activeSection && c.title !== 'Job openings') && (
            <div className="psh-placeholder">
              <span className="psh-placeholder__icon">
                <Icon name={WORKSPACE.cards.find((c) => c.title === activeSection).icon} size={22} />
              </span>
              <h2>{activeSection}</h2>
              <p>{WORKSPACE.cards.find((c) => c.title === activeSection).note}</p>
              <span className="psh-tag">Coming soon</span>
            </div>
          )}
        </>
      )}
    />
  )
}
