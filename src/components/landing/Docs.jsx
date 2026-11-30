import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const PIPELINE = [
  { title: 'Create employee record', note: 'Right after the offer is accepted' },
  { title: 'Select template', note: 'Appointment or joining letter' },
  { title: 'Generate & review PDF', note: 'On your clinic letterhead' },
  { title: 'Approve & sign', note: 'E-sign or upload the signed copy' },
  { title: 'Store in vault', note: 'Tenant-private, access controlled' },
]

export default function Docs() {
  return (
    <section className="section section--paper2 docs" id="documents">
      <div className="container">
        <div className="docs__top">
          <div className="docs__copy">
            <Reveal as="div" className="eyebrow">
              <Icon name="file" size={14} />
              HR documents &middot; Release 2
            </Reveal>
            <Reveal as="h2" delay={70}>
              Offer letters that <span className="serif grad-text">sign themselves off.</span>
            </Reveal>
            <Reveal as="p" delay={140} className="lede">
              Once a candidate confirms, AURUM HR turns the hire into paperwork your clinic can
              actually file — generated from templates, signed, and stored where only your team can
              reach it.
            </Reveal>

            <Reveal as="ul" className="docs__list" delay={200}>
              <li>
                <Icon name="check" size={15} />
                Appointment &amp; joining letter templates
              </li>
              <li>
                <Icon name="check" size={15} />
                Clinic letterhead applied automatically
              </li>
              <li>
                <Icon name="check" size={15} />
                E-sign within the platform or upload a signed copy
              </li>
            </Reveal>
          </div>

          <Reveal className="doc-card" delay={160}>
            <div className="doc-card__head">
              <span className="doc-card__icon">
                <Icon name="file" size={18} />
              </span>
              <div>
                <strong>Appointment letter</strong>
                <span>Smilecraft Dental &middot; Rev. 2</span>
              </div>
              <span className="tag tag--gold">Draft</span>
            </div>

            <div className="doc-card__page">
              <div className="doc-card__letterhead">
                <span className="doc-card__mark" />
                <span className="doc-card__lines">
                  <i style={{ width: '58%' }} />
                  <i style={{ width: '34%' }} />
                </span>
              </div>
              <div className="doc-card__body">
                <i style={{ width: '42%', height: 7 }} />
                <i style={{ width: '92%' }} />
                <i style={{ width: '88%' }} />
                <i style={{ width: '64%' }} />
                <i style={{ width: '90%' }} />
                <i style={{ width: '74%' }} />
              </div>
              <div className="doc-card__sign">
                <span>Authorised signatory</span>
                <em className="script">Aurum HR</em>
              </div>
            </div>

            <div className="doc-card__actions">
              <span className="btn btn--sm btn--brand btn--block">
                <Icon name="check" size={15} />
                Approve &amp; sign
              </span>
              <span className="doc-card__dl">
                <Icon name="download" size={16} />
              </span>
            </div>
          </Reveal>
        </div>

        <ol className="pipeline">
          {PIPELINE.map((step, i) => (
            <Reveal as="li" key={step.title} className="pipeline__step" delay={i * 80}>
              <span className="pipeline__num">{String(i + 1).padStart(2, '0')}</span>
              <strong>{step.title}</strong>
              <span>{step.note}</span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
