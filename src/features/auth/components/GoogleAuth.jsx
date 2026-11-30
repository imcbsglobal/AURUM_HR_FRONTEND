import { useEffect, useRef, useState } from 'react'
import { GOOGLE_CLIENT_ID, googleEnabled } from '../../../api'

const GIS_SRC = 'https://accounts.google.com/gsi/client'

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.1 24.5c0-1.6-.1-3.2-.4-4.7H24v9.1h12.4c-.5 2.7-2.1 5-4.5 6.6l7.6 5.9c4.4-4.1 6.6-10.1 6.6-16.9z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.2 0 11.5-2 15.4-5.6l-7.6-5.9c-2.1 1.4-4.8 2.3-7.8 2.3-6.3 0-11.7-3.7-13.6-9.1l-7.8 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google)

  if (!loadGoogleScript.promise) {
    loadGoogleScript.promise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${GIS_SRC}"]`)
      const script = existing || document.createElement('script')

      script.addEventListener('load', () => resolve(window.google), { once: true })
      script.addEventListener('error', () => reject(new Error('Google sign-in could not load.')), {
        once: true,
      })

      if (!existing) {
        script.src = GIS_SRC
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
    })
  }

  return loadGoogleScript.promise
}

/**
 * Google Identity Services button for the clinic / candidate tabs.
 * The signed ID token is handed to onCredential and verified by Django.
 */
export default function GoogleAuth({ onCredential, busy = false, disabled = false, showDivider = true }) {
  const slot = useRef(null)
  const handler = useRef(onCredential)
  const stopResize = useRef(null)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    handler.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!googleEnabled) return undefined

    let cancelled = false

    const paint = (google, width) => {
      if (!slot.current || !google?.accounts?.id) return
      slot.current.innerHTML = ''
      google.accounts.id.renderButton(slot.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        logo_alignment: 'left',
        width: Math.max(200, Math.round(width)),
      })
      setReady(true)
    }

    loadGoogleScript()
      .then((google) => {
        if (cancelled || !google?.accounts?.id) return

        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (response?.credential) handler.current?.(response.credential)
          },
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true,
        })

        paint(google, slot.current?.clientWidth || 340)

        const onResize = () => {
          const width = slot.current?.clientWidth
          if (width) paint(window.google, width)
        }
        window.addEventListener('resize', onResize)
        stopResize.current = () => window.removeEventListener('resize', onResize)
      })
      .catch((error) => {
        if (!cancelled) setNotice(error.message)
      })

    return () => {
      cancelled = true
      stopResize.current?.()
    }
  }, [])

  const showGoogleButton = googleEnabled && ready && !busy && !disabled

  return (
    <div className="oauth">
      {!showGoogleButton && (
        <button
          type="button"
          className="oauth__btn"
          onClick={() => setNotice('Google sign-in is not available on this device yet.')}
          disabled={disabled || busy || googleEnabled}
        >
          <GoogleMark />
          {busy ? 'Checking with Google…' : googleEnabled ? 'Loading Google…' : 'Continue with Google'}
        </button>
      )}

      {googleEnabled && <div className="oauth__gsi" ref={slot} hidden={!showGoogleButton} />}

      {!googleEnabled && (
        <p className="oauth__note" role="status">
          <span className="oauth__dot" />
          Google sign-in is not configured yet. Please contact support.
        </p>
      )}

      {notice && (
        <p className="oauth__note" role="status">
          <span className="oauth__dot" />
          {notice}
        </p>
      )}

      {showDivider && (
        <p className="oauth__divider">
          <span>or continue with email</span>
        </p>
      )}
    </div>
  )
}
