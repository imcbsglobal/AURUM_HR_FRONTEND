/**
 * Public Google OAuth client id. The same value must be set as
 * GOOGLE_CLIENT_ID in the Django backend .env for verification to work.
 */
export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID)
