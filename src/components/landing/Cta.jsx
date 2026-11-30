import Icon from '../ui/Icon'
import Logo from '../ui/Logo'
import Reveal from '../ui/Reveal'

export default function Cta() {
  return (
    <section className="cta" id="get-started">
      <div className="container">
        <Reveal className="cta__panel">
          <div className="cta__glow" aria-hidden="true" />
          <div className="cta__grid" aria-hidden="true" />
          <div className="cta__content">
            <span className="eyebrow eyebrow--dark">
              <span className="dot" />
              Start in minutes &middot; secure login
            </span>
            <h2>
              Pick your <span className="serif grad-text">door.</span>
            </h2>
            <p className="lede">
              Whether you are filling a chair tomorrow or looking for the clinic that finally fits
              your specialisation, the network is already open.
            </p>
            <div className="cta__actions">
              <a className="btn btn--brand" href="#for-clinics">
                I&rsquo;m hiring
                <Icon name="arrow" size={17} />
              </a>
              <a className="btn btn--on-dark" href="#for-candidates">
                I&rsquo;m a candidate looking for a role
              </a>
            </div>
            <div className="cta__meta">
              <span>
                <Icon name="pin" size={14} />
                Kerala-wide
              </span>
              <span>
                <Icon name="shieldCheck" size={14} />
                AURUM-verified
              </span>
              <span>
                <Icon name="lock" size={14} />
                Tenant-private
              </span>
            </div>
          </div>

          <div className="cta__card">
            <div className="cta__card-head">
              <Logo size="sm" tone="dark" />
              <span className="tag tag--dark">Portal</span>
            </div>
            <ul className="cta__card-list">
              <li>
                <span>Role</span>
                <strong>Clinic owner / HR</strong>
              </li>
              <li>
                <span>Access</span>
                <strong>Tenant verified</strong>
              </li>
              <li>
                <span>Next</span>
                <strong>Create vacancy</strong>
              </li>
            </ul>
            <span className="btn btn--sm btn--brand btn--block">
              Continue
              <Icon name="arrow" size={15} />
            </span>
            <p className="cta__card-note">Demo interface — no account is created.</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
