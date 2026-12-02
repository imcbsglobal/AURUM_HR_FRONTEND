import { request } from './client'

/** Every accounts endpoint used by the UI. */
export const authApi = {
  health: () => request('/api/health/'),

  signIn: (username, password, role) =>
    request('/api/auth/login/', { method: 'POST', body: { username, password, role } }),

  signUp: (payload) => request('/api/auth/register/', { method: 'POST', body: payload }),

  googleSignIn: (credential, role, intent = 'signin') =>
    request('/api/auth/google/', { method: 'POST', body: { credential, role, intent } }),

  googleSignUp: (payload) =>
    request('/api/auth/google/', { method: 'POST', body: { intent: 'register', ...payload } }),

  me: (token) => request('/api/auth/me/', { token }),

  logout: (token) => request('/api/auth/logout/', { method: 'POST', token }),
}
