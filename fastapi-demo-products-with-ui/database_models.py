from sqlalchemy import Column , Integer , String , Text , BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.orm import declarative_base

from sqlalchemy.orm import sessionmaker
Base = declarative_base()


class Product(Base):
    __tablename__ = 'product'
    id = Column(Integer, primary_key=True,index = True)
    name = Column(String)
    description = Column(String)
    price = Column(Integer)
    quantity = Column(Integer)


