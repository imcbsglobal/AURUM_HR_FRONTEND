/**
 * AURUM HR logo lockup.
 * Uses the transparent wordmark from /public and pairs it with the HR monogram.
 *
 * size: 'sm' | 'md' | 'lg'
 * tone: 'light' (on paper) | 'dark' (on dark sections)
 */
export default function Logo({ size = 'md', tone = 'light', showHR = true, className = '' }) {
  return (
    <span className={`logo logo--${size} logo--${tone}${className ? ` ${className}` : ''}`}>
      <img src="/aurum-logo.png" alt="Aurum" className="logo__word" />
      {showHR && (
        <span className="logo__hr" aria-hidden="true">
          HR
        </span>
      )}
    </span>
  )
}
