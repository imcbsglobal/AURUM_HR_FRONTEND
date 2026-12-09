import { request } from './client'

export function fetchLicenseStatus() {
  return request('/api/license/status/')
}

