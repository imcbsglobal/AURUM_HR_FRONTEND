/**
 * All frontend URLs come from the frontend .env (VITE_* variables).
 * Never hardcode hosts here.
 */
const normalize = (value) => (value || '').trim().replace(/\/+$/, '')

/** Public URL where the frontend is served (used for absolute links). */
export const SITE_URL = normalize(import.meta.env.VITE_SITE_URL)

/** Django API base URL. Empty means "same origin as the frontend". */
export const API_BASE_URL = normalize(import.meta.env.VITE_API_BASE_URL)

/**
 * Public Google OAuth client id. The same value must be set as
 * GOOGLE_CLIENT_ID in the Django backend .env for verification to work.
 */
export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID)
