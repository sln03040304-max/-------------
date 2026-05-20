import { Fragment, useEffect, useState } from 'react'
import { adminApi } from '../../api.js'
import { formatPrice } from '../../utils/format.js'
import { humanStatus } from './AdminDashboardPage.jsx'

const STATUSES = ['new', 'paid', 'shipped', 'done', 'cancelled']

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState(null)

  const load = () => {
    setLoading(true)
    adminApi
      .listOrders(filter ? { status: filter } : {})
      .then(setOrders)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  const changeStatus = async (order, newStatus) => {
    try {
      const updated = await adminApi.updateOrderStatus(order.id, newStatus)
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)))
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Заказы</h1>
          <div className="admin-page__sub">{orders.length} заказов</div>
        </div>
      </header>

      <div className="admin-toolbar">
        <button
          type="button"
          className={`admin-tab${filter === '' ? ' admin-tab--active' : ''}`}
          onClick={() => setFilter('')}
        >
          Все
        </button>
        {STATUSES.map((s) => (
          <button
            type="button"
            key={s}
            className={`admin-tab${filter === s ? ' admin-tab--active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {humanStatus(s)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-loading">Загрузка...</div>
      ) : orders.length === 0 ? (
        <div className="admin-empty">Заказов нет</div>
      ) : (
        <div className="admin-card admin-card--flush">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}></th>
                <th>№</th>
                <th>Клиент</th>
                <th>Контакты</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr>
                    <td>
                      <button
                        type="button"
                        className="admin-toggle"
                        onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                      >
                        {expanded === o.id ? '−' : '+'}
                      </button>
                    </td>
                    <td>
                      <strong>#{o.id}</strong>
                    </td>
                    <td>
                      {o.customer_name}
                      <div className="admin-muted admin-muted--sm">{o.address}</div>
                    </td>
                    <td>
                      <div>{o.customer_phone}</div>
                      <div className="admin-muted admin-muted--sm">{o.customer_email}</div>
                    </td>
                    <td>{formatPrice(o.total)}</td>
                    <td>
                      <select
                        className={`admin-select admin-select--status admin-select--${o.status}`}
                        value={o.status}
                        onChange={(e) => changeStatus(o, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {humanStatus(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="admin-muted admin-muted--sm">
                      {new Date(o.created_at).toLocaleString('ru-RU')}
                    </td>
                  </tr>
                  {expanded === o.id && (
                    <tr className="admin-table__details-row">
                      <td colSpan={7}>
                        <div className="admin-details">
                          {o.comment && (
                            <div className="admin-details__block">
                              <div className="admin-details__label">Комментарий</div>
                              <div>{o.comment}</div>
                            </div>
                          )}
                          <div className="admin-details__block">
                            <div className="admin-details__label">Состав заказа</div>
                            <table className="admin-subtable">
                              <thead>
                                <tr>
                                  <th>Товар</th>
                                  <th>Размер</th>
                                  <th>Кол-во</th>
                                  <th>Цена</th>
                                  <th>Итого</th>
                                </tr>
                              </thead>
                              <tbody>
                                {o.items.map((it) => (
                                  <tr key={it.id}>
                                    <td>{it.product_name}</td>
                                    <td>{it.size}</td>
                                    <td>{it.quantity}</td>
                                    <td>{formatPrice(it.price)}</td>
                                    <td>{formatPrice(it.price * it.quantity)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
