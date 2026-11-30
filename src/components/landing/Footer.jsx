import Icon from '../ui/Icon'
import Logo from '../ui/Logo'

const COLUMNS = [
  {
    title: 'Network',
    links: [
      { label: 'For clinics', href: '#for-clinics' },
      { label: 'For candidates', href: '#for-candidates' },
      { label: 'Why AURUM HR', href: '#compare' },
      { label: 'Verification', href: '#trust' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'HR documents', href: '#documents' },
      { label: 'Roadmap', href: '#roadmap' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'AURUM operations', href: '#roles' },
      { label: 'Contact', href: '#get-started' },
      { label: 'Privacy', href: '#trust' },
      { label: 'Terms', href: '#trust' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <img src="/aurum-logo.png" alt="" aria-hidden="true" className="footer__watermark" />
      <div className="container">
        <div className="footer__main">
          <div className="footer__brand">
            <a className="brand" href="#top" aria-label="AURUM HR home">
              <Logo size="lg" tone="dark" />
            </a>
            <p>
              Kerala&rsquo;s first dental workforce network. Verified clinics, credentialed candidates,
              assisted recruitment and HR documents — in one place.
            </p>
            <div className="footer__badges">
              <span className="chip chip--dark">
                <Icon name="pin" size={13} />
                Kochi &middot; Kerala
              </span>
              <span className="chip chip--dark">
                <Icon name="tooth" size={13} />
                Dental-only
              </span>
            </div>
          </div>

          <nav className="footer__cols" aria-label="Footer">
            {COLUMNS.map((col) => (
              <div className="footer__col" key={col.title}>
                <h4>{col.title}</h4>
                {col.links.map((link) => (
                  <a key={link.label} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="footer__bottom">
          <span>&copy; {new Date().getFullYear()} AURUM HR. All rights reserved.</span>
          <span className="footer__note">
            Frontend concept build &middot; Phase 1 hiring network
          </span>
          <a className="footer__top" href="#top">
            Back to top
            <Icon name="arrow" size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
