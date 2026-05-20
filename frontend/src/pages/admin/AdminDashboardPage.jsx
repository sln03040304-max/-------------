import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.listOrders()])
      .then(([s, o]) => {
        setStats(s)
        setOrders(o)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="admin-loading">Загрузка...</div>

  return (
    <div>
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Дашборд</h1>
          <div className="admin-page__sub">Сводная статистика по магазину</div>
        </div>
        <Link to="/admin/products/new" className="admin-btn admin-btn--primary">
          + Новый товар
        </Link>
      </header>

      {stats && (
        <div className="admin-stats">
          <StatCard label="Товаров" value={stats.products_count} hint={`${stats.categories} категорий`} />
          <StatCard label="Заказов" value={stats.orders_count} hint="всего" />
          <StatCard label="Выручка" value={formatPrice(stats.revenue)} hint="за всё время" />
          <StatCard
            label="Мало на складе"
            value={stats.low_stock}
            hint="≤ 3 единиц"
            tone={stats.low_stock > 0 ? 'warn' : 'ok'}
          />
        </div>
      )}

      <section className="admin-card">
        <header className="admin-card__header">
          <h2 className="admin-card__title">Последние заказы</h2>
          <Link to="/admin/orders" className="admin-card__link">
            Все заказы →
          </Link>
        </header>
        {orders.length === 0 ? (
          <div className="admin-empty">Заказов пока нет</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Клиент</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customer_name}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>
                    <span className={`admin-status admin-status--${o.status}`}>
                      {humanStatus(o.status)}
                    </span>
                  </td>
                  <td className="admin-muted">
                    {new Date(o.created_at).toLocaleString('ru-RU')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

function StatCard({ label, value, hint, tone }) {
  return (
    <div className={`admin-stat${tone ? ` admin-stat--${tone}` : ''}`}>
      <div className="admin-stat__label">{label}</div>
      <div className="admin-stat__value">{value}</div>
      {hint && <div className="admin-stat__hint">{hint}</div>}
    </div>
  )
}

export function humanStatus(s) {
  switch (s) {
    case 'new':
      return 'Новый'
    case 'paid':
      return 'Оплачен'
    case 'shipped':
      return 'Отправлен'
    case 'done':
      return 'Завершён'
    case 'cancelled':
      return 'Отменён'
    default:
      return s
  }
}
