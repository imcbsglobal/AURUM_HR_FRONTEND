import Logo from '../../components/ui/Logo'

export default function LicenseBlocked({ status, onRetry, checking = false }) {
  const unavailable = status?.reason === 'service_unavailable'
  const errorCode = unavailable ? 'LIC-503-UPSTREAM' : status?.reason === 'customer_not_found' ? 'LIC-404-CUSTOMER' : 'LIC-403-INACTIVE'
  const title = unavailable ? 'License check interrupted' : 'Aurum HR access is paused'

  return (
    <main className="license-blocked">
      <div className="license-blocked__orb license-blocked__orb--one" />
      <div className="license-blocked__orb license-blocked__orb--two" />
      <div className="license-blocked__grid" />
      <div className="license-blocked__ambient-code license-blocked__ambient-code--one">403</div>
      <div className="license-blocked__ambient-code license-blocked__ambient-code--two">LICENSE_PAUSED</div>
      <div className="license-blocked__ambient-code license-blocked__ambient-code--three">LIC-403</div>
      <div className="license-blocked__ambient-code license-blocked__ambient-code--four">403</div>
      <div className="license-blocked__card">
        <div className="license-blocked__topline">
          <Logo />
          <span className="license-blocked__live"><i /> License gateway</span>
        </div>
        <div className="license-blocked__eyebrow"><span /> AURUM HR · SYSTEM NOTICE</div>
        <div className="license-blocked__icon" aria-hidden="true">
          <span className="license-blocked__icon-ring" />
          <strong>!</strong>
        </div>
        <h1>{title}</h1>
        <p>
          {unavailable
            ? 'We could not reach the licensing service. Your workspace is protected until verification completes.'
            : 'This workspace needs an active, non-expired license before the application can be used.'}
        </p>
        <div className="license-blocked__diagnostics">
          <div><span>STATUS</span><strong className="is-alert">{status?.status || (unavailable ? 'UNAVAILABLE' : 'INACTIVE')}</strong></div>
          <div><span>ERROR CODE</span><strong>{errorCode}</strong></div>
          <div><span>EXPIRY</span><strong>{status?.expiry_date || '—'}</strong></div>
        </div>
        <div className="license-blocked__actions">
          <button className="btn btn--dark" type="button" onClick={() => onRetry()} disabled={checking} aria-busy={checking}>
            <span className={`license-blocked__refresh${checking ? ' is-checking' : ''}`} aria-hidden="true">↻</span>
            {checking ? 'Checking license…' : 'Check license again'}
          </button>
          <a href="https://imcbs.com/" target="_blank" rel="noreferrer noopener">
            Contact your administrator <strong>info@imcbs.com</strong>
          </a>
        </div>
        <div className="license-blocked__footnote">
          SECURE ACCESS CONTROL ·{' '}
          <a href="https://imcbs.com/" target="_blank" rel="noreferrer noopener">
            IMCBS LICENSING ↗
          </a>
        </div>
      </div>
    </main>
  )
}

