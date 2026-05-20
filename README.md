# ATELIER — MVP онлайн-бутика одежды

MVP интернет-магазина женской одежды в духе [dinakovaleva.shop](https://dinakovaleva.shop/) и [malinabonita.com](https://malinabonita.com/).

**Стек:**
- **Frontend:** React 18 + Vite + React Router
- **Backend:** Python 3.10+ / FastAPI + SQLAlchemy + SQLite
- Корзина в `localStorage`, минималистичный boutique-дизайн (Cormorant Garamond + Inter)

## Возможности

- Главная с hero-баннером (анимированный «лава-ламп» градиент) и подборкой новинок
- Каталог с категориями, поиском, сортировкой; пилюли-фильтры с переливающимся пастельным градиентом
- Страница товара с выбором размера
- Корзина с изменением количества
- Оформление заказа с валидацией
- Сохранение заказа в БД, страница подтверждения
- Seed-данные (8 товаров) при первом запуске
- **Админ-панель** на `/admin`: дашборд, CRUD товаров, управление категориями и заказами, загрузка картинок

## Структура

```
.
├── backend/           # FastAPI + SQLite
│   ├── app/
│   │   ├── main.py       # API endpoints
│   │   ├── models.py     # SQLAlchemy модели
│   │   ├── schemas.py    # Pydantic схемы
│   │   ├── database.py   # подключение
│   │   └── seed.py       # начальные товары
│   └── requirements.txt
└── frontend/          # React + Vite
    ├── src/
    │   ├── pages/        # Home, Catalog, Product, Cart, Checkout…
    │   ├── components/   # Header, Footer, ProductCard
    │   ├── context/      # CartContext
    │   ├── api.js        # клиент API
    │   └── styles.css
    ├── vite.config.js    # proxy /api → localhost:8000
    └── package.json
```

## Как запустить локально

Нужно **два терминала**: один для бэка, второй для фронта.

### 1. Backend (Python / FastAPI)

Требуется Python 3.10+.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- БД `shop.db` и товары создаются автоматически при первом запуске.

### 2. Frontend (React / Vite)

Требуется Node.js 18+.

В новом терминале:

```bash
cd frontend
npm install
npm run dev
```

Откройте http://localhost:5173

Vite проксирует все запросы `/api/*` на `http://localhost:8000`, так что CORS-проблем быть не должно.

## Основные эндпоинты API

### Публичные

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/products` | Список товаров. Параметры: `category`, `search`, `sort` (`new`/`price_asc`/`price_desc`) |
| GET | `/api/products/{slug}` | Карточка товара |
| GET | `/api/categories` | Список категорий |
| POST | `/api/orders` | Создать заказ |
| GET | `/api/orders/{id}` | Получить заказ |

### Админ-панель (требуют `Authorization: Bearer <token>`)

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/admin/login` | Логин по `{login, password}`, возвращает `{token}` |
| POST | `/api/admin/logout` | Выйти |
| GET | `/api/admin/me` | Текущий админ |
| GET | `/api/admin/stats` | Статистика для дашборда |
| GET | `/api/admin/products` | Список товаров (поиск/фильтр) |
| POST | `/api/admin/products` | Создать товар |
| GET/PUT/PATCH/DELETE | `/api/admin/products/{id}` | Получить / обновить / удалить |
| POST | `/api/admin/products/{id}/duplicate` | Дублировать |
| POST | `/api/admin/upload` | Загрузить картинку (multipart `file`), возвращает `{url}` |
| GET | `/api/admin/categories` | Категории со счётчиком товаров |
| PUT | `/api/admin/categories/rename` | Переименовать категорию |
| GET | `/api/admin/orders` | Заказы (фильтр по `status`) |
| PATCH | `/api/admin/orders/{id}/status` | Изменить статус заказа |

Пример создания заказа:

```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Анна Иванова",
    "customer_phone": "+7 999 123-45-67",
    "customer_email": "anna@example.com",
    "address": "Москва, ул. Тверская, 1",
    "items": [{"product_id": 1, "size": "M", "quantity": 1}]
  }'
```

## Админ-панель

Откройте: **http://localhost:5173/admin**

**По умолчанию:** `admin` / `admin123`

Чтобы поменять — задайте переменные окружения перед запуском бэкенда:

```bash
export ADMIN_LOGIN=myadmin
export ADMIN_PASSWORD=supersecret
uvicorn app.main:app --reload --port 8000
```

### Что умеет

- **Дашборд** — кол-во товаров, заказов, выручка, остатки на складе
- **Товары** — поиск, сортировка, фильтр по категории, создание / редактирование / удаление / дублирование
- **Форма товара** — все поля + живое превью карточки + загрузка картинок (drag-and-drop ready, до 10 MB) или ввод URL
- **Категории** — список с количеством товаров, переименование (массово обновляет товары)
- **Заказы** — список с фильтром по статусу, разворачивающиеся детали с составом заказа, смена статуса прямо из списка

Изображения, загруженные через админку, сохраняются в [`backend/uploads/`](backend/) и раздаются по адресу `/uploads/<filename>`.

## Что можно расширить

- Полноценный JWT и хеширование паролей (сейчас простой статичный логин)
- Несколько админов, роли (manager / admin)
- Несколько фото у товара
- Интеграция с платёжной системой (ЮKassa, Stripe)
- Интеграция доставки (СДЭК, Почта России)
- Отправка email-уведомлений
- Отзывы и избранное

## Сброс данных

Удалите файл [`backend/shop.db`](backend/shop.db) — при следующем запуске товары засеются заново.
