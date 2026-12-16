import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import logoMark from '../../assets/logo-mark.svg'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/UI/Button'
import Input from '../../components/UI/Input'
import { buildApiUrl } from '../../utils/api'
import { STORAGE_KEY, getRoleLandingPath } from '../../utils/auth'

function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = {
        username: String(form.username).trim(),
        password: String(form.password).trim(),
      }

      const response = await fetch(buildApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login gagal')
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          token: data.token,
          user: data.user,
        })
      )

      const landingPath = getRoleLandingPath(data.user?.role || 'admin')
      navigate(landingPath, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <img className="login-logo" src={logoMark} alt="Lab Puskesmas" />
          <h1>Masuk</h1>
          <p>Sistem Laboratorium Puskesmas</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <Input
            label="Username"
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Masukkan username"
          />

          <div className="login-password-field">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Masukkan password"
            />
            <button
              type="button"
              className="login-password-toggle"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </div>

          {error && <div className="error-box" role="alert">{error}</div>}

          <Button type="submit" variant="primary" loading={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div className="login-footer">
          <p>Akun demo</p>
          <ul>
            <li><span>Admin</span><span>demo1 / demo123</span></li>
            <li><span>Analis</span><span>demo2 / demo123</span></li>
            <li><span>Dokter</span><span>demo3 / demo123</span></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
