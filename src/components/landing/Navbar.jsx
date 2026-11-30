import { useEffect, useState } from 'react'
import Icon from '../ui/Icon'
import Logo from '../ui/Logo'
import { useAuthModal } from '../../features/auth/components/AuthModal'

const LINKS = [
  { label: 'For clinics', href: '#for-clinics' },
  { label: 'For candidates', href: '#for-candidates' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Documents', href: '#documents' },
  { label: 'Roadmap', href: '#roadmap' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { openAuth } = useAuthModal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="container nav__inner">
        <a className="brand" href="#top" onClick={() => setOpen(false)} aria-label="AURUM HR home">
          <Logo size="md" />
        </a>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="nav__login" onClick={() => openAuth()}>
            Log in
          </button>
          <button
            type="button"
            className="btn btn--brand btn--sm nav__cta"
            onClick={() => openAuth({ role: 'candidate', mode: 'register' })}
          >
            Get started
            <Icon name="arrow" size={16} />
          </button>
          <button
            type="button"
            className="nav__burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {open && (
        <div className="nav__mobile">
          <nav aria-label="Mobile">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
                <Icon name="arrow" size={16} />
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                openAuth()
              }}
            >
              Log in
              <Icon name="arrow" size={16} />
            </button>
          </nav>
          <button
            type="button"
            className="btn btn--brand btn--block"
            onClick={() => {
              setOpen(false)
              openAuth({ role: 'candidate', mode: 'register' })
            }}
          >
            Get started
          </button>
        </div>
      )}
    </header>
  )
}
