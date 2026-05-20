"""Админ-роутер: аутентификация, CRUD товаров, загрузка картинок, заказы."""
from __future__ import annotations

import os
import re
import secrets
import uuid
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Request,
    UploadFile,
    status,
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas
from .database import get_db

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

ADMIN_LOGIN = os.environ.get("ADMIN_LOGIN", "admin")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")

# Папка для загруженных изображений товаров
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Активные токены (живут в памяти процесса). Для прод-проекта стоит заменить на JWT.
_ACTIVE_TOKENS: set[str] = set()

router = APIRouter(prefix="/api/admin", tags=["admin"])
bearer_scheme = HTTPBearer(auto_error=False)


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------


class LoginPayload(BaseModel):
    login: str
    password: str


class LoginResponse(BaseModel):
    token: str


def require_admin(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> str:
    if not creds or creds.scheme.lower() != "bearer" or creds.credentials not in _ACTIVE_TOKENS:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Не авторизовано",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return creds.credentials


@router.post("/login", response_model=LoginResponse)
def admin_login(payload: LoginPayload):
    # secrets.compare_digest защищает от тайминг-атак при сравнении строк
    login_ok = secrets.compare_digest(payload.login, ADMIN_LOGIN)
    pwd_ok = secrets.compare_digest(payload.password, ADMIN_PASSWORD)
    if not (login_ok and pwd_ok):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    token = uuid.uuid4().hex
    _ACTIVE_TOKENS.add(token)
    return LoginResponse(token=token)


@router.post("/logout")
def admin_logout(token: str = Depends(require_admin)):
    _ACTIVE_TOKENS.discard(token)
    return {"ok": True}


@router.get("/me")
def admin_me(_: str = Depends(require_admin)):
    return {"login": ADMIN_LOGIN}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


_TRANSLIT = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo",
    "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "h", "ц": "c", "ч": "ch", "ш": "sh", "щ": "sch", "ъ": "",
    "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya",
}


def slugify(value: str) -> str:
    value = (value or "").strip().lower()
    out = []
    for ch in value:
        if ch in _TRANSLIT:
            out.append(_TRANSLIT[ch])
        elif ch.isalnum() or ch in "-_":
            out.append(ch)
        else:
            out.append("-")
    slug = "".join(out)
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug or f"product-{uuid.uuid4().hex[:8]}"


def ensure_unique_slug(db: Session, base_slug: str, exclude_id: Optional[int] = None) -> str:
    slug = base_slug
    i = 2
    while True:
        q = db.query(models.Product).filter(models.Product.slug == slug)
        if exclude_id is not None:
            q = q.filter(models.Product.id != exclude_id)
        if not q.first():
            return slug
        slug = f"{base_slug}-{i}"
        i += 1


# ---------------------------------------------------------------------------
# Schemas (admin)
# ---------------------------------------------------------------------------


