import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/format.js'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totals } = useCart()

  if (items.length === 0) {
    return (
      <section className="section container">
        <h1>Корзина</h1>
        <p className="muted">Пока пусто. Перейдите в каталог и выберите что-нибудь красивое.</p>
        <Link to="/catalog" className="btn btn--primary">В каталог</Link>
      </section>
    )
  }

  return (
    <section className="section container cart">
      <h1>Корзина</h1>

      <div className="cart__grid">
        <div className="cart__items">
          {items.map((item) => (
            <div key={item.key} className="cart-item">
              <img src={item.image} alt={item.name} className="cart-item__image" />
              <div className="cart-item__info">
                <Link to={`/product/${item.slug}`} className="cart-item__name">
                  {item.name}
                </Link>
                <div className="cart-item__meta">Размер: {item.size}</div>
                <div className="cart-item__meta">{formatPrice(item.price)}</div>
              </div>
              <div className="cart-item__qty">
                <button onClick={() => updateQuantity(item.key, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</button>
              </div>
              <div className="cart-item__total">
                {formatPrice(item.price * item.quantity)}
              </div>
              <button className="cart-item__remove" onClick={() => removeItem(item.key)}>×</button>
            </div>
          ))}
        </div>

        <aside className="cart__summary">
          <h3>Итого</h3>
          <div className="cart__row">
            <span>Товары ({totals.count})</span>
            <span>{formatPrice(totals.sum)}</span>
          </div>
          <div className="cart__row">
            <span>Доставка</span>
            <span>рассчитаем после оформления</span>
          </div>
          <div className="cart__row cart__row--total">
            <span>К оплате</span>
            <span>{formatPrice(totals.sum)}</span>
          </div>
          <Link to="/checkout" className="btn btn--primary btn--block">
            Оформить заказ
          </Link>
        </aside>
      </div>
    </section>
  )
}
