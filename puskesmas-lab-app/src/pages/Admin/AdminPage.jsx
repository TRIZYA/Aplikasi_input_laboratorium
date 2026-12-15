import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiChevronUp, FiEdit3, FiPlus, FiSearch, FiSave, FiTrash2, FiX } from 'react-icons/fi'
import AppShell from '../../components/Layout/AppShell'
import AdminAnalytics from '../../components/UI/AdminAnalytics'
import Button from '../../components/UI/Button'
import ConfirmDialog from '../../components/UI/ConfirmDialog'
import EmptyState from '../../components/UI/EmptyState'
import ErrorState from '../../components/UI/ErrorState'
import Input from '../../components/UI/Input'
import Modal from '../../components/UI/Modal'
import Select from '../../components/UI/Select'
import Textarea from '../../components/UI/Textarea'
import { MetricCard } from '../../components/UI/SummaryMetric'
import Skeleton from '../../components/UI/Skeleton'
import {
  validateCategoryForm,
  validateParameterForm,
  validateUserForm,
} from '../../utils/adminValidation'
import { buildApiUrl } from '../../utils/api'
import { getStoredAuth } from '../../utils/auth'
import { usePageAlerts } from '../../hooks/usePageAlerts'

const emptyCategoryForm = {
  nama_kategori: '',
  deskripsi: '',
}

const emptyParameterForm = {
  kategori_id: '',
  nama_parameter: '',
  satuan: '',
  nilai_rujukan: '',
  min_pria: '',
  max_pria: '',
  min_wanita: '',
  max_wanita: '',
}

const emptyUserForm = {
  username: '',
  nama_lengkap: '',
  role: 'admin',
  password: '',
}