class ProductCreatePayload(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    slug: Optional[str] = None
    category: str = Field(min_length=1, max_length=100)
    price: float = Field(ge=0)
    old_price: Optional[float] = Field(default=None, ge=0)
    description: str = ""
    image: str = ""
    sizes: str = "XS,S,M,L"
    colors: str = ""
    in_stock: int = Field(default=10, ge=0)


class ProductUpdatePayload(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    slug: Optional[str] = None
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    price: Optional[float] = Field(default=None, ge=0)
    old_price: Optional[float] = Field(default=None, ge=0)
    description: Optional[str] = None
    image: Optional[str] = None
    sizes: Optional[str] = None
    colors: Optional[str] = None
    in_stock: Optional[int] = Field(default=None, ge=0)


class CategoryRenamePayload(BaseModel):
    old: str
    new: str = Field(min_length=1, max_length=100)


class OrderStatusPayload(BaseModel):
    status: str = Field(min_length=1, max_length=50)


class StatsResponse(BaseModel):
    products_count: int
    orders_count: int
    revenue: float
    low_stock: int
    categories: int


# ---------------------------------------------------------------------------
# Stats
# ---------------------------------------------------------------------------


@router.get("/stats", response_model=StatsResponse)
def stats(_: str = Depends(require_admin), db: Session = Depends(get_db)):
    products_count = db.query(func.count(models.Product.id)).scalar() or 0
    orders_count = db.query(func.count(models.Order.id)).scalar() or 0
    revenue = db.query(func.coalesce(func.sum(models.Order.total), 0)).scalar() or 0
    low_stock = (
        db.query(func.count(models.Product.id))
        .filter(models.Product.in_stock <= 3)
        .scalar()
        or 0
    )
    categories = (
        db.query(func.count(func.distinct(models.Product.category))).scalar() or 0
    )
    return StatsResponse(
        products_count=int(products_count),
        orders_count=int(orders_count),
        revenue=float(revenue),
        low_stock=int(low_stock),
        categories=int(categories),
    )


# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------


@router.get("/products", response_model=List[schemas.ProductOut])
def admin_list_products(
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
    search: Optional[str] = None,
    category: Optional[str] = None,
):
    q = db.query(models.Product)
    if category:
        q = q.filter(models.Product.category == category)
    if search:
        like = f"%{search}%"
        q = q.filter(models.Product.name.ilike(like))
    return q.order_by(models.Product.created_at.desc()).all()


@router.post(
    "/products", response_model=schemas.ProductOut, status_code=status.HTTP_201_CREATED
)
def admin_create_product(
    payload: ProductCreatePayload,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    base_slug = slugify(payload.slug or payload.name)
    slug = ensure_unique_slug(db, base_slug)
    product = models.Product(
        name=payload.name.strip(),
        slug=slug,
        category=payload.category.strip(),
        price=payload.price,
        old_price=payload.old_price,
        description=payload.description or "",
        image=payload.image or "",
        sizes=payload.sizes or "",
        colors=payload.colors or "",
        in_stock=payload.in_stock,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.get("/products/{product_id}", response_model=schemas.ProductOut)
def admin_get_product(
    product_id: int,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Товар не найден")
    return p


@router.put("/products/{product_id}", response_model=schemas.ProductOut)
@router.patch("/products/{product_id}", response_model=schemas.ProductOut)
def admin_update_product(
    product_id: int,
    payload: ProductUpdatePayload,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Товар не найден")

    data = payload.model_dump(exclude_unset=True)

    # Если задан новый slug — нормализуем и гарантируем уникальность
    if "slug" in data and data["slug"]:
        base = slugify(data["slug"])
        data["slug"] = ensure_unique_slug(db, base, exclude_id=p.id)
    elif "name" in data and not p.slug:
        # На всякий случай: если у товара нет slug
        data["slug"] = ensure_unique_slug(db, slugify(data["name"]), exclude_id=p.id)

    for k, v in data.items():
        setattr(p, k, v)

    db.commit()
    db.refresh(p)
    return p


@router.post("/products/{product_id}/duplicate", response_model=schemas.ProductOut)
def admin_duplicate_product(
    product_id: int,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    src = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not src:
        raise HTTPException(status_code=404, detail="Товар не найден")
    new_name = f"{src.name} (копия)"
    new_slug = ensure_unique_slug(db, slugify(new_name))
    copy = models.Product(
        name=new_name,
        slug=new_slug,
        category=src.category,
        price=src.price,
        old_price=src.old_price,
        description=src.description,
        image=src.image,
        sizes=src.sizes,
        colors=src.colors,
        in_stock=src.in_stock,
    )
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return copy


@router.delete("/products/{product_id}", status_code=204)
def admin_delete_product(
    product_id: int,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Товар не найден")
    db.delete(p)
    db.commit()
    return None


# ---------------------------------------------------------------------------
# Image upload
# ---------------------------------------------------------------------------


ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"}


@router.post("/upload")
async def admin_upload_image(
    request: Request,
    file: UploadFile = File(...),
    _: str = Depends(require_admin),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Недопустимый формат файла. Разрешены: {', '.join(sorted(ALLOWED_IMAGE_EXTS))}",
        )

    safe_name = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / safe_name

    # Стримим в файл по чанкам (без загрузки всего в память)
    size = 0
    max_bytes = 10 * 1024 * 1024  # 10 MB
    with dest.open("wb") as out:
        while True:
            chunk = await file.read(1024 * 1024)
            if not chunk:
                break
            size += len(chunk)
            if size > max_bytes:
                out.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(status_code=400, detail="Файл слишком большой (макс. 10 MB)")
            out.write(chunk)

    public_url = f"/uploads/{safe_name}"
    return {"url": public_url, "size": size, "name": safe_name}


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------


class CategoryStat(BaseModel):
    name: str
    count: int


@router.get("/categories", response_model=List[CategoryStat])
def admin_categories(
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(models.Product.category, func.count(models.Product.id))
        .group_by(models.Product.category)
        .order_by(models.Product.category.asc())
        .all()
    )
    return [CategoryStat(name=r[0], count=int(r[1])) for r in rows]


@router.put("/categories/rename")
def admin_rename_category(
    payload: CategoryRenamePayload,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    new_name = payload.new.strip()
    if not new_name:
        raise HTTPException(status_code=400, detail="Название не может быть пустым")
    affected = (
        db.query(models.Product)
        .filter(models.Product.category == payload.old)
        .update({models.Product.category: new_name}, synchronize_session=False)
    )
    db.commit()
    return {"renamed": affected}


# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------


@router.get("/orders", response_model=List[schemas.OrderOut])
def admin_list_orders(
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
    status_filter: Optional[str] = Query(None, alias="status"),
):
    q = db.query(models.Order)
    if status_filter:
        q = q.filter(models.Order.status == status_filter)
    return q.order_by(models.Order.created_at.desc()).all()


@router.patch("/orders/{order_id}/status", response_model=schemas.OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusPayload,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    order.status = payload.status.strip()
    db.commit()
    db.refresh(order)
    return order
