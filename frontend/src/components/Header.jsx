import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

export default function Header() {
  const { totals } = useCart()

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo">
          ATELIER
          <span className="logo__sub">boutique</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end>Главная</NavLink>
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/catalog/Платья">Платья</NavLink>
          <NavLink to="/catalog/Верхняя одежда">Верхняя одежда</NavLink>
        </nav>

        <Link to="/cart" className="cart-btn" aria-label="Корзина">
          <span>Корзина</span>
          <span className="cart-btn__count">{totals.count}</span>
        </Link>
      </div>
    </header>
  )
}
