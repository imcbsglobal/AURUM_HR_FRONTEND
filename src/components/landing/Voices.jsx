import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'

const PROOF = [
  { icon: 'shieldCheck', title: 'Verified before visible', text: 'A vacancy never goes live until the clinic behind it is reviewed.' },
  { icon: 'users', title: 'Screened by humans', text: 'Assisted hire means a person reads the profile, not just a filter.' },
  { icon: 'badge', title: 'One shared outcome', text: 'Clinic, candidate and AURUM all close the loop on joining confirmed.' },
]

export default function Voices() {
  return (
    <section className="section voices">
      <div className="container voices__inner">
        <Reveal className="voice">
          <span className="voice__mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote>
            We used to fill a dentist vacancy through WhatsApp groups and hope. AURUM sent three
            verified profiles, coordinated the interviews, and the candidate joined in eleven days.
          </blockquote>
          <div className="voice__by">
            <span className="avatar avatar--sm">SK</span>
            <div>
              <strong>Dr. Sreejith K.</strong>
              <span>Clinic owner &middot; Smilecraft Dental, Kakkanad</span>
            </div>
          </div>
        </Reveal>

        <div className="voices__side">
          {PROOF.map((item, i) => (
            <Reveal key={item.title} className="proof" delay={i * 90}>
              <span className="proof__icon">
                <Icon name={item.icon} size={18} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
