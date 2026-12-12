import { request } from './client'

export const operationsApi = {
  getVerificationSettings(token) {
    return request('/api/operations/settings/verification/', { token })
  },

  updateVerificationSettings(token, settings) {
    return request('/api/operations/settings/verification/', { method: 'PATCH', token, body: settings })
  },

  listCandidates(token) {
    return request('/api/operations/candidates/', { token }).then((data) => data.candidates || [])
  },

  createCandidate(token, candidate) {
    return request('/api/operations/candidates/', { method: 'POST', token, body: candidate })
  },

  updateCandidateVerification(token, userId, status) {
    return request(`/api/operations/candidates/${userId}/`, {
      method: 'PATCH', token, body: { status },
    })
  },

  updateCandidate(token, userId, candidate) {
    return request(`/api/operations/candidates/${userId}/`, { method: 'PATCH', token, body: candidate })
  },

  deleteCandidate(token, userId) {
    return request(`/api/operations/candidates/${userId}/`, { method: 'DELETE', token })
  },

  listClinics(token) {
    return request('/api/operations/clinics/', { token }).then((data) => data.clinics || [])
  },

  createClinic(token, clinic) {
    return request('/api/operations/clinics/', { method: 'POST', token, body: clinic })
  },

  updateClinic(token, userId, clinic) {
    return request(`/api/operations/clinics/${userId}/`, { method: 'PATCH', token, body: clinic })
  },

  deleteClinic(token, userId) {
    return request(`/api/operations/clinics/${userId}/`, { method: 'DELETE', token })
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
