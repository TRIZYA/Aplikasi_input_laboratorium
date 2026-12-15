import { useEffect } from 'react'
import { FiAlertCircle, FiCheckCircle, FiX } from 'react-icons/fi'

function Toast({ duration, message, onClose, type = 'success' }) {
  useEffect(() => {
    if (!message || !onClose) return undefined
    const timeout = duration ?? (type === 'error' ? 6000 : 4000)
    const timerId = window.setTimeout(onClose, timeout)
    return () => window.clearTimeout(timerId)
  }, [duration, message, onClose, type])

  if (!message) return null

  const Icon = type === 'error' ? FiAlertCircle : FiCheckCircle

  return (
    <div className={`ui-toast ui-toast--${type}`} role={type === 'error' ? 'alert' : 'status'} aria-live="polite">
      <Icon aria-hidden="true" />
      <span>{message}</span>
      <button type="button" className="ui-toast__close" aria-label="Tutup" onClick={onClose}>
        <FiX aria-hidden="true" />
      </button>
    </div>
  )
}

export default Toast
