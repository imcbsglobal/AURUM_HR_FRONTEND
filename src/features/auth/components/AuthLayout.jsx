import { Link } from 'react-router-dom'
import Icon from '../../../components/ui/Icon'
import Logo from '../../../components/ui/Logo'

/** Shared split layout for every auth screen: dark brand panel + paper form panel. */
export default function AuthLayout({ eyebrow, headline, body, checks = [], children }) {
  return (
    <div className="auth">
      <aside className="auth__brand">
        <div className="auth__aurora" aria-hidden="true" />

        <Link to="/" className="auth__logo" aria-label="AURUM HR home">
          <Logo size="lg" tone="dark" />
        </Link>

        <div className="auth__brand-body">
          <span className="eyebrow eyebrow--dark">
            <span className="dot" />
            {eyebrow}
          </span>
          <h1>{headline}</h1>
          <p>{body}</p>

          {checks.length > 0 && (
            <ul className="auth__checks">
              {checks.map((item) => (
                <li key={item}>
                  <Icon name="check" size={15} strokeWidth={2.2} />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="auth__brand-foot">
          <span>
            <Icon name="pin" size={13} />
            Kochi &middot; Kerala
          </span>
          <span>Phase 1 &middot; Hiring network</span>
        </div>
      </aside>

      <main className="auth__panel">
        <Link to="/" className="auth__back">
          <Icon name="arrow" size={15} />
          Back to AURUM HR
        </Link>

        <div className="auth__form">{children}</div>
      </main>
    </div>
  )
}
