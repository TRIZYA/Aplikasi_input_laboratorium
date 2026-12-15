import { useId } from 'react'
import { FiTrash2 } from 'react-icons/fi'
import Button from './Button'
import Modal from './Modal'

function ConfirmDialog({
  cancelLabel = 'Batal',
  confirmLabel = 'Hapus',
  loading = false,
  message,
  onCancel,
  onConfirm,
  open,
  title,
}) {
  const titleId = useId()

  return (
    <Modal open={open} onClose={onCancel} title={title} labelledBy={titleId} size="small">
      <div className="ui-confirm-dialog">
        <h2 id={titleId}>{title}</h2>
        <p>{message}</p>
        <div className="ui-confirm-dialog__actions">
          <Button variant="ghost" onClick={onCancel}>{cancelLabel}</Button>
          <Button
            variant="danger"
            className="ui-confirm-dialog__confirm"
            icon={<FiTrash2 />}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
