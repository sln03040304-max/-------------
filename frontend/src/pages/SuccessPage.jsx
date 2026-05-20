import { Link, useParams } from 'react-router-dom'

export default function SuccessPage() {
  const { orderId } = useParams()
  return (
    <section className="section container success">
      <div className="success__icon">✓</div>
      <h1>Спасибо за заказ!</h1>
      <p>Ваш заказ №{orderId} принят. Мы свяжемся с вами в ближайшее время для подтверждения.</p>
      <Link to="/catalog" className="btn btn--primary">Продолжить покупки</Link>
    </section>
  )
}
