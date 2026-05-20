from .database import SessionLocal
from .models import Product

PRODUCTS = [
    {
        "name": "Платье «Florence»",
        "slug": "dress-florence",
        "category": "Платья",
        "price": 12900,
        "old_price": 15900,
        "description": "Элегантное платье миди из плотного хлопка с поясом. Идеально для вечерних прогулок и свиданий.",
        "image": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=900",
        "sizes": "XS,S,M,L",
        "colors": "Бежевый,Чёрный",
        "in_stock": 12,
    },
    {
        "name": "Платье «Riviera»",
        "slug": "dress-riviera",
        "category": "Платья",
        "price": 9900,
        "description": "Лёгкое летнее платье из вискозы с тонкими бретелями. Приятное к телу и струящееся.",
        "image": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=900",
        "sizes": "S,M,L",
        "colors": "Молочный",
        "in_stock": 8,
    },
    {
        "name": "Костюм «Milano»",
        "slug": "suit-milano",
        "category": "Костюмы",
        "price": 18500,
        "description": "Костюм двойка: жакет оверсайз и брюки палаццо. Классика, которую хочется носить каждый день.",
        "image": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=900",
        "sizes": "XS,S,M,L",
        "colors": "Графит,Молоко",
        "in_stock": 6,
    },
    {
        "name": "Блуза «Paris»",
        "slug": "blouse-paris",
        "category": "Блузы",
        "price": 7400,
        "old_price": 8900,
        "description": "Шёлковая блуза свободного кроя с французскими манжетами. Подойдёт к брюкам и юбкам.",
        "image": "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=900",
        "sizes": "S,M,L",
        "colors": "Кремовый",
        "in_stock": 15,
    },
    {
        "name": "Юбка «Como»",
        "slug": "skirt-como",
        "category": "Юбки",
        "price": 6900,
        "description": "Юбка-миди с запахом, из плотной вискозы, мягко садится по фигуре.",
        "image": "https://images.unsplash.com/photo-1577900232427-18219b9166a0?w=900",
        "sizes": "XS,S,M,L",
        "colors": "Чёрный,Шоколад",
        "in_stock": 9,
    },
    {
        "name": "Брюки «Capri»",
        "slug": "pants-capri",
        "category": "Брюки",
        "price": 8900,
        "description": "Прямые брюки со стрелками, высокая посадка, длина 7/8.",
        "image": "https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=900",
        "sizes": "XS,S,M,L,XL",
        "colors": "Чёрный,Беж",
        "in_stock": 11,
    },
    {
        "name": "Свитер «Verona»",
        "slug": "sweater-verona",
        "category": "Трикотаж",
        "price": 9600,
        "description": "Объёмный свитер из смеси шерсти и кашемира, мягкий и тёплый.",
        "image": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900",
        "sizes": "S,M,L",
        "colors": "Молоко,Пудра",
        "in_stock": 7,
    },
    {
        "name": "Пальто «Bellagio»",
        "slug": "coat-bellagio",
        "category": "Верхняя одежда",
        "price": 28900,
        "old_price": 32900,
        "description": "Пальто прямого кроя из шерсти, длина миди, пояс в комплекте.",
        "image": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900",
        "sizes": "S,M,L",
        "colors": "Кэмел",
        "in_stock": 4,
    },
]


def seed():
    db = SessionLocal()
    try:
        if db.query(Product).count() > 0:
            return
        for p in PRODUCTS:
            db.add(Product(**p))
        db.commit()
    finally:
        db.close()
