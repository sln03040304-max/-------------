import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="section container">
      <h1>404</h1>
      <p className="muted">Страница не найдена</p>
      <Link to="/" className="btn btn--primary">На главную</Link>
    </section>
  )
}
