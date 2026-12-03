import { request } from './client'

export const applicationsApi = {
  apply(token, vacancyId) {
    return request(`/api/vacancies/${vacancyId}/apply/`, { method: 'POST', token })
  },

  listMine(token, params = {}) {
    const query = new URLSearchParams(params).toString()
    const path = query ? `/api/applications/mine/?${query}` : '/api/applications/mine/'
    return request(path, { token }).then((data) => data.applications || [])
  },

  listOperations(token) {
    return request('/api/operations/applications/', { token }).then((data) => data.applications || [])
  },

  share(token, applicationId) {
    return request(`/api/operations/applications/${applicationId}/share/`, { method: 'POST', token })
  },

  listClinic(token, params = {}) {
    const query = new URLSearchParams(params).toString()
    const path = query ? `/api/clinic/applications/?${query}` : '/api/clinic/applications/'
    return request(path, { token }).then((data) => data.applications || [])
  },

  updateClinic(token, applicationId, body) {
    return request(`/api/clinic/applications/${applicationId}/`, { method: 'PATCH', body, token })
  },

  // Public endpoints (no authentication required)
  getPublicClinicVacancies(clinicId) {
    return request(`/api/public/clinic/${clinicId}/vacancies/`).then((data) => data)
  },

  parsePublicResume(file) {
    const body = new FormData()
    body.append('resume', file)
    return request('/api/public/resume/parse/', { method: 'POST', body })
  },

  publicApply(vacancyId, formData) {
    return request(`/api/public/vacancy/${vacancyId}/apply/`, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header for FormData - browser will set it with boundary
      headers: {},
    })
  },
}
