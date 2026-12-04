import { request } from './client'

export const operationsApi = {
  listCandidates(token) {
    return request('/api/operations/candidates/', { token }).then((data) => data.candidates || [])
  },

  listClinics(token) {
    return request('/api/operations/clinics/', { token }).then((data) => data.clinics || [])
  },

  updateClinicVerification(token, userId, status, rejectionReason = '') {
    return request(`/api/operations/clinics/${userId}/verification/`, {
      method: 'PATCH',
      token,
      body: { status, rejection_reason: rejectionReason },
    })
  },

  listVacancies(token) {
    return request('/api/operations/vacancies/', { token }).then((data) => data.vacancies || [])
  },

  listApplications(token) {
    return request('/api/operations/applications/', { token }).then((data) => data.applications || [])
  },

  shareApplication(token, id) {
    return request(`/api/operations/applications/${id}/share/`, { method: 'POST', token })
  },
}
