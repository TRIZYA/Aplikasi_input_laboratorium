import { FiInbox } from 'react-icons/fi'
import Button from './Button'

function EmptyState({ actionLabel, description, icon: Icon = FiInbox, onAction, title }) {
  return (
    <div className="ui-empty-state">
      <Icon aria-hidden="true" />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  )
}

export default EmptyState
