import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const TRUST = ['Secure role-based access', 'AURUM-verified clinics', 'Consent-first sharing']

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__aurora" aria-hidden="true">
        <span className="aurora aurora--gold" />
        <span className="aurora aurora--coral" />
        <span className="aurora aurora--violet" />
        <span className="aurora aurora--sky" />
      </div>
      <div className="grid-lines" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__copy">
          <Reveal as="div" className="eyebrow">
            <span className="dot" />
            Kerala&rsquo;s first dental workforce network
          </Reveal>

          <Reveal as="h1" delay={80}>
            Dental hiring,
            <br />
            without the <span className="serif grad-text">guesswork.</span>
          </Reveal>

          <Reveal as="p" delay={150} className="lede hero__lede">
            AURUM HR is a dental-only hiring network for Kerala. Clinics publish verified
            vacancies, candidates build credentialed profiles, and our operations team handles
            screening, interviews and compliance — from first application to joining confirmed.
          </Reveal>

          <Reveal className="hero__cta" delay={220}>
            <a className="btn btn--brand" href="#for-clinics">
              Hire candidates for my clinic
              <Icon name="arrow" size={17} />
            </a>
            <a className="btn btn--ghost" href="#for-candidates">
              Find dental jobs
            </a>
          </Reveal>

          <Reveal as="ul" className="hero__trust" delay={290}>
            {TRUST.map((item) => (
              <li key={item}>
                <Icon name="check" size={15} />
                {item}
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal className="hero__visual" delay={200}>
          <div className="stage">
            <div className="stage__halo" aria-hidden="true" />
            <div className="stage__grid" aria-hidden="true" />

            <article className="hv hv--candidate">
              <div className="hv__row hv__row--top">
                <span className="avatar">AR</span>
                <div className="hv__who">
                  <strong>Dr. Aiswarya R.</strong>
                  <span>BDS &middot; 4 yrs &middot; Kochi</span>
                </div>
                <span className="tag tag--teal">
                  <Icon name="shieldCheck" size={13} />
                  Verified
                </span>
              </div>
              <div className="hv__chips">
                <span className="chip">General dentistry</span>
                <span className="chip">
                  <Icon name="eye" size={13} />
                  Consent on
                </span>
              </div>
            </article>

            <article className="hv hv--vacancy">
              <div className="hv__label">
                <span className="dot dot--coral" />
                Live vacancy &middot; 30 days
              </div>
              <strong className="hv__title">Associate Dentist</strong>
              <p className="hv__sub">Smilecraft Dental &middot; Kakkanad, Kochi</p>
              <div className="hv__meter">
                <span style={{ width: '94%' }} />
              </div>
              <div className="hv__row">
                <span className="hv__meta">Profile match</span>
                <b>94%</b>
              </div>
            </article>

            <article className="hv hv--schedule">
              <span className="hv__icon">
                <Icon name="calendar" size={18} />
              </span>
              <div>
                <strong>Interview scheduled</strong>
                <span>Fri &middot; 10:30 AM &middot; AURUM coordinated</span>
              </div>
            </article>

            <div className="toast">
              <span className="toast__icon">
                <Icon name="check" size={14} strokeWidth={2.4} />
              </span>
              <div>
                <strong>Joining confirmed</strong>
                <span>Candidate selected &middot; 12 May</span>
              </div>
            </div>

            <div className="float-note">
              <Icon name="spark" size={15} />
              Smart Hire in phase 3
            </div>
          </div>
        </Reveal>
      </div>

      <div className="hero__ticker" aria-hidden="true">
        <div className="ticker">
          {[0, 1].map((copy) => (
            <div className="ticker__group" key={copy}>
              {[
                'Associate Dentist',
                'BDS',
                'MDS',
                'Orthodontics',
                'Implantology',
                'Laser Dentistry',
                'Clinic HR',
                'AURUM Operations',
              ].map((item) => (
                <span className="ticker__item" key={`${copy}-${item}`}>
                  {item}
                  <Icon name="tooth" size={15} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
