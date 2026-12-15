import {
  FiAlertTriangle,
  FiCheck,
  FiCircle,
  FiClock,
  FiLoader,
  FiRotateCcw,
  FiUserCheck,
  FiUserX,
  FiZap,
} from 'react-icons/fi'

const STATUS_MAP = {
  menunggu: { label: 'Menunggu', icon: FiClock, tone: 'waiting' },
  proses: { label: 'Diproses', icon: FiLoader, tone: 'processing' },
  diproses: { label: 'Diproses', icon: FiLoader, tone: 'processing' },
  menunggu_validasi: { label: 'Menunggu validasi', icon: FiClock, tone: 'validation' },
  revisi: { label: 'Perlu revisi', icon: FiRotateCcw, tone: 'revision' },
  perlu_revisi: { label: 'Perlu revisi', icon: FiRotateCcw, tone: 'revision' },
  valid: { label: 'Valid', icon: FiCheck, tone: 'complete' },
  selesai: { label: 'Selesai', icon: FiCheck, tone: 'complete' },
  cito: { label: 'CITO', icon: FiZap, tone: 'cito' },
  abnormal: { label: 'Abnormal', icon: FiAlertTriangle, tone: 'abnormal' },
  normal: { label: 'Normal', icon: FiCheck, tone: 'normal' },
  reguler: { label: 'Reguler', icon: null, tone: 'regular' },
  biasa: { label: 'Reguler', icon: null, tone: 'regular' },
  aktif: { label: 'Aktif', icon: FiUserCheck, tone: 'active' },
  nonaktif: { label: 'Nonaktif', icon: FiUserX, tone: 'inactive' },
  non_aktif: { label: 'Nonaktif', icon: FiUserX, tone: 'inactive' },
}

function StatusBadge({ status }) {
  const key = String(status ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_')
  const config = STATUS_MAP[key] || { label: String(status ?? ''), icon: FiCircle, tone: 'unknown' }
  const Icon = config.icon

  return (
    <span className={`ui-status-badge ui-status-badge--${config.tone}`}>
      {Icon && <Icon aria-hidden="true" />}
      <span>{config.label}</span>
    </span>
  )
}

export default StatusBadge
