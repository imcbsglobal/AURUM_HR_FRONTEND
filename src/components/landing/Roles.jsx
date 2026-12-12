import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const ROLES = [
  {
    id: 'for-clinics',
    tone: 'sky',
    icon: 'building',
    kicker: 'Clinic owner / HR / recruiter',
    title: 'Hire candidates for your clinic',
    blurb:
      'From branch setup to a signed offer — one workspace built for dental practices, not generic job boards.',
    steps: [
      'Register clinic (create clinic & branches)',
      'Clinic verification by AURUM review',
      'Create vacancy (role, requirements, type)',
      'Pay & publish — 30-day listing',
      'Review applications (shortlist, screen)',
      'Coordinate interviews with the candidate or AURUM',
      'Select & offer (terms, join date)',
    ],
    action: 'Create a clinic account',
    actionTo: '/login/clinic?mode=register',
  },
  {
    id: 'for-candidates',
    tone: 'violet',
    icon: 'grad',
    kicker: 'Candidate · BDS / MDS',
    title: 'Find jobs, apply, get hired',
    blurb:
      'A profile that shows your real credentials — degrees, registration, certificates — and puts you in front of verified clinics.',
    steps: [
      'Register & create your profile',
      'Choose your specialty & build profile',
      'Add credentials & experience',
      'Verification by AURUM review',
      'Set consent preferences',
      'Find & apply for jobs',
    ],
    action: 'Create your profile',
    actionTo: '/login/candidate?mode=register',
  },
]

const OPS_STEPS = [
  { title: 'Moderation & verification', note: 'Clinics, vacancies and candidate credentials' },
  { title: 'Assisted hire (optional)', note: 'Source, screen and share consented profiles' },
  { title: 'Interview coordination', note: 'Schedule, reminders and feedback loops' },
  { title: 'Proof & compliance review', note: 'Credentials, scope and role fit' },
  { title: 'Platform oversight', note: 'Billing, audit, access control and support' },
]

export default function Roles() {
  return (
    <section className="section roles" id="roles">
      <div className="container">
        <div className="head head--center">
          <Reveal as="div" className="eyebrow">
            <Icon name="users" size={14} />
            Choose your role
          </Reveal>
          <Reveal as="h2" delay={70}>
            Three doors into the <span className="serif grad-text">network.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            Everyone starts on the same landing page — then lands in a workspace shaped for exactly
            what they need to do next.
          </Reveal>
        </div>

        <div className="roles__grid">
          {ROLES.map((role, index) => (
            <Reveal key={role.id} delay={index * 110} className={`role role--${role.tone}`} id={role.id}>
              <div className="role__head">
                <span className="role__icon">
                  <Icon name={role.icon} size={22} />
                </span>
                <div>
                  <span className="role__kicker">{role.kicker}</span>
                  <h3>{role.title}</h3>
                </div>
              </div>

              <p className="role__blurb">{role.blurb}</p>

              <ol className="steps">
                {role.steps.map((step, i) => (
                  <li key={step}>
                    <span className="steps__num">{String(i + 1).padStart(2, '0')}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <Link className="role__action role__action--button" to={role.actionTo}>
                {role.action}
                <Icon name="arrow" size={16} />
              </Link>
            </Reveal>
          ))}

          <Reveal className="role role--wide role--gold" delay={220}>
            <div className="role__wide-head">
              <div className="role__head">
                <span className="role__icon">
                  <Icon name="shield" size={22} />
                </span>
                <div>
                  <span className="role__kicker">AURUM operations</span>
                  <h3>Verify, assist, match &amp; ensure compliance</h3>
                </div>
              </div>
              <p className="role__blurb role__blurb--wide">
                The human layer behind the platform — reviewing clinics, screening candidates and
                keeping every hire defensible.
              </p>
            </div>

            <ol className="ops-steps">
              {OPS_STEPS.map((step, i) => (
                <li key={step.title}>
                  <span className="ops-steps__num">{String(i + 1).padStart(2, '0')}</span>
                  <strong>{step.title}</strong>
                  <span>{step.note}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
