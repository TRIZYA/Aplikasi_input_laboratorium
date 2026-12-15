import { FiAlertCircle } from 'react-icons/fi'
import Button from './Button'

function ErrorState({ message, onRetry, retryLabel = 'Coba lagi', title = 'Gagal memuat data' }) {
  return (
    <div className="ui-error-state" role="alert">
      <FiAlertCircle aria-hidden="true" />
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {onRetry && <Button variant="secondary" onClick={onRetry}>{retryLabel}</Button>}
    </div>
  )
}

export default ErrorState
