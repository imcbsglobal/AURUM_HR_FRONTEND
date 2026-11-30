import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const STEPS = [
  {
    icon: 'users',
    title: 'Choose your role',
    text: 'Clinic owner, candidate or AURUM operations — the portal adapts from the first click.',
  },
  {
    icon: 'lock',
    title: 'Sign in securely',
    text: 'One secure entry point for every role — clinic, candidate or AURUM operations.',
  },
  {
    icon: 'shield',
    title: 'Role & tenant access check',
    text: 'You land only in the workspace your role and clinic allow — no cross-tenant leakage.',
  },
  {
    icon: 'badge',
    title: 'Get verified',
    text: 'Clinics, vacancies and candidate credentials are reviewed by the AURUM team before anything goes live.',
  },
]

const OUTCOME = ['Candidate selected', 'Offer & documentation', 'Joining confirmed']

export default function Flow() {
  return (
    <section className="section section--paper2 flow" id="how-it-works">
      <div className="container">
        <div className="head">
          <Reveal as="div" className="eyebrow">
            <Icon name="spark" size={14} />
            How it works
          </Reveal>
          <Reveal as="h2" delay={70}>
            One common flow. <span className="serif">Zero dead ends.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            Every role enters through the same landing page and secure login, then follows a
            verified path to a single, shared outcome.
          </Reveal>
        </div>

        <div className="flow__steps">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} className="flow-step" delay={i * 90}>
              <span className="flow-step__index">{String(i + 1).padStart(2, '0')}</span>
              <span className="flow-step__icon">
                <Icon name={step.icon} size={20} />
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {i < STEPS.length - 1 && <span className="flow-step__arrow" aria-hidden="true" />}
            </Reveal>
          ))}
        </div>

        <Reveal className="outcome" delay={120}>
          <div className="outcome__left">
            <span className="outcome__icon">
              <Icon name="badge" size={24} />
            </span>
            <div>
              <span className="outcome__kicker">Hiring outcome &middot; common flow</span>
              <h3>The hire actually happens.</h3>
            </div>
          </div>
          <div className="outcome__trail">
            {OUTCOME.map((item, i) => (
              <span className="outcome__node" key={item}>
                {item}
                {i < OUTCOME.length - 1 && <Icon name="arrow" size={15} />}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
