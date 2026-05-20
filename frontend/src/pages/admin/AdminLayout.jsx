import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { adminApi, auth } from '../../api.js'

export default function AdminLayout() {
  const navigate = useNavigate()

  if (!auth.isAuthed()) {
    return <Navigate to="/admin/login" replace />
  }

  const handleLogout = async () => {
    await adminApi.logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <div className="admin__brand">
          <span className="admin__brand-logo">A</span>
          <div>
            <div className="admin__brand-name">ATELIER</div>
            <div className="admin__brand-sub">админ-панель</div>
          </div>
        </div>
        <nav className="admin__nav">
          <NavLink to="/admin" end className="admin__nav-link">
            <span className="admin__nav-icon">▦</span> Дашборд
          </NavLink>
          <NavLink to="/admin/products" className="admin__nav-link">
            <span className="admin__nav-icon">◫</span> Товары
          </NavLink>
          <NavLink to="/admin/categories" className="admin__nav-link">
            <span className="admin__nav-icon">☰</span> Категории
          </NavLink>
          <NavLink to="/admin/orders" className="admin__nav-link">
            <span className="admin__nav-icon">✎</span> Заказы
          </NavLink>
        </nav>
        <div className="admin__sidebar-footer">
          <a href="/" className="admin__nav-link admin__nav-link--ghost">
            ← На сайт
          </a>
          <button type="button" className="admin__logout" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </aside>

      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  )
}
