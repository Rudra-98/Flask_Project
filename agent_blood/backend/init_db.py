"""
Database initialization script
Run this after PostgreSQL is set up
"""

from app.core.database import Base, engine
from app.models.models import Donor, Recipient, Request, DonorResponse


def init_db():
    """Initialize database tables"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


if __name__ == "__main__":
    init_db()
