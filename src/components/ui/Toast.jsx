import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const timeoutIds = useRef(new Map())

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timeoutId = timeoutIds.current.get(id)
    if (timeoutId) window.clearTimeout(timeoutId)
    timeoutIds.current.delete(id)
  }, [])

  useEffect(() => () => {
    timeoutIds.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
    timeoutIds.current.clear()
  }, [])

  const pushToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = ++idRef.current
    setToasts((current) => [...current, { id, message, type }])
    const timeoutId = window.setTimeout(() => removeToast(id), duration)
    timeoutIds.current.set(id, timeoutId)
    return id
  }, [removeToast])

  const value = useMemo(() => ({ pushToast }), [pushToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="app-toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`app-toast app-toast--${t.type}`} role={t.type === 'error' ? 'alert' : 'status'}>
            <span className="app-toast__icon" aria-hidden="true">
              <Icon name={t.type === 'error' || t.type === 'warning' ? 'alert' : t.type === 'info' ? 'spark' : 'check'} size={12} strokeWidth={2.2} />
            </span>
            <span className="app-toast__text">{t.message}</span>
            <button type="button" className="app-toast__close" onClick={() => removeToast(t.id)} aria-label="Close">
              <Icon name="close" size={13} strokeWidth={2.25} />
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
