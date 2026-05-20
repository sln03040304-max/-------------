import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminApi } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

const EMPTY = {
  name: '',
  slug: '',
  category: '',
  price: '',
  old_price: '',
  description: '',
  image: '',
  sizes: 'XS,S,M,L',
  colors: '',
  in_stock: 10,
}

export default function AdminProductFormPage() {
  const { id } = useParams()
  const isNew = id === 'new' || !id
  const navigate = useNavigate()

  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [categoriesHint, setCategoriesHint] = useState([])
  const fileRef = useRef(null)

  useEffect(() => {
    adminApi.listCategoryStats().then((rows) => setCategoriesHint(rows.map((r) => r.name)))
  }, [])

  useEffect(() => {
    if (isNew) return
    setLoading(true)
    adminApi
      .getProduct(id)
      .then((p) =>
        setData({
          ...p,
          old_price: p.old_price ?? '',
        }),
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  const set = (key) => (e) => {
    const v = e && e.target ? e.target.value : e
    setData((prev) => ({ ...prev, [key]: v }))
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const res = await adminApi.uploadImage(file)
      setData((prev) => ({ ...prev, image: res.url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        ...data,
        price: Number(data.price) || 0,
        old_price: data.old_price === '' || data.old_price == null ? null : Number(data.old_price),
        in_stock: Number(data.in_stock) || 0,
      }
      // Не отправляем серверные поля
      delete payload.id
      delete payload.created_at

      if (isNew) {
        const created = await adminApi.createProduct(payload)
        navigate(`/admin/products/${created.id}`, { replace: true })
      } else {
        const updated = await adminApi.updateProduct(id, payload)
        setData({ ...updated, old_price: updated.old_price ?? '' })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Удалить товар «${data.name}»?`)) return
    try {
      await adminApi.deleteProduct(id)
      navigate('/admin/products', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <div className="admin-loading">Загрузка...</div>

  const sizesList = (data.sizes || '').split(',').map((s) => s.trim()).filter(Boolean)
  const colorsList = (data.colors || '').split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <form onSubmit={handleSubmit}>
      <header className="admin-page__header">
        <div>
          <Link to="/admin/products" className="admin-back">
            ← Все товары
          </Link>
          <h1 className="admin-page__title">{isNew ? 'Новый товар' : data.name || 'Товар'}</h1>
          {!isNew && (
            <a
              className="admin-muted admin-muted--sm"
              href={`/product/${data.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              Открыть на сайте → /product/{data.slug}
            </a>
          )}
        </div>
        <div className="admin-row-actions">
          {!isNew && (
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--danger"
              onClick={handleDelete}
            >
              Удалить
            </button>
          )}
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? 'Сохранение...' : isNew ? 'Создать товар' : 'Сохранить'}
          </button>
        </div>
      </header>

      {error && <div className="admin-alert">{error}</div>}

      <div className="admin-form-grid">
        {/* ---------- Левая колонка: поля ---------- */}
        <div className="admin-card">
          <h3 className="admin-card__title">Основное</h3>
          <Field label="Название" required>
            <input
              className="admin-field__input"
              value={data.name}
              onChange={set('name')}
              required
            />
          </Field>
          <Field
            label="Slug (URL)"
            hint="Если оставить пустым — сгенерируется из названия"
          >
            <input
              className="admin-field__input"
              value={data.slug || ''}
              onChange={set('slug')}
              placeholder={isNew ? 'будет сгенерирован' : ''}
            />
          </Field>
          <Field label="Категория" required>
            <input
              className="admin-field__input"
              list="categories-list"
              value={data.category}
              onChange={set('category')}
              required
            />
            <datalist id="categories-list">
              {categoriesHint.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Описание">
            <textarea
              className="admin-field__input admin-field__textarea"
              value={data.description}
              onChange={set('description')}
              rows={5}
            />
          </Field>
        </div>

        <div className="admin-card">
          <h3 className="admin-card__title">Цена и склад</h3>
          <div className="admin-grid-2">
            <Field label="Цена, ₽" required>
              <input
                className="admin-field__input"
                type="number"
                min="0"
                step="1"
                value={data.price}
                onChange={set('price')}
                required
              />
            </Field>
            <Field label="Старая цена, ₽" hint="для лейбла Sale">
              <input
                className="admin-field__input"
                type="number"
                min="0"
                step="1"
                value={data.old_price}
                onChange={set('old_price')}
              />
            </Field>
          </div>
          <Field label="Остаток на складе">
            <input
              className="admin-field__input"
              type="number"
              min="0"
              step="1"
              value={data.in_stock}
              onChange={set('in_stock')}
            />
          </Field>
        </div>

        <div className="admin-card">
          <h3 className="admin-card__title">Варианты</h3>
          <Field label="Размеры" hint="через запятую: XS,S,M,L">
            <input
              className="admin-field__input"
              value={data.sizes}
              onChange={set('sizes')}
            />
            {sizesList.length > 0 && (
              <div className="admin-chips-preview">
                {sizesList.map((s) => (
                  <span key={s} className="admin-chip-pv">{s}</span>
                ))}
              </div>
            )}
          </Field>
          <Field label="Цвета" hint="через запятую: Бежевый,Чёрный">
            <input
              className="admin-field__input"
              value={data.colors}
              onChange={set('colors')}
            />
            {colorsList.length > 0 && (
              <div className="admin-chips-preview">
                {colorsList.map((s) => (
                  <span key={s} className="admin-chip-pv">{s}</span>
                ))}
              </div>
            )}
          </Field>
        </div>

        <div className="admin-card">
          <h3 className="admin-card__title">Изображение</h3>
          <Field label="URL картинки">
            <input
              className="admin-field__input"
              value={data.image}
              onChange={set('image')}
              placeholder="https://... или /uploads/..."
            />
          </Field>
          <div className="admin-upload">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="admin-upload__input"
              id="upload-image"
            />
            <label htmlFor="upload-image" className="admin-btn admin-btn--ghost">
              {uploading ? 'Загрузка...' : '📤 Загрузить файл'}
            </label>
            <span className="admin-muted admin-muted--sm">
              JPG, PNG, WEBP до 10 MB
            </span>
          </div>
        </div>

        {/* ---------- Правая колонка: превью ---------- */}
        <div className="admin-form-preview">
          <h3 className="admin-card__title">Превью карточки</h3>
          <div className="admin-preview-card">
            <div className="admin-preview-card__img">
              {data.image ? (
                <img src={data.image} alt="" />
              ) : (
                <div className="admin-preview-card__placeholder">нет картинки</div>
              )}
              {data.old_price && Number(data.old_price) > Number(data.price) && (
                <span className="admin-preview-card__sale">Sale</span>
              )}
            </div>
            <div className="admin-preview-card__body">
              <div className="admin-preview-card__cat">{data.category || 'Категория'}</div>
              <div className="admin-preview-card__name">{data.name || 'Название товара'}</div>
              <div className="admin-preview-card__price">
                {formatPrice(Number(data.price) || 0)}
                {data.old_price ? (
                  <span className="admin-preview-card__old">
                    {formatPrice(Number(data.old_price))}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

function Field({ label, hint, required, children }) {
  return (
    <label className="admin-field">
      <span className="admin-field__label">
        {label} {required && <span className="admin-field__req">*</span>}
      </span>
      {children}
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  )
}
