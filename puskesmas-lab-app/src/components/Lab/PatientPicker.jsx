import { FiPlus, FiSearch } from 'react-icons/fi'

const formatAge = (tanggalLahir) => {
  if (!tanggalLahir) return '-'
  const birthDate = new Date(tanggalLahir)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age -= 1
  return `${Math.max(age, 0)} th`
}

const maskNik = (nik) => {
  if (!nik) return '-'
  if (nik.length <= 6) return nik
  return `${nik.slice(0, 4)}••••••${nik.slice(-2)}`
}

function PatientPicker({ patients = [], query, onQueryChange, selectedId, onSelect, onAddNew, disabled = false }) {
  const normalizedQuery = query.trim().toLowerCase()
  const results = normalizedQuery
    ? patients.filter((patient) =>
        String(patient.nama_pasien || '').toLowerCase().includes(normalizedQuery)
        || String(patient.nik || '').includes(normalizedQuery)
      )
    : patients

  return (
    <div className="patient-picker">
      <label className="patient-picker-search">
        <FiSearch aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Cari nama atau NIK pasien..."
          disabled={disabled}
        />
      </label>

      <div className="patient-picker-results">
        {results.length > 0 ? results.map((patient) => (
          <button
            type="button"
            className={`patient-picker-row ${String(selectedId) === String(patient.id) ? 'is-selected' : ''}`}
            key={patient.id}
            onClick={() => onSelect(patient)}
            disabled={disabled}
          >
            <span>
              <strong>{patient.nama_pasien}</strong>
              <small>{formatAge(patient.tanggal_lahir)} · {patient.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</small>
            </span>
            <small>{maskNik(patient.nik)}</small>
          </button>
        )) : (
          <div className="patient-picker-empty">
            <span>Pasien tidak ditemukan.</span>
            {onAddNew && (
              <button type="button" className="mini-button" onClick={() => onAddNew(normalizedQuery)} disabled={disabled}>
                <FiPlus aria-hidden="true" /> Tambah pasien baru
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default PatientPicker
