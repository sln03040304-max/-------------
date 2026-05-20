import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('new')
  const [actioning, setActioning] = useState(null)

  const load = () => {
    setLoading(true)
    adminApi
      .listProducts()
      .then(setProducts)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category))
    return ['', ...Array.from(set).sort()]
  }, [products])

  const filtered = useMemo(() => {
    let list = products
    if (search) {
      const s = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.slug.toLowerCase().includes(s) ||
          p.category.toLowerCase().includes(s),
      )
    }
    if (category) list = list.filter((p) => p.category === category)
    list = [...list]
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'stock') list.sort((a, b) => a.in_stock - b.in_stock)
    else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return list
  }, [products, search, category, sort])

  const handleDelete = async (p) => {
    if (!confirm(`Удалить товар «${p.name}»? Это действие необратимо.`)) return
    setActioning(p.id)
    try {
      await adminApi.deleteProduct(p.id)
      setProducts((prev) => prev.filter((x) => x.id !== p.id))
    } catch (err) {
      alert(err.message)
    } finally {
      setActioning(null)
    }
  }

  const handleDuplicate = async (p) => {
    setActioning(p.id)
    try {
      const copy = await adminApi.duplicateProduct(p.id)
      setProducts((prev) => [copy, ...prev])
    } catch (err) {
      alert(err.message)
    } finally {
      setActioning(null)
    }
  }

  return (
    <div>
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Товары</h1>
          <div className="admin-page__sub">
            {filtered.length} из {products.length}
          </div>
        </div>
        <Link to="/admin/products/new" className="admin-btn admin-btn--primary">
          + Новый товар
        </Link>
      </header>

      <div className="admin-toolbar">
        <input
          className="admin-input"
          placeholder="Поиск по названию, slug, категории"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="admin-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c || 'Все категории'}
            </option>
          ))}
        </select>
        <select
          className="admin-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="new">Сначала новые</option>
          <option value="name">По названию</option>
          <option value="price_asc">Цена ↑</option>
          <option value="price_desc">Цена ↓</option>
          <option value="stock">По остатку</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading">Загрузка...</div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">Нет товаров. Создайте первый!</div>
      ) : (
        <div className="admin-card admin-card--flush">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}></th>
                <th>Название</th>
                <th>Категория</th>
                <th>Цена</th>
                <th>Остаток</th>
                <th style={{ width: 230 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.image ? (
                      <img className="admin-thumb" src={p.image} alt="" />
                    ) : (
                      <div className="admin-thumb admin-thumb--placeholder" />
                    )}
                  </td>
                  <td>
                    <Link to={`/admin/products/${p.id}`} className="admin-link">
                      {p.name}
                    </Link>
                    <div className="admin-muted admin-muted--sm">{p.slug}</div>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <div>{formatPrice(p.price)}</div>
                    {p.old_price ? (
                      <div className="admin-muted admin-muted--sm admin-strike">
                        {formatPrice(p.old_price)}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className={`admin-stock${p.in_stock <= 3 ? ' admin-stock--low' : ''}`}
                    >
                      {p.in_stock}
                    </span>
                  </td>
                  <td className="admin-row-actions">
                    <Link
                      to={`/admin/products/${p.id}`}
                      className="admin-btn admin-btn--sm admin-btn--ghost"
                    >
                      Изменить
                    </Link>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm admin-btn--ghost"
                      onClick={() => handleDuplicate(p)}
                      disabled={actioning === p.id}
                    >
                      Дубль
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm admin-btn--danger"
                      onClick={() => handleDelete(p)}
                      disabled={actioning === p.id}
                    >
                      ✕
                    </button>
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
