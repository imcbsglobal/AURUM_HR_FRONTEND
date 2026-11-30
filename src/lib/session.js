/** Small auth-session helper shared by the login screens and the portal. */
const KEY = 'aurum-auth'
const UI_KEY = 'aurum-ui-state'

function read(store) {
  try {
    const raw = store?.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed?.token ? parsed : null
  } catch {
    return null
  }
}

export function saveSession({ token, user }, { remember = false } = {}) {
  const value = JSON.stringify({ token, user })
  try {
    sessionStorage.setItem(KEY, value)
    if (remember) localStorage.setItem(KEY, value)
    else localStorage.removeItem(KEY)
  } catch {
    /* storage blocked — the current page still works */
  }
}

export function readSession() {
  return read(sessionStorage) || read(localStorage)
}

export function clearSession() {
  try {
    sessionStorage.removeItem(KEY)
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

export function readUiState() {
  try {
    const raw = sessionStorage.getItem(UI_KEY) || localStorage.getItem(UI_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveUiState(patch) {
  try {
    const next = { ...readUiState(), ...patch }
    const raw = JSON.stringify(next)
    sessionStorage.setItem(UI_KEY, raw)
    localStorage.setItem(UI_KEY, raw)
  } catch {
    /* ignore */
  }
}
