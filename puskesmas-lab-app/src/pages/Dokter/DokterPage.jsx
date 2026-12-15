import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiCheckCircle, FiCornerUpLeft, FiEye, FiSearch } from 'react-icons/fi'
import AppShell from '../../components/Layout/AppShell'
import PatientBanner from '../../components/Lab/PatientBanner'
import ResultTable from '../../components/Lab/ResultTable'
import StatusStepper from '../../components/Lab/StatusStepper'
import AdminAnalytics from '../../components/UI/AdminAnalytics'
import EmptyState from '../../components/UI/EmptyState'
import { MetricCard } from '../../components/UI/SummaryMetric'
import Skeleton from '../../components/UI/Skeleton'
import StatusBadge from '../../components/UI/StatusBadge'
import Textarea from '../../components/UI/Textarea'
import { useDashboardAnalytics } from '../../hooks/useDashboardAnalytics'
import { usePageAlerts } from '../../hooks/usePageAlerts'
import { buildApiUrl } from '../../utils/api'
import { getStoredAuth } from '../../utils/auth'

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

function DokterPage() {
  const location = useLocation()
  const isDashboard = location.pathname === '/dokter'
  const isValidasi = location.pathname === '/dokter/validasi'
  const isRiwayat = location.pathname === '/dokter/riwayat'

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

  const [pemeriksaanRows, setPemeriksaanRows] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [selectedDetail, setSelectedDetail] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [catatanDokter, setCatatanDokter] = useState('')
  const [historyQuery, setHistoryQuery] = useState('')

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

  const loadPemeriksaan = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const data = await fetchAuthJson(buildApiUrl('/api/pemeriksaan'))
      const rows = Array.isArray(data) ? data : data.data || []
      setPemeriksaanRows(rows)

      if (!selectedId && rows.length > 0) {
        setSelectedId(rows[0].id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [selectedId, token])

  const loadSelectedDetail = useCallback(async (pemeriksaanId) => {
    if (!pemeriksaanId || !token) return

    try {
      const data = await fetchAuthJson(buildApiUrl(`/api/pemeriksaan/${pemeriksaanId}`))
      setSelectedDetail(data)
      setCatatanDokter(data.catatan_dokter || '')
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  useEffect(() => {
    void loadPemeriksaan()
  }, [loadPemeriksaan])

  usePageAlerts([
    () => setError(''),
    () => setSuccessMessage(''),
  ])

  useEffect(() => {
    if (selectedId) {
      void loadSelectedDetail(selectedId)
    }
  }, [loadSelectedDetail, selectedId])

  const handleValidasi = async (status) => {
    if (status === 'revisi' && !catatanDokter.trim()) {
      setError('Catatan wajib diisi saat meminta revisi.')
      return
    }

    if (!selectedId || !currentUserId) {
      setError('Sesi dokter belum aktif.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      await fetchAuthJson(buildApiUrl(`/api/pemeriksaan/${selectedId}/validasi`), {
        method: 'POST',
        body: JSON.stringify({
          validator_id: Number(currentUserId),
          status,
          catatan_dokter: catatanDokter.trim() || null,
        }),
      })

      setSuccessMessage(status === 'selesai' ? 'Hasil berhasil divalidasi.' : 'Pemeriksaan dikembalikan untuk revisi.')
      await loadPemeriksaan()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const pageTitle = isDashboard ? 'Dashboard Dokter' : isValidasi ? 'Antrean Validasi' : 'Riwayat Pasien'

  const pendingRows = pemeriksaanRows
    .filter((row) => row.status === 'menunggu_validasi' || row.status === 'revisi')
    .sort((a, b) => Number(Boolean(b.is_cito)) - Number(Boolean(a.is_cito)))
  const selectedPatient = selectedDetail ? {
    nama_pasien: selectedDetail.nama_pasien,
    nik: selectedDetail.nik,
    tanggal_lahir: selectedDetail.tanggal_lahir,
    jenis_kelamin: selectedDetail.jenis_kelamin,
  } : null
  const reviewParameters = selectedDetail?.detail_hasil?.map((item) => ({
    id: item.parameter_id || item.id,
    nama_parameter: item.nama_parameter,
    satuan: item.satuan,
    nilai_rujukan: item.nilai_rujukan,
    min_pria: item.min_pria,
    max_pria: item.max_pria,
    min_wanita: item.min_wanita,
    max_wanita: item.max_wanita,
  })) || []
  const reviewValues = Object.fromEntries((selectedDetail?.detail_hasil || []).map((item) => [
    String(item.parameter_id || item.id),
    { nilai_hasil: item.nilai_hasil, catatan: item.catatan },
  ]))
  const historyRows = historyQuery.trim()
    ? pemeriksaanRows.filter((row) => String(row.nama_pasien || '').toLowerCase().includes(historyQuery.trim().toLowerCase())
      || String(row.nik || '').includes(historyQuery.trim()))
    : pemeriksaanRows

  return (
    <AppShell
      role="dokter"
      title={pageTitle}
      description="Tinjau hasil laboratorium, validasi pemeriksaan, dan buat catatan klinis."
      accentClass="dokter"
    >
      {isDemoUser && (
        <div className="error-box" style={{ marginBottom: '1rem' }}>
          Akun demo hanya dapat melihat hasil dan riwayat. Validasi, revisi, dan persetujuan klinis tidak tersedia untuk role ini.
        </div>
      )}

      {isDashboard ? (
        <div className="dashboard-summary">
          <div className="dashboard-summary-heading">
            <h3>Ringkasan Dokter</h3>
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
              <MetricCard label="Antrean Validasi" value={dashboardAnalytics.summary.menunggu_validasi} tone="dokter" />
              <MetricCard label="Perlu Revisi" value={dashboardAnalytics.summary.perlu_revisi} tone="dokter" />
              <MetricCard label="Selesai · 30 hari" value={dashboardAnalytics.summary.selesai_30_hari} tone="dokter" />
              <MetricCard label="Total Pemeriksaan" value={dashboardAnalytics.summary.total_pemeriksaan} tone="dokter" />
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
          {isValidasi && (
            <>
              <section className="panel">
                <div className="panel-header">
                  <h3>Antrean Validasi</h3>
                  <span className="pill total">{pendingRows.length} pemeriksaan</span>
                </div>

                {error && <div className="error-box">{error}</div>}
                {successMessage && <div className="success-box">{successMessage}</div>}

                <div className="table-scroll">
                  <table className="data-table compact-table">
                    <thead>
                      <tr>
                        <th>Pasien</th>
                        <th>Status</th>
                        <th>Prioritas</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="4">Memuat antrean...</td></tr>
                      ) : pendingRows.length > 0 ? (
                        pendingRows.map((row) => (
                          <tr key={row.id}>
                            <td>{row.nama_pasien}</td>
                            <td><StatusBadge status={row.status} /></td>
                            <td><StatusBadge status={row.is_cito ? 'cito' : 'reguler'} /></td>
                            <td>
                              <button type="button" className="mini-button success" onClick={() => setSelectedId(row.id)}>
                                <span className="action-button__icon"><FiEye /></span><span>Review</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan="4">Belum ada pemeriksaan menunggu validasi.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel review-panel">
                <div className="panel-header">
                  <h3>Tinjauan Hasil</h3>
                </div>

                {!selectedDetail ? (
                  <div className="error-box">Pilih pemeriksaan untuk meninjau hasil.</div>
                ) : (
                  <div className="review-card">
                    <PatientBanner
                      patient={selectedPatient}
                      orderId={selectedDetail.id}
                      category={selectedDetail.nama_kategori}
                      isCito={selectedDetail.is_cito}
                      status={selectedDetail.status}
                    />
                    <StatusStepper
                      status={selectedDetail.status}
                      meta={[{ text: 'Analis' }, { text: 'Analis' }, { text: 'Dokter' }, { text: selectedDetail.status === 'revisi' ? 'Perlu revisi' : 'Validasi' }, { text: '' }]}
                    />

                    {reviewParameters.length > 0 ? (
                      <ResultTable
                        parameters={reviewParameters}
                        values={reviewValues}
                        gender={selectedDetail.jenis_kelamin}
                        readOnly
                      />
                    ) : (
                      <div className="error-box">Belum ada hasil untuk pemeriksaan ini.</div>
                    )}

                    <Textarea
                      fieldClassName="field textarea-field"
                      label="Catatan Klinis"
                      rows="4"
                      value={catatanDokter}
                      onChange={(event) => setCatatanDokter(event.target.value)}
                      placeholder="Masukkan catatan klinis atau alasan revisi..."
                    />

                    {!isDemoUser && (
                      <div className="action-row">
                        <button type="button" className="action-button danger" onClick={() => handleValidasi('revisi')} disabled={submitting}>
                          <span className="action-button__icon"><FiCornerUpLeft /></span>
                          {submitting ? 'Memproses...' : 'Tolak / Revisi'}
                        </button>
                        <button type="button" className="action-button success" onClick={() => handleValidasi('selesai')} disabled={submitting}>
                          <span className="action-button__icon"><FiCheckCircle /></span>
                          {submitting ? 'Memproses...' : 'Validasi & Sahkan'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </>
          )}

          {isRiwayat && (
            <section className="panel">
              <div className="panel-header">
                <h3>Riwayat Pasien</h3>
                <label className="search-field">
                  <FiSearch aria-hidden="true" />
                  <input
                    type="search"
                    value={historyQuery}
                    onChange={(event) => setHistoryQuery(event.target.value)}
                    placeholder="Cari pasien atau NIK"
                  />
                </label>
              </div>
              <div className="table-scroll">
                <table className="data-table compact-table">
                  <thead>
                    <tr>
                      <th>Pasien</th>
                      <th>Tanggal · Tren</th>
                      <th>Status</th>
                      <th>Prioritas</th>
                      <th>Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyRows.length > 0 ? (
                      historyRows.map((row) => (
                        <tr key={row.id}>
                          <td>{row.nama_pasien}</td>
                          <td>{row.waktu_daftar ? new Date(row.waktu_daftar).toLocaleDateString('id-ID') : '-'}</td>
                          <td><StatusBadge status={row.status} /></td>
                          <td><StatusBadge status={row.is_cito ? 'cito' : 'reguler'} /></td>
                          <td>{row.catatan_dokter || '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="5">Belum ada riwayat pemeriksaan.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  )
}

export default DokterPage
