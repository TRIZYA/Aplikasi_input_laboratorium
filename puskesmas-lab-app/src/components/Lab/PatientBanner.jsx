import { FiActivity } from 'react-icons/fi'

const formatAge = (tanggalLahir) => {
  if (!tanggalLahir) return '-'

  const birthDate = new Date(tanggalLahir)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1
  }

  return `${Math.max(age, 0)} th`
}

function PatientBanner({ patient, orderId, category, isCito, status }) {
  if (!patient) return null

  const gender = patient.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki'

  return (
    <div className="lab-patient-banner">
      <div className="lab-patient-avatar" aria-hidden="true">
        <FiActivity />
      </div>
      <div className="lab-patient-main">
        <strong>{patient.nama_pasien}</strong>
        <div className="lab-patient-meta">
          <span>NIK {patient.nik || '-'}</span>
          <span>{formatAge(patient.tanggal_lahir)}</span>
          <span>{gender}</span>
        </div>
      </div>
      <div className="lab-patient-context">
        <span>{orderId ? `Order #LAB-${String(orderId).padStart(4, '0')}` : 'Pemeriksaan'}</span>
        {category && <span>{category}</span>}
      </div>
      <div className="lab-patient-badges">
        {isCito && <span className="lab-flag lab-flag--cito">CITO</span>}
        {status && <span className="lab-status-label">{status}</span>}
      </div>
    </div>
  )
}

export default PatientBanner
