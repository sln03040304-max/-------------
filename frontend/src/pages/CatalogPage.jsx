import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import ProductCard from '../components/ProductCard.jsx'

export default function CatalogPage() {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const sort = searchParams.get('sort') || 'new'
  const search = searchParams.get('search') || ''

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    api
      .listProducts({ category, sort, search })
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [category, sort, search])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  return (
    <section className="section container">
      <div className="catalog__header">
        <h1>{category || 'Каталог'}</h1>
        <div className="catalog__controls">
          <input
            type="search"
            className="input"
            placeholder="Поиск…"
            defaultValue={search}
            onChange={(e) => updateParam('search', e.target.value)}
          />
          <select
            className="input"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="new">Новинки</option>
            <option value="price_asc">Цена ↑</option>
            <option value="price_desc">Цена ↓</option>
          </select>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="chips">
          <Link
            className={`chip ${!category ? 'chip--active' : ''}`}
            to="/catalog"
          >
            Все
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              className={`chip ${category === c ? 'chip--active' : ''}`}
              to={`/catalog/${encodeURIComponent(c)}`}
            >
              {c}
            </Link>
          ))}
        </div>
      )}

      {loading ? (
        <p className="muted">Загрузка…</p>
      ) : products.length === 0 ? (
        <p className="muted">Ничего не найдено</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}
