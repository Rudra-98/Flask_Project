import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.dialects.postgresql import insert

import database_models
from database import engine,session
from models import Product


from sqlalchemy.orm import Session



app = FastAPI()


app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

database_models.Base.metadata.create_all(engine)

products = [
    Product(id=1, name="Wireless Mouse", description="Ergonomic wireless mouse with USB receiver", price=799.00, quantity=150),
    Product(id=2, name="Mechanical Keyboard", description="RGB backlit mechanical keyboard with blue switches", price=2499.00, quantity=75),
    Product(id=3, name="USB-C Hub", description="7-in-1 USB-C hub with HDMI, SD card reader, and USB 3.0 ports", price=1299.50, quantity=200),
    Product(id=4, name="Laptop Stand", description="Adjustable aluminum laptop stand for desks", price=999.99, quantity=90),
    Product(id=5, name="Webcam 1080p", description="Full HD webcam with built-in microphone", price=1599.00, quantity=60),
]


def init_db():
   db = session(bind=engine)
   for product in products:
       stmt = insert(database_models.Product).values(**product.model_dump()).on_conflict_do_nothing(index_elements=["id"])
       db.execute(stmt)
   db.commit()

init_db()


def get_db():
    db = session(bind=engine)
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def login():
    return "Hello Chandu"


@app.post("/products")
def add_product(product: Product, db: Session = Depends(get_db)):
    if product.id in [id for (id,) in db.query(database_models.Product.id).all()]:
        return {"message": "Product with this ID already exists"}
    stmt = insert(database_models.Product).values(**product.model_dump()).on_conflict_do_nothing(index_elements=["id"])
    db.execute(stmt)
    db.commit()
    return {"message": "Product added successfully"}



@app.get("/products/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db)):
    existing_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if not existing_product:
        return {"message": "Product not found"}
    else:
        return existing_product



@app.put("/products/{product_id}")
def update_product(product_id: int, updated_product: Product, db: Session = Depends(get_db)):
    existing_product = db.query(database_models.Product).filter(database_models.Product.id == updated_product.id).first()
    if not existing_product:
        return {"message": "Product not found"}
    else:
        existing_product.price = updated_product.price
        existing_product.quantity = updated_product.quantity
        db.commit()
        return {"message": "Product updated successfully"}

@app.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    existing_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if not existing_product:
        return {"message": "Product not found"}
    else:
        db.delete(existing_product)
        db.commit()
        return {"message": "Product deleted successfully"}




    




@app.get("/products")
def get_all_products(db: Session = Depends(get_db)):
    return db.query(database_models.Product).all()


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8004)