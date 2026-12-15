import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiPlus, FiSave, FiSearch, FiSend, FiCornerUpLeft, FiX } from 'react-icons/fi'
import AppShell from '../../components/Layout/AppShell'
import PatientBanner from '../../components/Lab/PatientBanner'
import PatientPicker from '../../components/Lab/PatientPicker'
import ResultTable from '../../components/Lab/ResultTable'
import StatusStepper from '../../components/Lab/StatusStepper'
import AdminAnalytics from '../../components/UI/AdminAnalytics'
import EmptyState from '../../components/UI/EmptyState'
import { MetricCard } from '../../components/UI/SummaryMetric'
import Skeleton from '../../components/UI/Skeleton'
import StatusBadge from '../../components/UI/StatusBadge'
import { useDashboardAnalytics } from '../../hooks/useDashboardAnalytics'
import { usePageAlerts } from '../../hooks/usePageAlerts'
import { buildApiUrl } from '../../utils/api'
import { getStoredAuth } from '../../utils/auth'

const emptyPatientForm = {
  nik: '',
  nama_pasien: '',
  tanggal_lahir: '',
  jenis_kelamin: 'L',
  alamat: '',
  no_hp: '',
}

const emptyOrderForm = {
  pasien_id: '',
  kategori_id: '',
  is_cito: false,
}

const formatAge = (tanggalLahir) => {
  if (!tanggalLahir) return '-'

  const birthDate = new Date(tanggalLahir)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1
  }

  return `${Math.max(age, 0)} tahun`
}

