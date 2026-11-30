import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const PILLARS = [
  {
    icon: 'building',
    title: 'Clinic verification',
    text: 'Licence, address and branches are checked by the AURUM team before a vacancy can go live.',
  },
  {
    icon: 'grad',
    title: 'Credential checks',
    text: 'Degrees, council registration and certificates are reviewed — for every candidate on the network.',
  },
  {
    icon: 'eye',
    title: 'Consent-first sharing',
    text: 'Candidates decide what clinics can see. Nothing leaves the platform without consent.',
  },
  {
    icon: 'shieldCheck',
    title: 'Proof & compliance review',
    text: 'Scope and role fit are confirmed before offers, so the hire stands up to scrutiny.',
  },
]

const CHECKS = [
  { label: 'Clinic licence', state: 'Verified' },
  { label: 'Branch & address', state: 'Verified' },
  { label: 'Candidate degree', state: 'Matched' },
  { label: 'Council registration', state: 'Matched' },
  { label: 'Consent preferences', state: 'On file' },
]

export default function Trust() {
  return (
    <section className="section section--dark trust" id="trust">
      <div className="trust__glow" aria-hidden="true" />
      <div className="container trust__inner">
        <div className="trust__copy">
          <Reveal as="div" className="eyebrow eyebrow--dark">
            <span className="dot" />
            Verification &amp; compliance
          </Reveal>
          <Reveal as="h2" delay={70}>
            Trust is the <span className="serif grad-text">product.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            A dental hire carries patient safety, clinical reputation and paperwork. AURUM HR treats
            verification as the main event — not a checkbox buried in onboarding.
          </Reveal>

          <div className="trust__pillars">
            {PILLARS.map((item, i) => (
              <Reveal key={item.title} className="pillar" delay={i * 80}>
                <span className="pillar__icon">
                  <Icon name={item.icon} size={19} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="verify" delay={160}>
          <div className="verify__head">
            <span className="verify__badge">
              <Icon name="shieldCheck" size={18} />
            </span>
            <div>
              <strong>Verification dossier</strong>
              <span>Smilecraft Dental &middot; Kakkanad</span>
            </div>
            <span className="tag tag--teal">In review</span>
          </div>

          <ul className="verify__list">
            {CHECKS.map((check) => (
              <li key={check.label}>
                <span className="verify__check">
                  <Icon name="check" size={12} strokeWidth={2.6} />
                </span>
                {check.label}
                <em>{check.state}</em>
              </li>
            ))}
          </ul>

          <div className="verify__foot">
            <span className="verify__vault">
              <Icon name="lock" size={14} />
              Tenant-private document vault
            </span>
            <span className="verify__audit">Audit trail on</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
