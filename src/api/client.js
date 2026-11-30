/** HTTP client for the AURUM HR Django API. */
const RAW_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = '', field = '' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.field = field
  }
}

function messageFrom(data) {
  if (typeof data?.detail === 'string') return data.detail
  const first = Object.values(data?.detail || {})[0]
  if (Array.isArray(first) && first[0]) return String(first[0])
  return 'Something went wrong. Please try again.'
}

export async function request(path, { method = 'GET', body, token } = {}) {
  let response
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Token ${token}` } : {}),
      },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError(
      'Cannot reach the AURUM API. Start the Django server on port 8000 and try again.',
      { code: 'network' }
    )
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new ApiError(messageFrom(data), {
      status: response.status,
      code: data.code || '',
      field: data.field || '',
    })
    if (data.reason) error.reason = data.reason
    throw error
  }
  return data
}
