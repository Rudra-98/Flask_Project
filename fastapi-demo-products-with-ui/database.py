from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


db_url = "postgresql://neondb_owner:npg_f1o9nSHmzxXW@ep-floral-cell-aysiyer8-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

engine = create_engine(db_url)

session = sessionmaker(bind=engine)




