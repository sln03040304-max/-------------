import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api.js'

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    adminApi
      .listCategoryStats()
      .then(setCats)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const startEdit = (c) => {
    setEditing(c.name)
    setDraft(c.name)
    setError('')
  }

  const saveEdit = async () => {
    if (!draft.trim() || draft.trim() === editing) {
      setEditing(null)
      return
    }
    try {
      await adminApi.renameCategory(editing, draft.trim())
      setEditing(null)
      setDraft('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Категории</h1>
          <div className="admin-page__sub">
            Категории создаются автоматически при добавлении товаров. Переименование изменит
            категорию у всех товаров сразу.
          </div>
        </div>
        <Link to="/admin/products/new" className="admin-btn admin-btn--primary">
          + Новый товар
        </Link>
      </header>

      {error && <div className="admin-alert">{error}</div>}

      {loading ? (
        <div className="admin-loading">Загрузка...</div>
      ) : cats.length === 0 ? (
        <div className="admin-empty">Категорий пока нет. Создайте первый товар.</div>
      ) : (
        <div className="admin-card admin-card--flush">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Товаров</th>
                <th style={{ width: 280 }}></th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.name}>
                  <td>
                    {editing === c.name ? (
                      <input
                        autoFocus
                        className="admin-field__input"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') setEditing(null)
                        }}
                      />
                    ) : (
                      <strong>{c.name}</strong>
                    )}
                  </td>
                  <td>{c.count}</td>
                  <td className="admin-row-actions">
                    <Link
                      to={`/catalog/${encodeURIComponent(c.name)}`}
                      target="_blank"
                      className="admin-btn admin-btn--sm admin-btn--ghost"
                    >
                      На сайте ↗
                    </Link>
                    {editing === c.name ? (
                      <>
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--primary"
                          onClick={saveEdit}
                        >
                          Сохранить
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--ghost"
                          onClick={() => setEditing(null)}
                        >
                          Отмена
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm admin-btn--ghost"
                        onClick={() => startEdit(c)}
                      >
                        Переименовать
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
