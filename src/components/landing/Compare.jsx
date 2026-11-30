import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const ROWS = [
  {
    criterion: 'Focus',
    theirs: 'Every industry, every role — your vacancy sits next to everything else.',
    ours: 'Dentistry only. Clinics and candidates, nothing else on the page.',
  },
  {
    criterion: 'Verification',
    theirs: 'Degrees and registration get checked after the first call, if at all.',
    ours: 'Clinic licence, degrees and council registration reviewed before anything goes live.',
  },
  {
    criterion: 'Profiles',
    theirs: 'A forwarded CV and a number saved in someone\u2019s phone.',
    ours: 'Specialty, experience and case-mix as structured, searchable fields.',
  },
  {
    criterion: 'Privacy',
    theirs: 'Your number travels wherever the group forwards it.',
    ours: 'Each candidate approves what a clinic can see before contact.',
  },
  {
    criterion: 'Interviews',
    theirs: 'You chase, they reschedule, the chair stays empty.',
    ours: 'AURUM operations coordinates the schedule and confirms attendance.',
  },
  {
    criterion: 'Shortlist',
    theirs: 'Ten names to screen. The real work starts after the shortlist.',
    ours: 'Candidates who fit the vacancy, ready to interview.',
  },
]

export default function Compare() {
  return (
    <section className="section compare" id="compare">
      <div className="container">
        <div className="head">
          <Reveal as="div" className="eyebrow">
            <Icon name="spark" size={14} />
            Why AURUM HR
          </Reveal>
          <Reveal as="h2" delay={70}>
            Not another <span className="serif grad-text">job board.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            Most dental hiring still runs on a job board, a WhatsApp group and a hopeful phone
            call. AURUM HR is one verified network for both sides of the hire.
          </Reveal>
        </div>

        <div className="cmp" role="table" aria-label="AURUM HR compared with job boards and messaging groups">
          <div className="cmp__group" role="rowgroup">
            <div className="cmp__row cmp__row--head" role="row">
              <span className="cmp__criterion" role="columnheader">
                What matters
              </span>
              <span className="cmp__cell cmp__cell--muted" role="columnheader">
                <span className="cmp__mark">
                  <Icon name="users" size={13} strokeWidth={2} />
                </span>
                <span className="cmp__text">Job boards &amp; groups</span>
              </span>
              <span className="cmp__cell cmp__cell--brand" role="columnheader">
                <span className="cmp__mark cmp__mark--yes">
                  <Icon name="shieldCheck" size={13} strokeWidth={2} />
                </span>
                <span className="cmp__text">AURUM HR</span>
              </span>
            </div>
          </div>

          <div className="cmp__group" role="rowgroup">
            {ROWS.map((row, i) => (
              <Reveal key={row.criterion} className="cmp__row" role="row" delay={i * 55}>
                <span className="cmp__criterion" role="rowheader">
                  {row.criterion}
                </span>
                <span className="cmp__cell cmp__cell--muted" role="cell">
                  <span className="cmp__mark">
                    <Icon name="close" size={12} strokeWidth={2.6} />
                  </span>
                  <span className="cmp__text">
                    <span className="cmp__label" aria-hidden="true">
                      Job boards &amp; groups
                    </span>
                    {row.theirs}
                  </span>
                </span>
                <span className="cmp__cell cmp__cell--brand" role="cell">
                  <span className="cmp__mark cmp__mark--yes">
                    <Icon name="check" size={13} strokeWidth={2.8} />
                  </span>
                  <span className="cmp__text">
                    <span className="cmp__label" aria-hidden="true">
                      AURUM HR
                    </span>
                    {row.ours}
                  </span>
                </span>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="cmp__note" delay={120}>
          <Icon name="shieldCheck" size={18} />
          <p>
            <strong>Dental-only by design.</strong> Every clinic and candidate is verified before
            appearing in a search or a shortlist — no unverified profiles, ever.
          </p>
          <a className="link-arrow" href="#trust">
            See verification
            <Icon name="arrow" size={15} />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