function AnalisPage() {
  const location = useLocation()
  const isDashboard = location.pathname === '/analis'
  const isPasien = location.pathname === '/analis/pasien'
  const isOrder = location.pathname === '/analis/order'
  const isHasil = location.pathname === '/analis/hasil'

  const auth = getStoredAuth()
  const token = auth?.token
  const currentUserId = auth?.user?.id
  const isDemoUser = auth?.user?.role === 'demo'
  const {
    data: dashboardAnalytics,
    loading: analyticsLoading,
    error: analyticsError,
    retry: retryAnalytics,
  } = useDashboardAnalytics(isDashboard)

  const [patients, setPatients] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [resultOrders, setResultOrders] = useState([])
  const [selectedResultOrderId, setSelectedResultOrderId] = useState('')
  const [resultParameters, setResultParameters] = useState([])
  const [resultValues, setResultValues] = useState({})
  const [savingResult, setSavingResult] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [patientModalOpen, setPatientModalOpen] = useState(false)
  const [patientForm, setPatientForm] = useState(emptyPatientForm)
  const [orderForm, setOrderForm] = useState(emptyOrderForm)
  const [patientQuery, setPatientQuery] = useState('')

  const fetchAuthJson = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(data.message || 'Permintaan gagal')
    }

    return data
  }

  const loadPatients = useCallback(async () => {
    if (!token) return

    try {
      const data = await fetchAuthJson(buildApiUrl('/api/pasien'))
      setPatients(Array.isArray(data) ? data : data.data || [])
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  const loadCategories = useCallback(async () => {
    if (!token) return

    try {
      const data = await fetchAuthJson(buildApiUrl('/api/kategori-tes'))
      const rows = Array.isArray(data) ? data : data.data || []
      setCategories(rows)
      setOrderForm((current) => ({
        ...current,
        kategori_id: current.kategori_id || (rows[0]?.id ? String(rows[0].id) : ''),
      }))
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  const loadOrders = useCallback(async () => {
    if (!token) return

    try {
      const data = await fetchAuthJson(buildApiUrl('/api/pemeriksaan'))
      const rows = Array.isArray(data) ? data : data.data || []
      const activeRows = rows.filter((item) => item.status !== 'selesai')
      const parameterizedRows = activeRows.filter((item) => item.kategori_id)

      setOrders(rows)
      setResultOrders(parameterizedRows)

      if (!selectedResultOrderId && parameterizedRows.length > 0) {
        setSelectedResultOrderId(String(parameterizedRows[0].id))
      }
    } catch (err) {
      setError(err.message)
    }
  }, [selectedResultOrderId, token])

  const loadResultParameters = useCallback(async (orderId) => {
    if (!orderId || !token) {
      setResultParameters([])
      return
    }

    const targetOrder = resultOrders.find((item) => String(item.id) === String(orderId)) || orders.find((item) => String(item.id) === String(orderId))

    if (!targetOrder?.kategori_id) {
      setResultParameters([])
      return
    }

    try {
      const params = await fetchAuthJson(buildApiUrl(`/api/kategori-tes/${targetOrder.kategori_id}/parameter`))
      const paramRows = Array.isArray(params) ? params : params.data || []

      setResultParameters(paramRows)
      setResultValues(
        Object.fromEntries(
          paramRows.map((parameter) => [
            String(parameter.id),
            { nilai_hasil: '', catatan: '' },
          ])
        )
      )
    } catch (err) {
      setError(err.message)
    }
  }, [orders, resultOrders, token])

  const loadData = useCallback(async () => {
    if (!token) {
      setError('Sesi login belum aktif. Silakan masuk kembali.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await Promise.all([loadPatients(), loadCategories(), loadOrders()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [loadCategories, loadOrders, loadPatients, token])

  useEffect(() => {
    void loadData()
  }, [loadData])

  usePageAlerts([
    () => setError(''),
    () => setSuccessMessage(''),
  ])

  useEffect(() => {
    if (selectedResultOrderId) {
      void loadResultParameters(selectedResultOrderId)
    }
  }, [loadResultParameters, selectedResultOrderId])

  const handlePatientFormChange = (event) => {
    const { name, value } = event.target
    setPatientForm((current) => ({ ...current, [name]: value }))
  }

  const handleOrderFormChange = (event) => {
    const { name, value, type, checked } = event.target
    setOrderForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const closePatientModal = () => {
    setPatientModalOpen(false)
    setPatientForm(emptyPatientForm)
    setError('')
  }

  const handlePatientSubmit = async (event) => {
    event.preventDefault()

    try {
      await fetchAuthJson(buildApiUrl('/api/pasien'), {
        method: 'POST',
        body: JSON.stringify({
          nik: patientForm.nik.trim(),
          nama_pasien: patientForm.nama_pasien.trim(),
          tanggal_lahir: patientForm.tanggal_lahir,
          jenis_kelamin: patientForm.jenis_kelamin,
          alamat: patientForm.alamat.trim(),
          no_hp: patientForm.no_hp.trim(),
        }),
      })

      setSuccessMessage('Pasien baru berhasil ditambahkan.')
      closePatientModal()
      await loadPatients()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleOrderSubmit = async (event) => {
    event.preventDefault()

    if (!orderForm.pasien_id || !orderForm.kategori_id) {
      setError('Pilih pasien dan kategori tes terlebih dahulu.')
      return
    }

    try {
      await fetchAuthJson(buildApiUrl('/api/pemeriksaan'), {
        method: 'POST',
        body: JSON.stringify({
          pasien_id: Number(orderForm.pasien_id),
          kategori_id: Number(orderForm.kategori_id),
          analis_id: currentUserId,
          is_cito: Boolean(orderForm.is_cito),
          status: 'menunggu',
        }),
      })

      setSuccessMessage('Order pemeriksaan berhasil dibuat.')
      setOrderForm({
        pasien_id: '',
        kategori_id: categories[0]?.id ? String(categories[0].id) : '',
        is_cito: false,
      })
      await loadOrders()
    } catch (err) {
      setError(err.message)
    }
  }

  const selectedResultOrder = resultOrders.find((item) => String(item.id) === String(selectedResultOrderId)) || orders.find((item) => String(item.id) === String(selectedResultOrderId)) || null
  const filteredPatients = patientQuery.trim()
    ? patients.filter((patient) => {
        const query = patientQuery.trim().toLowerCase()
        return String(patient.nama_pasien || '').toLowerCase().includes(query)
          || String(patient.nik || '').includes(query)
      })
    : patients
  const missingParameterCount = resultParameters.filter((parameter) => {
    const nilai = resultValues[String(parameter.id)]?.nilai_hasil
    return String(nilai ?? '').trim() === ''
  }).length

  const handleResultFieldChange = (parameterId, field, value) => {
    setResultValues((current) => ({
      ...current,
      [String(parameterId)]: {
        ...(current[String(parameterId)] || {}),
        [field]: value,
      },
    }))
  }

  const handleResultSubmit = async (event) => {
    event.preventDefault()

    if (!selectedResultOrderId) {
      setError('Pilih pemeriksaan yang akan diinput hasilnya.')
      return
    }

    const hasil = resultParameters
      .map((parameter) => {
        const entry = resultValues[String(parameter.id)] || {}
        const nilaiHasil = String(entry.nilai_hasil ?? '').trim()

        if (!nilaiHasil) {
          return null
        }

        return {
          parameter_id: parameter.id,
          nilai_hasil: nilaiHasil,
          catatan: String(entry.catatan ?? '').trim(),
        }
      })
      .filter(Boolean)

    if (hasil.length === 0) {
      setError('Masukkan minimal satu nilai hasil untuk pemeriksaan ini.')
      return
    }

    setSavingResult(true)
    setError('')

    try {
      await fetchAuthJson(buildApiUrl(`/api/pemeriksaan/${selectedResultOrderId}/hasil`), {
        method: 'POST',
        body: JSON.stringify({ hasil }),
      })

      setSuccessMessage('Hasil lab berhasil disimpan dan menunggu validasi dokter.')
      setSelectedResultOrderId('')
      await loadOrders()
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingResult(false)
    }
  }

  const pageTitle = isDashboard ? 'Dashboard Analis' : isPasien ? 'Manajemen Pasien' : isOrder ? 'Order Pemeriksaan' : 'Input Hasil Lab'

  return (
    <AppShell
      role="analis"
      title={pageTitle}
      description="Input pemeriksaan dan simpan hasil dengan auto-flagging yang terintegrasi."
      accentClass="analis"
    >
      {isDemoUser && (
        <div className="error-box" style={{ marginBottom: '1rem' }}>
          Akun demo hanya bisa membaca data. Anda tidak dapat menambah pasien, membuat order, atau menyimpan hasil laboratorium.
        </div>
      )}

      {isDashboard ? (
        <div className="dashboard-summary">
          <div className="dashboard-summary-heading">
            <h3>Ringkasan Analis</h3>
          </div>
          {analyticsLoading ? (
            <div className="summary-grid">
              {Array.from({ length: 4 }, (_, index) => (
                <article className="summary-card" key={index}>
                  <Skeleton variant="metric" />
                </article>
              ))}
            </div>
          ) : !analyticsError && dashboardAnalytics?.summary ? (
            <div className="summary-grid">
              <MetricCard label="Pasien Terdaftar" value={dashboardAnalytics.summary.total_pasien} tone="analis" />
              <MetricCard label="Order Aktif" value={dashboardAnalytics.summary.order_aktif} tone="analis" />
              <MetricCard label="Hasil Tersimpan" value={dashboardAnalytics.summary.hasil_tersimpan} tone="analis" />
              <MetricCard label="Abnormal · 30 hari" value={dashboardAnalytics.summary.hasil_abnormal_30_hari} tone="analis" />
            </div>
          ) : !analyticsError ? (
            <EmptyState title="Belum ada ringkasan" description="Data ringkasan belum tersedia." />
          ) : null}
          <AdminAnalytics
            data={dashboardAnalytics}
            loading={analyticsLoading}
            error={analyticsError}
            onRetry={retryAnalytics}
          />
        </div>
      ) : (
        <div className="panel-stack">
          {isPasien && (
            <section className="panel">
              <div className="panel-header">
                <h3>Manajemen Pasien</h3>
                <label className="search-field">
                  <FiSearch aria-hidden="true" />
                  <input
                    type="search"
                    value={patientQuery}
                    onChange={(event) => setPatientQuery(event.target.value)}
                    placeholder="Cari nama atau NIK"
                  />
                </label>
                {!isDemoUser && (
                  <button type="button" className="action-button primary" onClick={() => setPatientModalOpen(true)}>
                    <span className="action-button__icon"><FiPlus /></span>
                    <span>Tambah Pasien</span>
                  </button>
                )}
              </div>

              {error && <div className="error-box">{error}</div>}
              {successMessage && <div className="success-box">{successMessage}</div>}

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>NIK</th>
                      <th>Umur</th>
                      <th>Jenis Kelamin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="4">Memuat data pasien...</td>
                      </tr>
                    ) : filteredPatients.length > 0 ? (
                      filteredPatients.map((row) => (
                        <tr key={row.id}>
                          <td>{row.nama_pasien}</td>
                          <td>{row.nik}</td>
                          <td>{formatAge(row.tanggal_lahir)}</td>
                          <td>{row.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4">Belum ada data pasien.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {isOrder && (
            <section className="panel">
              <div className="panel-header">
                <h3>Order Pemeriksaan</h3>
              </div>

              {error && <div className="error-box">{error}</div>}
              {successMessage && <div className="success-box">{successMessage}</div>}

              <form onSubmit={handleOrderSubmit} className="form-grid">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <span>Pasien</span>
                  <PatientPicker
                    patients={patients}
                    query={patientQuery}
                    onQueryChange={setPatientQuery}
                    selectedId={orderForm.pasien_id}
                    onSelect={(patient) => setOrderForm((current) => ({ ...current, pasien_id: String(patient.id) }))}
                    onAddNew={() => setPatientModalOpen(true)}
                    disabled={isDemoUser}
                  />
                </div>

                <label className="field">
                  <span>Kategori Tes</span>
                  <select name="kategori_id" value={orderForm.kategori_id} onChange={handleOrderFormChange}>
                    <option value="">Pilih kategori</option>
                    {categories.map((item) => (
                      <option key={item.id} value={item.id}>{item.nama_kategori}</option>
                    ))}
                  </select>
                </label>

                <label className="checkbox-field">
                  <input type="checkbox" name="is_cito" checked={orderForm.is_cito} onChange={handleOrderFormChange} />
                  <span>Prioritas / CITO</span>
                </label>

                {!isDemoUser && (
                  <div className="action-row" style={{ gridColumn: '1 / -1' }}>
                    <button type="submit" className="action-button primary">
                      <span className="action-button__icon"><FiPlus /></span>
                      <span>Buat Order</span>
                    </button>
                  </div>
                )}
              </form>

              <div className="table-scroll">
                <table className="data-table compact-table">
                  <thead>
                    <tr>
                      <th>Pasien</th>
                      <th>Status</th>
                      <th>CITO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="3">Memuat order pemeriksaan...</td>
                      </tr>
                    ) : orders.length > 0 ? (
                      orders.map((row) => (
                        <tr key={row.id}>
                          <td>{row.nama_pasien || 'Pasien'}</td>
                          <td><StatusBadge status={row.status} /></td>
                          <td>
                            <StatusBadge status={row.is_cito ? 'cito' : 'reguler'} />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3">Belum ada order pemeriksaan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {isHasil && (
            <section className="panel">
              <div className="lab-header">
                <div>
                  <p className="section-kicker">Pemeriksaan</p>
                  <h3>Input Hasil Lab</h3>
                </div>
                <div className="lab-header-status">
                  <StatusBadge status={selectedResultOrder?.is_cito ? 'cito' : 'reguler'} />
                  <StatusBadge status={selectedResultOrder?.status || 'menunggu'} />
                </div>
              </div>

              {error && <div className="error-box">{error}</div>}
              {successMessage && <div className="success-box">{successMessage}</div>}

              <div className="form-grid">
                <label className="field" style={{ gridColumn: '1 / -1' }}>
                  <span>Pemeriksaan</span>
                  <select value={selectedResultOrderId} onChange={(event) => setSelectedResultOrderId(event.target.value)}>
                    <option value="">Pilih pemeriksaan</option>
                    {resultOrders.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.nama_pasien} · {row.nama_kategori || 'Tes'}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {selectedResultOrder && (
                <>
                  <PatientBanner
                    patient={selectedResultOrder}
                    orderId={selectedResultOrder.id}
                    category={selectedResultOrder.nama_kategori}
                    isCito={selectedResultOrder.is_cito}
                    status={selectedResultOrder.status}
                  />
                  <StatusStepper
                    status={selectedResultOrder.status}
                    meta={[{ text: 'Analis' }, { text: 'Analis' }, { text: 'Menunggu dokter' }, { text: selectedResultOrder.catatan_dokter ? 'Catatan tersedia' : '' }, { text: '' }]}
                  />
                  {selectedResultOrder.status === 'revisi' && selectedResultOrder.catatan_dokter && (
                    <div className="lab-revision-note">
                      <strong><FiCornerUpLeft aria-hidden="true" /> Permintaan revisi dokter</strong>
                      <span>{selectedResultOrder.catatan_dokter}</span>
                    </div>
                  )}
                </>
              )}

              {selectedResultOrderId && resultParameters.length > 0 ? (
                <form onSubmit={handleResultSubmit}>
                  <ResultTable
                    parameters={resultParameters}
                    values={resultValues}
                    gender={selectedResultOrder.jenis_kelamin}
                    onValueChange={(parameterId, value) => handleResultFieldChange(parameterId, 'nilai_hasil', value)}
                    onNoteChange={(parameterId, value) => handleResultFieldChange(parameterId, 'catatan', value)}
                  />

                  {!isDemoUser && (
                    <div className="action-row" style={{ marginTop: '1rem' }}>
                      <button type="button" className="action-button secondary" onClick={() => setSuccessMessage('Perubahan hasil tersimpan sementara pada formulir.')}>
                        <span className="action-button__icon"><FiSave /></span>
                        <span>Simpan</span>
                      </button>
                      <button
                        type="submit"
                        className="action-button primary"
                        disabled={savingResult || missingParameterCount > 0}
                        title={missingParameterCount > 0 ? `${missingParameterCount} parameter belum diisi` : 'Kirim ke validasi dokter'}
                      >
                        <span className="action-button__icon"><FiSend /></span>
                        <span>{savingResult ? 'Mengirim...' : 'Kirim ke Validasi'}</span>
                      </button>
                    </div>
                  )}
                  {missingParameterCount > 0 && (
                    <p className="lab-missing-count">{missingParameterCount} parameter belum diisi</p>
                  )}
                </form>
              ) : (
                <div className="error-box">Belum ada parameter untuk pemeriksaan ini atau semua pemeriksaan sudah selesai.</div>
              )}
            </section>
          )}
        </div>
      )}

      {patientModalOpen && (
        <div className="modal-overlay" onClick={closePatientModal}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>Tambah Pasien</h3>
              <button type="button" className="mini-button" onClick={closePatientModal}>
                <span className="action-button__icon"><FiX /></span><span>Tutup</span>
              </button>
            </div>

            <form onSubmit={handlePatientSubmit} className="form-grid modal-form">
              <label className="field">
                <span>NIK</span>
                <input name="nik" value={patientForm.nik} onChange={handlePatientFormChange} />
              </label>

              <label className="field">
                <span>Nama Pasien</span>
                <input name="nama_pasien" value={patientForm.nama_pasien} onChange={handlePatientFormChange} />
              </label>

              <label className="field">
                <span>Tanggal Lahir</span>
                <input type="date" name="tanggal_lahir" value={patientForm.tanggal_lahir} onChange={handlePatientFormChange} />
              </label>

              <label className="field">
                <span>Jenis Kelamin</span>
                <select name="jenis_kelamin" value={patientForm.jenis_kelamin} onChange={handlePatientFormChange}>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </label>

              <label className="field" style={{ gridColumn: '1 / -1' }}>
                <span>Alamat</span>
                <input name="alamat" value={patientForm.alamat} onChange={handlePatientFormChange} />
              </label>

              <label className="field" style={{ gridColumn: '1 / -1' }}>
                <span>No HP</span>
                <input name="no_hp" value={patientForm.no_hp} onChange={handlePatientFormChange} />
              </label>

              <div className="modal-actions" style={{ gridColumn: '1 / -1' }}>
                <button type="button" className="mini-button" onClick={closePatientModal}>
                  <span className="action-button__icon"><FiX /></span><span>Batal</span>
                </button>
                <button type="submit" className="action-button primary">
                  <span className="action-button__icon"><FiSave /></span><span>Simpan Pasien</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  )
}

export default AnalisPage
