import { request } from './client'

/** Signed-in candidate profile and resume parsing endpoints. */
export const profileApi = {
  getCandidate: (token) => request('/api/profile/candidate/', { token }),

  uploadResume: (token, file) => {
    const body = new FormData()
    body.append('resume', file)
    return request('/api/profile/candidate/resume/', { method: 'POST', body, token })
  },

  recheckResume: (token) => request('/api/profile/candidate/resume/', { token }),

  saveCandidate: (token, payload) =>
    request('/api/profile/candidate/', { method: 'PUT', body: payload, token }),
}
