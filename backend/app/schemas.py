from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


class ProductBase(BaseModel):
    name: str
    slug: str
    category: str
    price: float
    old_price: Optional[float] = None
    description: str = ""
    image: str
    sizes: str = "XS,S,M,L"
    colors: str = ""
    in_stock: int = 10


class ProductOut(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class OrderItemIn(BaseModel):
    product_id: int
    size: str
    quantity: int = Field(ge=1, le=99)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=200)
    customer_phone: str = Field(min_length=5, max_length=50)
    customer_email: EmailStr
    address: str = Field(min_length=3, max_length=500)
    comment: Optional[str] = None
    items: List[OrderItemIn]


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_name: str
    size: str
    quantity: int
    price: float

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    customer_name: str
    customer_phone: str
    customer_email: str
    address: str
    comment: Optional[str]
    total: float
    status: str
    created_at: datetime
    items: List[OrderItemOut]

    class Config:
        from_attributes = True
