from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from . import admin, models, schemas
from .database import Base, engine, get_db
from .seed import seed

Base.metadata.create_all(bind=engine)
seed()

app = FastAPI(title="Boutique Shop API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Раздаём загруженные через админку картинки по адресу /uploads/<filename>
app.mount("/uploads", StaticFiles(directory=str(admin.UPLOAD_DIR)), name="uploads")

# Подключаем админ-роутер
app.include_router(admin.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "boutique-shop-api"}


@app.get("/api/products", response_model=List[schemas.ProductOut])
def list_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    sort: Optional[str] = Query(None, description="price_asc | price_desc | new"),
    db: Session = Depends(get_db),
):
    q = db.query(models.Product)
    if category:
        q = q.filter(models.Product.category == category)
    if search:
        like = f"%{search}%"
        q = q.filter(models.Product.name.ilike(like))
    if sort == "price_asc":
        q = q.order_by(models.Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(models.Product.price.desc())
    else:
        q = q.order_by(models.Product.created_at.desc())
    return q.all()


@app.get("/api/categories", response_model=List[str])
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(models.Product.category).distinct().all()
    return [r[0] for r in rows]


@app.get("/api/products/{slug}", response_model=schemas.ProductOut)
def get_product(slug: str, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.post("/api/orders", response_model=schemas.OrderOut, status_code=201)
def create_order(payload: schemas.OrderCreate, db: Session = Depends(get_db)):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    order = models.Order(
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        customer_email=payload.customer_email,
        address=payload.address,
        comment=payload.comment,
        total=0,
    )
    db.add(order)
    db.flush()

    total = 0.0
    for item in payload.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.in_stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Недостаточно товара «{product.name}» на складе",
            )
        line_total = product.price * item.quantity
        total += line_total
        db.add(
            models.OrderItem(
                order_id=order.id,
                product_id=product.id,
                product_name=product.name,
                size=item.size,
                quantity=item.quantity,
                price=product.price,
            )
        )
        product.in_stock -= item.quantity

    order.total = total
    db.commit()
    db.refresh(order)
    return order


@app.get("/api/orders/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
