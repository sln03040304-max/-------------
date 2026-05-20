import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/format.js'

export default function CheckoutPage() {
  const { items, totals, clear } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    address: '',
    comment: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (items.length === 0) return
    setSubmitting(true)
    setError(null)
    try {
      const order = await api.createOrder({
        ...form,
        items: items.map((i) => ({
          product_id: i.product_id,
          size: i.size,
          quantity: i.quantity,
        })),
      })
      clear()
      navigate(`/success/${order.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <section className="section container">
        <h1>Оформление заказа</h1>
        <p className="muted">Корзина пуста.</p>
      </section>
    )
  }

  return (
    <section className="section container cart">
      <h1>Оформление заказа</h1>

      <div className="cart__grid">
        <form className="checkout-form" onSubmit={submit}>
          <label>
            Имя и фамилия
            <input name="customer_name" required minLength={2} value={form.customer_name} onChange={update} />
          </label>
          <label>
            Телефон
            <input name="customer_phone" required value={form.customer_phone} onChange={update} placeholder="+7 ___ ___-__-__" />
          </label>
          <label>
            E-mail
            <input type="email" name="customer_email" required value={form.customer_email} onChange={update} />
          </label>
          <label>
            Адрес доставки
            <input name="address" required value={form.address} onChange={update} placeholder="Город, улица, дом, квартира" />
          </label>
          <label>
            Комментарий (необязательно)
            <textarea name="comment" rows={3} value={form.comment} onChange={update} />
          </label>

          {error && <div className="alert">{error}</div>}

          <button className="btn btn--primary btn--block" type="submit" disabled={submitting}>
            {submitting ? 'Отправляем…' : `Подтвердить заказ · ${formatPrice(totals.sum)}`}
          </button>
        </form>

        <aside className="cart__summary">
          <h3>Ваш заказ</h3>
          {items.map((i) => (
            <div className="cart__row" key={i.key}>
              <span>{i.name} · {i.size} × {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="cart__row cart__row--total">
            <span>Итого</span>
            <span>{formatPrice(totals.sum)}</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
