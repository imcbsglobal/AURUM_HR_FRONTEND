import { request } from './client'

/** Signed-in candidate profile and resume parsing endpoints. */
export const profileApi = {
  getCandidate: (token) => request('/api/profile/candidate/', { token }),
  getClinic: (token) => request('/api/clinic/profile/', { token }),
  saveClinic: (token, payload) => request('/api/clinic/profile/', { method: 'PATCH', body: payload, token }),
  listClinicDocuments: (token) => request('/api/clinic/documents/', { token }).then((data) => data.documents || []),
  uploadClinicDocuments: (token, files) => {
    const body = new FormData()
    files.forEach((file) => body.append('documents', file))
    return request('/api/clinic/documents/', { method: 'POST', body, token }).then((data) => data.documents || [])
  },
  deleteClinicDocument: (token, id) => request('/api/clinic/documents/', { method: 'DELETE', body: { id }, token }),

  uploadResume: (token, file) => {
    const body = new FormData()
    body.append('resume', file)
    return request('/api/profile/candidate/resume/', { method: 'POST', body, token })
  },

  recheckResume: (token) => request('/api/profile/candidate/resume/', { token }),

  saveCandidate: (token, payload) =>
    request('/api/profile/candidate/', { method: 'PUT', body: payload, token }),

  listSavedJobs: (token) =>
    request('/api/profile/candidate/saved-jobs/', { token }).then((data) => data.vacancies || []),
  saveJob: (token, vacancyId) => request('/api/profile/candidate/saved-jobs/', {
    method: 'POST', body: { vacancy_id: vacancyId }, token,
  }),
  removeSavedJob: (token, vacancyId) =>
    request(`/api/profile/candidate/saved-jobs/${vacancyId}/`, { method: 'DELETE', token }),
}
