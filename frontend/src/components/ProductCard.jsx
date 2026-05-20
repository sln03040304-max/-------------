import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/format.js'

export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.slug}`} className="card">
      <div className="card__image">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.old_price && <span className="card__badge">Sale</span>}
      </div>
      <div className="card__body">
        <div className="card__category">{product.category}</div>
        <div className="card__name">{product.name}</div>
        <div className="card__price">
          <span>{formatPrice(product.price)}</span>
          {product.old_price && (
            <span className="card__price-old">{formatPrice(product.old_price)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
