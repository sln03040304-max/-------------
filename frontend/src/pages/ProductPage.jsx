import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/format.js'

export default function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [size, setSize] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    api
      .getProduct(slug)
      .then((p) => {
        setProduct(p)
        const sizes = p.sizes.split(',').map((s) => s.trim()).filter(Boolean)
        setSize(sizes[0] || '')
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="container section"><p className="muted">Загрузка…</p></div>
  if (error || !product)
    return <div className="container section"><p className="muted">Товар не найден</p></div>

  const sizes = product.sizes.split(',').map((s) => s.trim()).filter(Boolean)
  const colors = product.colors.split(',').map((s) => s.trim()).filter(Boolean)

  const handleAdd = () => {
    addItem(product, size, 1)
    navigate('/cart')
  }

  return (
    <section className="section container product">
      <div className="product__image">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="product__info">
        <div className="product__category">{product.category}</div>
        <h1 className="product__name">{product.name}</h1>
        <div className="product__price">
          <span>{formatPrice(product.price)}</span>
          {product.old_price && (
            <span className="card__price-old">{formatPrice(product.old_price)}</span>
          )}
        </div>

        <p className="product__desc">{product.description}</p>

        {colors.length > 0 && (
          <div className="product__row">
            <div className="product__label">Цвет:</div>
            <div>{colors.join(' · ')}</div>
          </div>
        )}

        <div className="product__row">
          <div className="product__label">Размер:</div>
          <div className="sizes">
            {sizes.map((s) => (
              <button
                key={s}
                className={`size ${size === s ? 'size--active' : ''}`}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn--primary btn--lg" onClick={handleAdd} disabled={!size}>
          Добавить в корзину
        </button>

        <div className="product__meta">
          <p>🚚 Бесплатная доставка от 10 000 ₽</p>
          <p>↩ Обмен и возврат в течение 14 дней</p>
          <p>✦ В наличии: {product.in_stock} шт.</p>
        </div>
      </div>
    </section>
  )
}
