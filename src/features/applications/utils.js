import { API_BASE_URL } from '../../api'

export function cvHref(url) {
  if (!url) return ''
  return /^https?:\/\//.test(url) ? url : `${API_BASE_URL}${url}`
}

export function valueOrDash(value) {
  return value || '—'
}

export function statusTone(status) {
  return (status || '').toLowerCase().replace(/\s+/g, '-')
}
