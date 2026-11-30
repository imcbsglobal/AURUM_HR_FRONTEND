import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const FAQS = [
  {
    q: 'Is AURUM HR only for dental practices?',
    a: 'Yes. The network is dental-only in Kerala — BDS and MDS candidates, plus orthodontics, implantology and laser dentistry specialists. Nothing else is listed, so nobody wastes time filtering noise.',
  },
  {
    q: 'How does verification actually work?',
    a: 'Clinics submit licence and branch details for AURUM review. Candidates add their degrees, registration and certificates. Our operations team moderates each profile and vacancy, and only verified listings become visible.',
  },
  {
    q: 'What does it cost a clinic to publish a vacancy?',
    a: 'Vacancies are published through pay & publish with a 30-day listing window. You see the price before publishing, and the listing stays live for the full period or until you close it.',
  },
  {
    q: 'Can I control who sees my profile?',
    a: 'Yes — consent preferences are set during onboarding. You decide whether your profile is shared with clinics, and AURUM operations only shares what you have consented to.',
  },
  {
    q: 'Do you handle documents after the hire?',
    a: 'Release 2 adds HR document generation: employee records, appointment and joining letter templates, clinic letterhead PDFs, e-sign or signed-copy upload, all stored in a tenant-private vault.',
  },
]

export default function Faq() {
  return (
    <section className="section faq" id="faq">
      <div className="container faq__inner">
        <div className="faq__head">
          <Reveal as="div" className="eyebrow">
            <Icon name="search" size={14} />
            Questions
          </Reveal>
          <Reveal as="h2" delay={70}>
            The short <span className="serif grad-text">answers.</span>
          </Reveal>
          <Reveal as="p" delay={140} className="lede">
            Still unsure? AURUM operations answers every message personally.
          </Reveal>
          <Reveal as="a" href="#get-started" className="link-arrow" delay={200}>
            Talk to the team
            <Icon name="arrow" size={15} />
          </Reveal>
        </div>

        <div className="faq__list">
          {FAQS.map((item, i) => (
            <Reveal as="details" key={item.q} className="faq__item" delay={i * 60} open={i === 0}>
              <summary>
                <span>{item.q}</span>
                <span className="faq__plus">
                  <Icon name="plus" size={16} />
                </span>
              </summary>
              <p>{item.a}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
