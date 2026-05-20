import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import ProductCard from '../components/ProductCard.jsx'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.listProducts({ sort: 'new' })
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero__bg" />
        <div className="container hero__content">
          <div className="hero__eyebrow">Новая коллекция · SS</div>
          <h1 className="hero__title">
            Одежда,<br />в которой хочется жить
          </h1>
          <p className="hero__sub">
            Лаконичные силуэты, натуральные ткани и безупречный крой —
            для тех, кто ценит простоту и элегантность.
          </p>
          <Link to="/catalog" className="btn btn--primary">
            Смотреть коллекцию
          </Link>
        </div>
      </section>

      <section className="section container">
        <div className="section__header">
          <h2>Новинки</h2>
          <Link to="/catalog" className="link">Все товары →</Link>
        </div>

        {loading ? (
          <p className="muted">Загрузка…</p>
        ) : (
          <div className="grid">
            {products.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="banners container">
        <div className="banner banner--dark">
          <div>
            <h3>Пальто и верхняя одежда</h3>
            <p>Мягкая шерсть, классические силуэты</p>
            <Link to="/catalog/Верхняя одежда" className="btn btn--ghost-light">
              Перейти
            </Link>
          </div>
        </div>
        <div className="banner banner--light">
          <div>
            <h3>Платья</h3>
            <p>От вечерних до повседневных</p>
            <Link to="/catalog/Платья" className="btn btn--ghost">
              Перейти
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