function AdminPage() {
  const location = useLocation()
  const isDashboard = location.pathname === '/admin'
  const isUsers = location.pathname === '/admin/users'
  const isKategori = location.pathname === '/admin/kategori'
  const isParameter = location.pathname === '/admin/parameter'

  const [userRows, setUserRows] = useState([])
  const [userSearch, setUserSearch] = useState('')
  const [userPage, setUserPage] = useState(1)
  const [userPageSize, setUserPageSize] = useState('10')
  const [userSort, setUserSort] = useState({ key: 'username', direction: 'asc' })
  const [categorySearch, setCategorySearch] = useState('')
  const [categoryPage, setCategoryPage] = useState(1)
  const [categoryPageSize, setCategoryPageSize] = useState('10')
  const [categorySort, setCategorySort] = useState({ key: 'id', direction: 'asc' })
  const [parameterSearch, setParameterSearch] = useState('')
  const [parameterPage, setParameterPage] = useState(1)
  const [parameterPageSize, setParameterPageSize] = useState('10')
  const [parameterSort, setParameterSort] = useState({ key: 'nama_parameter', direction: 'asc' })
  const [kategoriRows, setKategoriRows] = useState([])
  const [parameterRows, setParameterRows] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [userLoading, setUserLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [categoryFormError, setCategoryFormError] = useState('')
  const [parameterFormError, setParameterFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [parameterForm, setParameterForm] = useState(emptyParameterForm)
  const [userForm, setUserForm] = useState(emptyUserForm)
  const [userFormError, setUserFormError] = useState('')
  const [userModalOpen, setUserModalOpen] = useState(false)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [parameterModalOpen, setParameterModalOpen] = useState(false)
  const [editingUserId, setEditingUserId] = useState(null)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [editingParameterId, setEditingParameterId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const auth = getStoredAuth()
  const token = auth?.token
  const currentUserId = auth?.user?.id
  const isDemoUser = auth?.user?.role === 'demo'

  const filteredUserRows = userRows.filter((user) => {
    const query = userSearch.trim().toLocaleLowerCase('id-ID')
    return !query || [user.username, user.nama, user.role]
      .some((value) => String(value || '').toLocaleLowerCase('id-ID').includes(query))
  })
  const sortedUserRows = [...filteredUserRows].sort((left, right) => {
    const leftValue = String(left[userSort.key] || '').toLocaleLowerCase('id-ID')
    const rightValue = String(right[userSort.key] || '').toLocaleLowerCase('id-ID')
    const comparison = leftValue.localeCompare(rightValue, 'id-ID')
    return userSort.direction === 'asc' ? comparison : -comparison
  })
  const pageSize = Number(userPageSize)
  const userPageCount = Math.max(1, Math.ceil(sortedUserRows.length / pageSize))
  const currentUserPage = Math.min(userPage, userPageCount)
  const visibleUserRows = sortedUserRows.slice((currentUserPage - 1) * pageSize, currentUserPage * pageSize)
  const firstUserRow = sortedUserRows.length ? (currentUserPage - 1) * pageSize + 1 : 0
  const lastUserRow = Math.min(currentUserPage * pageSize, sortedUserRows.length)
  const filteredCategoryRows = kategoriRows.filter((category) => {
    const query = categorySearch.trim().toLocaleLowerCase('id-ID')
    return !query || [category.id, category.nama_kategori, category.deskripsi]
      .some((value) => String(value || '').toLocaleLowerCase('id-ID').includes(query))
  })
  const sortedCategoryRows = [...filteredCategoryRows].sort((left, right) => {
    const comparison = categorySort.key === 'id'
      ? Number(left.id) - Number(right.id)
      : String(left[categorySort.key] || '').localeCompare(String(right[categorySort.key] || ''), 'id-ID')
    return categorySort.direction === 'asc' ? comparison : -comparison
  })
  const categoryPageSizeNumber = Number(categoryPageSize)
  const categoryPageCount = Math.max(1, Math.ceil(sortedCategoryRows.length / categoryPageSizeNumber))
  const currentCategoryPage = Math.min(categoryPage, categoryPageCount)
  const visibleCategoryRows = sortedCategoryRows.slice(
    (currentCategoryPage - 1) * categoryPageSizeNumber,
    currentCategoryPage * categoryPageSizeNumber
  )
  const firstCategoryRow = sortedCategoryRows.length ? (currentCategoryPage - 1) * categoryPageSizeNumber + 1 : 0
  const lastCategoryRow = Math.min(currentCategoryPage * categoryPageSizeNumber, sortedCategoryRows.length)
  const filteredParameterRows = parameterRows.filter((parameter) => {
    const categoryName = kategoriRows.find((category) => Number(category.id) === Number(parameter.kategori_id))?.nama_kategori || ''
    const query = parameterSearch.trim().toLocaleLowerCase('id-ID')
    return !query || [parameter.nama_parameter, categoryName, parameter.satuan]
      .some((value) => String(value || '').toLocaleLowerCase('id-ID').includes(query))
  })
  const getParameterSortValue = (parameter, key) => {
    if (key === 'kategori') {
      return kategoriRows.find((category) => Number(category.id) === Number(parameter.kategori_id))?.nama_kategori || ''
    }
    if (key === 'rentang_pria') return `${parameter.min_pria ?? ''}-${parameter.max_pria ?? ''}`
    if (key === 'rentang_wanita') return `${parameter.min_wanita ?? ''}-${parameter.max_wanita ?? ''}`
    return parameter[key]
  }
  const sortedParameterRows = [...filteredParameterRows].sort((left, right) => {
    const leftValue = String(getParameterSortValue(left, parameterSort.key) || '').toLocaleLowerCase('id-ID')
    const rightValue = String(getParameterSortValue(right, parameterSort.key) || '').toLocaleLowerCase('id-ID')
    const comparison = leftValue.localeCompare(rightValue, 'id-ID', { numeric: true })
    return parameterSort.direction === 'asc' ? comparison : -comparison
  })
  const parameterPageSizeNumber = Number(parameterPageSize)
  const parameterPageCount = Math.max(1, Math.ceil(sortedParameterRows.length / parameterPageSizeNumber))
  const currentParameterPage = Math.min(parameterPage, parameterPageCount)
  const visibleParameterRows = sortedParameterRows.slice(
    (currentParameterPage - 1) * parameterPageSizeNumber,
    currentParameterPage * parameterPageSizeNumber
  )
  const firstParameterRow = sortedParameterRows.length ? (currentParameterPage - 1) * parameterPageSizeNumber + 1 : 0
  const lastParameterRow = Math.min(currentParameterPage * parameterPageSizeNumber, sortedParameterRows.length)

  const fetchAuthJson = async (url, options = {}) => {
    const auth = getStoredAuth()
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    }

    if (auth?.token) {
      headers.Authorization = `Bearer ${auth.token}`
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

  const loadUsers = useCallback(async () => {
    if (!token) return

    setUserLoading(true)
    setError('')

    try {
      const data = await fetchAuthJson(buildApiUrl('/api/users'))
      const rows = (data.data || data || []).map((user) => ({
        id: user.id,
        username: user.username,
        nama: user.nama_lengkap || user.nama || user.username,
        role: user.role,
      }))
      setUserRows(rows)
    } catch (err) {
      setError(err.message)
    } finally {
      setUserLoading(false)
    }
  }, [token])

  const loadMasterData = useCallback(async () => {
    if (!token) {
      setError('Sesi login belum aktif. Silakan masuk kembali.')
      return
    }

    setLoading(true)
    if (isDashboard) setAnalyticsLoading(true)
    setError('')

    try {
      const [data, analyticsResult] = await Promise.all([
        fetchAuthJson(buildApiUrl('/api/master')),
        isDashboard ? fetchAuthJson(buildApiUrl('/api/dashboard/analytics')) : Promise.resolve(null),
      ])
      setKategoriRows(data.kategori || [])
      setParameterRows(data.parameter || [])
      if (analyticsResult) setAnalytics(analyticsResult.data)

      if ((data.kategori || []).length > 0 && !parameterForm.kategori_id) {
        setParameterForm((current) => ({
          ...current,
          kategori_id: String(data.kategori[0].id),
        }))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      if (isDashboard) setAnalyticsLoading(false)
    }
  }, [isDashboard, parameterForm.kategori_id, token])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers()
      void loadMasterData()
    }, 0)

    return () => clearTimeout(timer)
  }, [loadMasterData, loadUsers])

  usePageAlerts([
    () => setError(''),
    () => setSuccessMessage(''),
    () => setCategoryFormError(''),
    () => setParameterFormError(''),
    () => setUserFormError(''),
    () => setDeleteTarget(null),
  ])

  const handleCategoryChange = (event) => {
    const { name, value } = event.target
    setCategoryForm((current) => ({ ...current, [name]: value }))
  }

  const handleParameterChange = (event) => {
    const { name, value } = event.target
    setParameterForm((current) => ({ ...current, [name]: value }))
  }

  const handleUserFormChange = (event) => {
    const { name, value } = event.target
    setUserForm((current) => ({ ...current, [name]: value }))
  }

  const closeUserModal = () => {
    setUserModalOpen(false)
    setEditingUserId(null)
    setUserForm(emptyUserForm)
    setUserFormError('')
  }

  const openCreateUserModal = () => {
    setEditingUserId(null)
    setUserForm(emptyUserForm)
    setUserFormError('')
    setUserModalOpen(true)
  }

  const openEditUserModal = (user) => {
    setEditingUserId(user.id)
    setUserForm({
      username: user.username,
      nama_lengkap: user.nama || user.nama_lengkap || '',
      role: user.role || 'admin',
      password: '',
    })
    setUserFormError('')
    setUserModalOpen(true)
  }

  const handleUserSubmit = async (event) => {
    event.preventDefault()

    const trimmedPassword = String(userForm.password || '').trim()
    const validationMessage = validateUserForm({
      ...userForm,
      password: trimmedPassword,
      isCreate: !editingUserId,
    })
    if (validationMessage) {
      setUserFormError(validationMessage)
      return
    }

    if (editingUserId && trimmedPassword && trimmedPassword.length < 6) {
      setUserFormError('Password minimal 6 karakter.')
      return
    }

    try {
      if (editingUserId) {
        const data = await fetchAuthJson(buildApiUrl(`/api/users/${editingUserId}`), {
          method: 'PUT',
          body: JSON.stringify({
            username: userForm.username.trim(),
            nama_lengkap: userForm.nama_lengkap.trim(),
            role: userForm.role.trim(),
          }),
        })

        if (trimmedPassword) {
          await fetchAuthJson(buildApiUrl(`/api/users/${editingUserId}/reset-password`), {
            method: 'POST',
            body: JSON.stringify({ new_password: trimmedPassword }),
          })
        }

        setUserRows((current) => current.map((user) => (user.id === editingUserId ? {
          ...user,
          username: data.data.username,
          nama: data.data.nama_lengkap,
          role: data.data.role,
        } : user)))
        setSuccessMessage(trimmedPassword
          ? `Data user "${data.data.username}" berhasil diperbarui dan password direset.`
          : `Data user "${data.data.username}" berhasil diperbarui.`)
      } else {
        const data = await fetchAuthJson(buildApiUrl('/api/auth/register'), {
          method: 'POST',
          body: JSON.stringify({
            username: userForm.username.trim(),
            password: trimmedPassword,
            role: userForm.role.trim(),
            nama_lengkap: userForm.nama_lengkap.trim(),
          }),
        })

        const createdUser = data.user || data.data
        setUserRows((current) => [{
          id: createdUser.id,
          username: createdUser.username,
          nama: createdUser.nama_lengkap || createdUser.nama || createdUser.username,
          role: createdUser.role,
        }, ...current])
        setSuccessMessage(`User "${createdUser.username}" berhasil dibuat.`)
      }

      closeUserModal()
    } catch (err) {
      setUserFormError(err.message)
    }
  }

  const openCategoryModal = (category = null) => {
    setEditingCategoryId(category?.id || null)
    setCategoryForm(category ? {
      nama_kategori: category.nama_kategori || '',
      deskripsi: category.deskripsi || '',
    } : emptyCategoryForm)
    setCategoryFormError('')
    setCategoryModalOpen(true)
  }

  const closeCategoryModal = () => {
    setCategoryModalOpen(false)
    setEditingCategoryId(null)
    setCategoryForm(emptyCategoryForm)
    setCategoryFormError('')
  }

  const handleCategorySubmit = async (event) => {
    event.preventDefault()

    const validationMessage = validateCategoryForm(categoryForm)
    if (validationMessage) {
      setCategoryFormError(validationMessage)
      return
    }

    setSubmitting(true)
    setError('')
    setCategoryFormError('')
    setSuccessMessage('')

    try {
      const payload = {
        nama_kategori: categoryForm.nama_kategori.trim(),
        deskripsi: categoryForm.deskripsi.trim(),
      }

      if (editingCategoryId) {
        const data = await fetchAuthJson(buildApiUrl(`/api/kategori-tes/${editingCategoryId}`), {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        setKategoriRows((current) => current.map((row) => row.id === editingCategoryId ? data.data : row))
        setSuccessMessage(`Kategori "${data.data.nama_kategori}" berhasil diperbarui.`)
      } else {
        const data = await fetchAuthJson(buildApiUrl('/api/kategori-tes'), {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        setKategoriRows((current) => [data.data, ...current])
        setSuccessMessage(`Kategori "${data.data.nama_kategori}" berhasil ditambahkan.`)
      }

      closeCategoryModal()
    } catch (err) {
      setCategoryFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const openParameterModal = (parameter = null) => {
    setEditingParameterId(parameter?.id || null)
    setParameterForm(parameter ? {
      kategori_id: String(parameter.kategori_id || ''),
      nama_parameter: parameter.nama_parameter || '',
      satuan: parameter.satuan || '',
      nilai_rujukan: parameter.nilai_rujukan || '',
      min_pria: parameter.min_pria ?? '',
      max_pria: parameter.max_pria ?? '',
      min_wanita: parameter.min_wanita ?? '',
      max_wanita: parameter.max_wanita ?? '',
    } : {
      ...emptyParameterForm,
      kategori_id: kategoriRows[0]?.id ? String(kategoriRows[0].id) : '',
    })
    setParameterFormError('')
    setParameterModalOpen(true)
  }

  const closeParameterModal = () => {
    setParameterModalOpen(false)
    setEditingParameterId(null)
    setParameterForm({
      ...emptyParameterForm,
      kategori_id: kategoriRows[0]?.id ? String(kategoriRows[0].id) : '',
    })
    setParameterFormError('')
  }

  const handleParameterSubmit = async (event) => {
    event.preventDefault()

    const validationMessage = validateParameterForm(parameterForm)
    if (validationMessage) {
      setParameterFormError(validationMessage)
      return
    }

    setSubmitting(true)
    setError('')
    setParameterFormError('')
    setSuccessMessage('')

    try {
      const payload = {
        kategori_id: Number(parameterForm.kategori_id),
        nama_parameter: parameterForm.nama_parameter.trim(),
        satuan: parameterForm.satuan.trim(),
        nilai_rujukan: parameterForm.nilai_rujukan.trim(),
        min_pria: parameterForm.min_pria === '' ? null : Number(parameterForm.min_pria),
        max_pria: parameterForm.max_pria === '' ? null : Number(parameterForm.max_pria),
        min_wanita: parameterForm.min_wanita === '' ? null : Number(parameterForm.min_wanita),
        max_wanita: parameterForm.max_wanita === '' ? null : Number(parameterForm.max_wanita),
      }

      if (editingParameterId) {
        const data = await fetchAuthJson(buildApiUrl(`/api/parameter-tes/${editingParameterId}`), {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        setParameterRows((current) => current.map((row) => row.id === editingParameterId ? data.data : row))
        setSuccessMessage(`Parameter "${data.data.nama_parameter}" berhasil diperbarui.`)
      } else {
        const data = await fetchAuthJson(buildApiUrl('/api/parameter-tes'), {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        setParameterRows((current) => [data.data, ...current])
        setSuccessMessage(`Parameter "${data.data.nama_parameter}" berhasil ditambahkan.`)
      }

      closeParameterModal()
    } catch (err) {
      setParameterFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!userId) return
    if (userId === currentUserId) {
      setError('Anda tidak dapat menghapus akun aktif saat ini.')
      return
    }

    const user = userRows.find((row) => row.id === userId)
    setDeleteTarget({ type: 'user', id: userId, label: user?.username || userForm.username || String(userId) })
  }

  const handleDeleteCategory = (category) => {
    setDeleteTarget({ type: 'category', id: category.id, label: category.nama_kategori })
  }

  const handleDeleteParameter = (parameter) => {
    setDeleteTarget({ type: 'parameter', id: parameter.id, label: parameter.nama_parameter })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return

    try {
      if (deleteTarget.type === 'user') {
        await fetchAuthJson(buildApiUrl(`/api/users/${deleteTarget.id}`), { method: 'DELETE' })
        setUserRows((current) => current.filter((user) => user.id !== deleteTarget.id))
        setSuccessMessage(`Pengguna "${deleteTarget.label}" berhasil dihapus.`)
      }

      if (deleteTarget.type === 'category') {
        await fetchAuthJson(buildApiUrl(`/api/kategori-tes/${deleteTarget.id}`), { method: 'DELETE' })
        setKategoriRows((current) => current.filter((row) => row.id !== deleteTarget.id))
        setSuccessMessage(`Kategori "${deleteTarget.label}" berhasil dihapus.`)
      }

      if (deleteTarget.type === 'parameter') {
        await fetchAuthJson(buildApiUrl(`/api/parameter-tes/${deleteTarget.id}`), { method: 'DELETE' })
        setParameterRows((current) => current.filter((row) => row.id !== deleteTarget.id))
        setSuccessMessage(`Parameter "${deleteTarget.label}" berhasil dihapus.`)
      }

      setDeleteTarget(null)
    } catch (err) {
      setError(err.message)
      setDeleteTarget(null)
    }
  }

  const pageTitle = isDashboard ? 'Dashboard Admin' : isUsers ? 'Manajemen User' : isKategori ? 'Kategori Tes' : 'Parameter Tes'

  return (
    <AppShell
      role="admin"
      title={pageTitle}
      description="Kelola pengguna, kategori tes, dan parameter referensi laboratorium."
      accentClass="admin"
    >
      {isDemoUser && (
        <div className="error-box" style={{ marginBottom: '1rem' }}>
          Akun demo hanya bisa melihat data. Fitur tambah, edit, dan hapus tidak tersedia untuk role ini.
        </div>
      )}

      {isDashboard ? (
        <div className="dashboard-summary">
          <div className="dashboard-summary-heading">
            <h3>Operasional Laboratorium</h3>
          </div>
          {analyticsLoading ? (
            <div className="summary-grid">
              {Array.from({ length: 4 }, (_, index) => (
                <article className="summary-card" key={index}>
                  <Skeleton variant="metric" />
                </article>
              ))}
            </div>
          ) : !error && analytics?.summary ? (
            <div className="summary-grid">
              <MetricCard label="Pemeriksaan Hari Ini" value={analytics.summary.pemeriksaan_hari_ini} tone="admin" />
              <MetricCard label="Menunggu Validasi" value={analytics.summary.menunggu_validasi} tone="admin" />
              <MetricCard label="Perlu Revisi" value={analytics.summary.perlu_revisi} tone="admin" />
              <MetricCard label="Hasil Abnormal · 30 hari" value={analytics.summary.hasil_abnormal_30_hari} tone="admin" />
            </div>
          ) : !error ? (
            <EmptyState title="Belum ada ringkasan" description="Data ringkasan belum tersedia." />
          ) : null}
          <AdminAnalytics data={analytics} loading={analyticsLoading} error={error} onRetry={loadMasterData} />
        </div>
      ) : (
        <div className="panel-stack">
          {(isUsers) && (
            <section className="panel">
            <div className="panel-header">
              <h3>Manajemen Pengguna</h3>
              {!isDemoUser && (
                <Button className="action-button primary" variant="primary" type="button" icon={<FiPlus />} onClick={openCreateUserModal}>
                  Tambah User
                </Button>
              )}
            </div>
            <div className="admin-table-toolbar">
              <label className="admin-table-search">
                <FiSearch aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Cari pengguna"
                  placeholder="Cari username, nama, atau role"
                  value={userSearch}
                  onChange={(event) => {
                    setUserSearch(event.target.value)
                    setUserPage(1)
                  }}
                />
                {userSearch && (
                  <button type="button" aria-label="Bersihkan pencarian" onClick={() => setUserSearch('')}>
                    <FiX aria-hidden="true" />
                  </button>
                )}
              </label>
              <label className="admin-table-page-size">
                <span>Baris</span>
                <select
                  aria-label="Jumlah baris per halaman"
                  value={userPageSize}
                  onChange={(event) => {
                    setUserPageSize(event.target.value)
                    setUserPage(1)
                  }}
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </label>
            </div>
            <div className="table-scroll admin-table-wrap">
              <table className="data-table admin-data-table">
                <thead>
                  <tr>
                    {[
                      { key: 'username', label: 'Username' },
                      { key: 'nama', label: 'Nama Lengkap' },
                      { key: 'role', label: 'Role' },
                    ].map((column) => {
                      const active = userSort.key === column.key
                      const SortIcon = active && userSort.direction === 'asc' ? FiChevronUp : FiChevronDown

                      return (
                        <th key={column.key} aria-sort={active ? (userSort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                          <button
                            type="button"
                            className="admin-table-sort"
                            onClick={() => {
                              setUserSort((current) => ({
                                key: column.key,
                                direction: current.key === column.key && current.direction === 'asc' ? 'desc' : 'asc',
                              }))
                              setUserPage(1)
                            }}
                          >
                            {column.label}
                            <SortIcon aria-hidden="true" />
                          </button>
                        </th>
                      )
                    })}
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {userLoading ? (
                    <tr>
                      <td colSpan="4"><Skeleton variant="rows" rows={4} /></td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="4"><ErrorState message={error} onRetry={loadUsers} /></td>
                    </tr>
                  ) : visibleUserRows.length > 0 ? (
                    visibleUserRows.map((row) => (
                      <tr key={row.id}>
                        <td>{row.username}</td>
                        <td>{row.nama}</td>
                        <td><span className="admin-user-role">{row.role}</span></td>
                        <td>
                          {!isDemoUser ? (
                            <Button className="admin-users-edit" variant="secondary" type="button" icon={<FiEdit3 />} onClick={() => openEditUserModal(row)}>
                              Edit
                            </Button>
                          ) : (
                            <span className="admin-user-role">Read only</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : userSearch ? (
                    <tr>
                      <td colSpan="4">
                        <EmptyState title="Tidak ada hasil" description={`Tidak ada pengguna yang cocok dengan “${userSearch}”.`} />
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan="4"><EmptyState title="Belum ada pengguna" description="Belum ada akun pengguna." /></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {!userLoading && !error && sortedUserRows.length > 0 && (
              <div className="admin-table-pagination">
                <span>Menampilkan {firstUserRow}–{lastUserRow} dari {sortedUserRows.length}</span>
                <div>
                  <Button
                    variant="icon"
                    type="button"
                    aria-label="Halaman sebelumnya"
                    disabled={currentUserPage <= 1}
                    onClick={() => setUserPage((page) => Math.max(1, page - 1))}
                  >
                    <FiChevronLeft aria-hidden="true" />
                  </Button>
                  <span>Halaman {currentUserPage} dari {userPageCount}</span>
                  <Button
                    variant="icon"
                    type="button"
                    aria-label="Halaman berikutnya"
                    disabled={currentUserPage >= userPageCount}
                    onClick={() => setUserPage((page) => Math.min(userPageCount, page + 1))}
                  >
                    <FiChevronRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}
          </section>
        )}

            {(isKategori || isParameter) && (
              <section className="panel-stack">
                {isKategori ? (
                <div className="panel">
                <div className="panel-header">
                  <h3>Kategori Tes</h3>
                  {!isDemoUser && (
                    <Button className="action-button primary" variant="primary" type="button" icon={<FiPlus />} onClick={() => openCategoryModal()}>
                      Tambah Kategori
                    </Button>
                  )}
                </div>

                {error && <div className="error-box">{error}</div>}
                {successMessage && <div className="success-box">{successMessage}</div>}

                <div className="admin-table-toolbar">
                  <label className="admin-table-search">
                    <FiSearch aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Cari kategori"
                      placeholder="Cari ID, nama, atau deskripsi"
                      value={categorySearch}
                      onChange={(event) => {
                        setCategorySearch(event.target.value)
                        setCategoryPage(1)
                      }}
                    />
                    {categorySearch && (
                      <button type="button" aria-label="Bersihkan pencarian" onClick={() => setCategorySearch('')}>
                        <FiX aria-hidden="true" />
                      </button>
                    )}
                  </label>
                  <label className="admin-table-page-size">
                    <span>Baris</span>
                    <select
                      aria-label="Jumlah baris per halaman"
                      value={categoryPageSize}
                      onChange={(event) => {
                        setCategoryPageSize(event.target.value)
                        setCategoryPage(1)
                      }}
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </label>
                </div>

                <div className="table-scroll admin-table-wrap">
                  <table className="data-table admin-data-table">
                    <thead>
                      <tr>
                        {[
                          { key: 'id', label: 'ID' },
                          { key: 'nama_kategori', label: 'Nama Kategori' },
                          { key: 'deskripsi', label: 'Deskripsi' },
                        ].map((column) => {
                          const active = categorySort.key === column.key
                          const SortIcon = active && categorySort.direction === 'asc' ? FiChevronUp : FiChevronDown

                          return (
                            <th key={column.key} aria-sort={active ? (categorySort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                              <button
                                type="button"
                                className="admin-table-sort"
                                onClick={() => {
                                  setCategorySort((current) => ({
                                    key: column.key,
                                    direction: current.key === column.key && current.direction === 'asc' ? 'desc' : 'asc',
                                  }))
                                  setCategoryPage(1)
                                }}
                              >
                                {column.label}
                                <SortIcon aria-hidden="true" />
                              </button>
                            </th>
                          )
                        })}
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="4"><Skeleton variant="rows" rows={3} /></td></tr>
                      ) : error ? (
                        <tr><td colSpan="4"><ErrorState message={error} onRetry={loadMasterData} /></td></tr>
                      ) : visibleCategoryRows.length ? (
                        visibleCategoryRows.map((row) => (
                          <tr key={row.id}>
                            <td>{row.id}</td>
                            <td>{row.nama_kategori}</td>
                            <td>{row.deskripsi || '-'}</td>
                            <td>
                              {!isDemoUser ? (
                                <Button className="admin-users-edit" variant="secondary" type="button" icon={<FiEdit3 />} onClick={() => openCategoryModal(row)}>
                                  Edit
                                </Button>
                              ) : (
                                <span className="admin-user-role">Read only</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : categorySearch ? (
                        <tr><td colSpan="4"><EmptyState title="Tidak ada hasil" description={`Tidak ada kategori yang cocok dengan “${categorySearch}”.`} /></td></tr>
                      ) : (
                        <tr><td colSpan="4"><EmptyState title="Belum ada kategori" description="Belum ada kategori tes." /></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {!loading && !error && sortedCategoryRows.length > 0 && (
                  <div className="admin-table-pagination">
                    <span>Menampilkan {firstCategoryRow}–{lastCategoryRow} dari {sortedCategoryRows.length}</span>
                    <div>
                      <Button variant="icon" type="button" aria-label="Halaman sebelumnya" disabled={currentCategoryPage <= 1} onClick={() => setCategoryPage((page) => Math.max(1, page - 1))}>
                        <FiChevronLeft aria-hidden="true" />
                      </Button>
                      <span>Halaman {currentCategoryPage} dari {categoryPageCount}</span>
                      <Button variant="icon" type="button" aria-label="Halaman berikutnya" disabled={currentCategoryPage >= categoryPageCount} onClick={() => setCategoryPage((page) => Math.min(categoryPageCount, page + 1))}>
                        <FiChevronRight aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
                  </div>
                ) : null}

                {isParameter ? (
                  <div className="panel">
                <div className="panel-header">
                  <h3>Parameter Tes</h3>
                  {!isDemoUser && (
                    <Button className="action-button primary" variant="primary" type="button" icon={<FiPlus />} onClick={() => openParameterModal()}>
                      Tambah Parameter
                    </Button>
                  )}
                </div>

                {successMessage && <div className="success-box">{successMessage}</div>}
                <div className="admin-table-toolbar">
                  <label className="admin-table-search">
                    <FiSearch aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Cari parameter"
                      placeholder="Cari parameter, kategori, atau satuan"
                      value={parameterSearch}
                      onChange={(event) => {
                        setParameterSearch(event.target.value)
                        setParameterPage(1)
                      }}
                    />
                    {parameterSearch && (
                      <button type="button" aria-label="Bersihkan pencarian" onClick={() => setParameterSearch('')}>
                        <FiX aria-hidden="true" />
                      </button>
                    )}
                  </label>
                  <label className="admin-table-page-size">
                    <span>Baris</span>
                    <select
                      aria-label="Jumlah baris per halaman"
                      value={parameterPageSize}
                      onChange={(event) => {
                        setParameterPageSize(event.target.value)
                        setParameterPage(1)
                      }}
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </label>
                </div>

                <div className="table-scroll admin-table-wrap">
                  <table className="data-table admin-data-table">
                    <thead>
                      <tr>
                        {[
                          { key: 'nama_parameter', label: 'Nama Parameter' },
                          { key: 'kategori', label: 'Kategori' },
                          { key: 'satuan', label: 'Satuan' },
                          { key: 'rentang_pria', label: 'Rujukan Pria' },
                          { key: 'rentang_wanita', label: 'Rujukan Wanita' },
                        ].map((column) => {
                          const active = parameterSort.key === column.key
                          const SortIcon = active && parameterSort.direction === 'asc' ? FiChevronUp : FiChevronDown

                          return (
                            <th key={column.key} aria-sort={active ? (parameterSort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                              <button
                                type="button"
                                className="admin-table-sort"
                                onClick={() => {
                                  setParameterSort((current) => ({
                                    key: column.key,
                                    direction: current.key === column.key && current.direction === 'asc' ? 'desc' : 'asc',
                                  }))
                                  setParameterPage(1)
                                }}
                              >
                                {column.label}
                                <SortIcon aria-hidden="true" />
                              </button>
                            </th>
                          )
                        })}
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="6"><Skeleton variant="rows" rows={4} /></td></tr>
                      ) : error ? (
                        <tr><td colSpan="6"><ErrorState message={error} onRetry={loadMasterData} /></td></tr>
                      ) : visibleParameterRows.length ? (
                        visibleParameterRows.map((row) => (
                          <tr key={row.id}>
                            <td>{row.nama_parameter}</td>
                            <td>{kategoriRows.find((item) => Number(item.id) === Number(row.kategori_id))?.nama_kategori || '-'}</td>
                            <td>{row.satuan || '-'}</td>
                            <td>{row.min_pria != null && row.max_pria != null ? `${row.min_pria}-${row.max_pria}` : '-'}</td>
                            <td>{row.min_wanita != null && row.max_wanita != null ? `${row.min_wanita}-${row.max_wanita}` : '-'}</td>
                            <td>
                              {!isDemoUser ? (
                                <Button className="admin-users-edit" variant="secondary" type="button" icon={<FiEdit3 />} onClick={() => openParameterModal(row)}>
                                  Edit
                                </Button>
                              ) : (
                                <span className="admin-user-role">Read only</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : parameterSearch ? (
                        <tr><td colSpan="6"><EmptyState title="Tidak ada hasil" description={`Tidak ada parameter yang cocok dengan “${parameterSearch}”.`} /></td></tr>
                      ) : (
                        <tr><td colSpan="6"><EmptyState title="Belum ada parameter" description="Belum ada parameter tes." /></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {!loading && !error && sortedParameterRows.length > 0 && (
                  <div className="admin-table-pagination">
                    <span>Menampilkan {firstParameterRow}–{lastParameterRow} dari {sortedParameterRows.length}</span>
                    <div>
                      <Button variant="icon" type="button" aria-label="Halaman sebelumnya" disabled={currentParameterPage <= 1} onClick={() => setParameterPage((page) => Math.max(1, page - 1))}>
                        <FiChevronLeft aria-hidden="true" />
                      </Button>
                      <span>Halaman {currentParameterPage} dari {parameterPageCount}</span>
                      <Button variant="icon" type="button" aria-label="Halaman berikutnya" disabled={currentParameterPage >= parameterPageCount} onClick={() => setParameterPage((page) => Math.min(parameterPageCount, page + 1))}>
                        <FiChevronRight aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
                  </div>
                ) : null}
              </section>
            )}
        </div>
      )}

      {userModalOpen && (
        <Modal open onClose={closeUserModal} title={editingUserId ? 'Edit User' : 'Tambah User'} className="admin-user-form-modal">
            <div className="modal-header">
              <h3>{editingUserId ? 'Edit User' : 'Tambah User'}</h3>
              <Button variant="icon" type="button" aria-label="Tutup" onClick={closeUserModal}><FiX /></Button>
            </div>

            <form onSubmit={handleUserSubmit} className="form-grid modal-form">
              <Input label="Username" name="username" autoComplete="username" value={userForm.username} onChange={handleUserFormChange} />
              <Input label="Nama Lengkap" name="nama_lengkap" autoComplete="name" value={userForm.nama_lengkap} onChange={handleUserFormChange} />
              <Select label="Role" name="role" value={userForm.role} onChange={handleUserFormChange}>
                <option value="admin">Admin</option>
                <option value="analis">Analis</option>
                <option value="dokter">Dokter</option>
                <option value="demo">Demo</option>
              </Select>
              <Input
                label={editingUserId ? 'Password Baru (opsional)' : 'Password'}
                type="password"
                name="password"
                autoComplete="new-password"
                value={userForm.password}
                onChange={handleUserFormChange}
                placeholder={editingUserId ? 'Kosongkan bila tidak ingin mengganti password' : 'Minimal 6 karakter'}
              />

              {userFormError && <div className="error-box">{userFormError}</div>}

              <div className="modal-actions">
                <Button variant="ghost" type="button" onClick={closeUserModal}>Batal</Button>
                {editingUserId && (
                  <Button
                    variant="danger"
                    type="button"
                    icon={<FiTrash2 />}
                    onClick={() => handleDeleteUser(editingUserId)}
                    disabled={editingUserId === currentUserId}
                  >Hapus User</Button>
                )}
                <Button type="submit" variant="primary" icon={editingUserId ? <FiSave /> : <FiPlus />}>
                  {editingUserId ? 'Simpan Perubahan' : 'Tambah User'}
                </Button>
              </div>
            </form>
        </Modal>
      )}

      {categoryModalOpen && (
        <Modal open onClose={closeCategoryModal} title={editingCategoryId ? 'Edit Kategori' : 'Tambah Kategori'} className="admin-category-form-modal">
            <div className="modal-header">
              <h3>{editingCategoryId ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
              <Button variant="icon" type="button" aria-label="Tutup" onClick={closeCategoryModal}><FiX /></Button>
            </div>

            <form onSubmit={handleCategorySubmit} className="form-grid modal-form">
              <Input label="Nama Kategori" name="nama_kategori" value={categoryForm.nama_kategori} onChange={handleCategoryChange} placeholder="Contoh: Hematologi" />
              <Textarea fieldClassName="field" label="Deskripsi (opsional)" name="deskripsi" rows="4" value={categoryForm.deskripsi} onChange={handleCategoryChange} />

              {categoryFormError && <div className="error-box">{categoryFormError}</div>}

              <div className="modal-actions">
                <div className="modal-actions__left">
                  {editingCategoryId && (
                    <Button
                      variant="danger"
                      type="button"
                      icon={<FiTrash2 />}
                      onClick={() => handleDeleteCategory({ id: editingCategoryId, nama_kategori: categoryForm.nama_kategori })}
                    >Hapus Kategori</Button>
                  )}
                </div>

                <div className="modal-actions__right">
                  <Button variant="ghost" type="button" onClick={closeCategoryModal}>Batal</Button>
                  <Button type="submit" variant="primary" icon={<FiSave />} loading={submitting}>
                    {editingCategoryId ? 'Simpan Perubahan' : 'Tambah Kategori'}
                  </Button>
                </div>
              </div>
            </form>
        </Modal>
      )}

      {parameterModalOpen && (
        <Modal
          open
          onClose={closeParameterModal}
          title={editingParameterId ? 'Edit Parameter' : 'Tambah Parameter'}
          size="wide"
          className="admin-parameter-form-modal"
        >
            <div className="modal-header">
              <h3>{editingParameterId ? 'Edit Parameter' : 'Tambah Parameter'}</h3>
              <Button variant="icon" type="button" aria-label="Tutup" onClick={closeParameterModal}><FiX /></Button>
            </div>

            <form onSubmit={handleParameterSubmit} className="admin-parameter-form">
              <section className="admin-form-section">
                <h4>Identitas</h4>
                <div className="admin-parameter-fields">
                  <Select label="Kategori" name="kategori_id" value={parameterForm.kategori_id} onChange={handleParameterChange}>
                    {kategoriRows.map((item) => (
                      <option key={item.id} value={item.id}>{item.nama_kategori}</option>
                    ))}
                  </Select>
                  <Input label="Nama Parameter" name="nama_parameter" value={parameterForm.nama_parameter} onChange={handleParameterChange} placeholder="Contoh: Hemoglobin" />
                </div>
              </section>

              <section className="admin-form-section">
                <h4>Satuan</h4>
                <div className="admin-parameter-fields">
                  <Input label="Satuan" name="satuan" value={parameterForm.satuan} onChange={handleParameterChange} placeholder="g/dL" />
                  <Input label="Nilai Rujukan" name="nilai_rujukan" value={parameterForm.nilai_rujukan} onChange={handleParameterChange} placeholder="12-15" />
                </div>
              </section>

              <section className="admin-form-section">
                <h4>Rentang Rujukan</h4>
                <div className="admin-reference-groups">
                  <fieldset className="admin-reference-group">
                    <legend>Pria</legend>
                    <div className="admin-reference-values">
                      <Input label="Minimum" name="min_pria" type="number" step="any" inputMode="decimal" value={parameterForm.min_pria} onChange={handleParameterChange} />
                      <Input label="Maksimum" name="max_pria" type="number" step="any" inputMode="decimal" value={parameterForm.max_pria} onChange={handleParameterChange} />
                    </div>
                  </fieldset>
                  <fieldset className="admin-reference-group">
                    <legend>Wanita</legend>
                    <div className="admin-reference-values">
                      <Input label="Minimum" name="min_wanita" type="number" step="any" inputMode="decimal" value={parameterForm.min_wanita} onChange={handleParameterChange} />
                      <Input label="Maksimum" name="max_wanita" type="number" step="any" inputMode="decimal" value={parameterForm.max_wanita} onChange={handleParameterChange} />
                    </div>
                  </fieldset>
                </div>
              </section>

              {parameterFormError && <div className="error-box modal-error">{parameterFormError}</div>}

              <div className="modal-actions">
                <div className="modal-actions__left">
                  {editingParameterId && (
                    <Button
                      variant="danger"
                      type="button"
                      icon={<FiTrash2 />}
                      onClick={() => handleDeleteParameter({ id: editingParameterId, nama_parameter: parameterForm.nama_parameter })}
                    >Hapus Parameter</Button>
                  )}
                </div>

                <div className="modal-actions__right">
                  <Button variant="ghost" type="button" onClick={closeParameterModal}>Batal</Button>
                  <Button type="submit" variant="primary" icon={<FiSave />} loading={submitting}>
                    {editingParameterId ? 'Simpan Perubahan' : 'Tambah Parameter'}
                  </Button>
                </div>
              </div>
            </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
          title={`Hapus ${deleteTarget.label}?`}
          message={`Apakah Anda yakin ingin menghapus ${deleteTarget.label}?`}
        />
      )}
    </AppShell>
  )
}

export default AdminPage
