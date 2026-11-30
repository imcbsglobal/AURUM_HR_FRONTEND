import { request } from './client'

export const vacanciesApi = {
  listMine(token) {
    return request('/api/clinic/vacancies/', { token }).then((data) => data.vacancies || [])
  },

  create(token, payload) {
    return request('/api/clinic/vacancies/', { method: 'POST', body: payload, token })
  },

  update(token, id, payload) {
    return request(`/api/clinic/vacancies/${id}/`, { method: 'PUT', body: payload, token })
  },

  remove(token, id) {
    return request(`/api/clinic/vacancies/${id}/`, { method: 'DELETE', token })
  },

  listPublished(token) {
    return request('/api/vacancies/', { token }).then((data) => data.vacancies || [])
  },
}
