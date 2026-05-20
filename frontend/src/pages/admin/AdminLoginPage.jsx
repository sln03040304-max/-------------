import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { adminApi, auth } from '../../api.js'

export default function AdminLoginPage() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (auth.isAuthed()) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await adminApi.login(login.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Не удалось войти')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <div className="admin-login__brand">ATELIER</div>
        <div className="admin-login__title">Вход в админ-панель</div>

        <label className="admin-field">
          <span className="admin-field__label">Логин</span>
          <input
            className="admin-field__input"
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            autoFocus
            required
          />
        </label>

        <label className="admin-field">
          <span className="admin-field__label">Пароль</span>
          <input
            className="admin-field__input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <div className="admin-alert">{error}</div>}

        <button className="admin-btn admin-btn--primary" disabled={loading} type="submit">
          {loading ? 'Вход...' : 'Войти'}
        </button>

        <div className="admin-login__hint">
          По умолчанию: <code>admin</code> / <code>admin123</code>
        </div>
      </form>
    </div>
  )
}
