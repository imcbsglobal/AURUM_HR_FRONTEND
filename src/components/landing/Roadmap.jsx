import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const PHASES = [
  {
    tag: 'Phase 1',
    status: 'Live now',
    live: true,
    icon: 'shieldCheck',
    title: 'Verified hiring network',
    text: 'Clinics, vacancies, candidate profiles and the AURUM review layer that keeps both sides honest.',
    items: ['Role-based workspaces', 'Secure login', 'Verified vacancies', 'Consent controls'],
  },
  {
    tag: 'Phase 2',
    status: 'Next',
    icon: 'calendar',
    title: 'HR operations',
    text: 'Everything after the hire — attendance, leave, rosters and exits, built around clinic shifts.',
    items: ['Attendance', 'Leave', 'Rosters', 'Exits & specialist calendars'],
  },
  {
    tag: 'Phase 3',
    status: 'Planned',
    icon: 'spark',
    title: 'Smart Hire',
    text: 'AI drafts the shortlist; humans make the call. Every automated suggestion stays reviewable.',
    items: ['AI-assisted extraction', 'Eligibility checks', 'Fit summary', 'Human review'],
  },
]

export default function Roadmap() {
  return (
    <section className="section roadmap" id="roadmap">
      <div className="container">
        <div className="head head--center">
          <Reveal as="div" className="eyebrow">
            <Icon name="chart" size={14} />
            Roadmap
          </Reveal>
          <Reveal as="h2" delay={70}>
            Hire today. <span className="serif grad-text">Run HR next.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            AURUM HR starts where dental hiring breaks, then grows into the back office that keeps
            clinics staffed and compliant.
          </Reveal>
        </div>

        <div className="phase__grid">
          {PHASES.map((phase, i) => (
            <Reveal
              key={phase.tag}
              className={`phase${phase.live ? ' phase--live' : ''}`}
              delay={i * 100}
            >
              <div className="phase__top">
                <span className="phase__tag">{phase.tag}</span>
                <span className={`phase__status${phase.live ? ' is-live' : ''}`}>
                  {phase.live && <span className="dot" />}
                  {phase.status}
                </span>
              </div>
              <span className="phase__icon">
                <Icon name={phase.icon} size={22} />
              </span>
              <h3>{phase.title}</h3>
              <p>{phase.text}</p>
              <ul className="phase__items">
                {phase.items.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={13} />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
