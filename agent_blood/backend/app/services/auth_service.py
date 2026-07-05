"""
Authentication service for email/password login
"""
import jwt
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import or_
from uuid import UUID
from typing import Optional

from app.core.config import settings
from app.models.models import Users, DonorProfile
import bcrypt
import logging

logger = logging.getLogger(__name__)


class AuthService:
    """Authentication service with password hashing and JWT token generation"""

    @staticmethod
    def hash_password(password: str) -> str:
        """Hash password using bcrypt"""
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify plain password against hashed password"""
        try:
            return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
        except Exception as e:
            logger.error(f"Error verifying password: {e}")
            return False

    @staticmethod
    def create_access_token(user_id: str, expires_hours: int = None) -> str:
        """Create JWT access token"""
        if expires_hours is None:
            expires_hours = settings.JWT_EXPIRATION_HOURS
            
        expire = datetime.utcnow() + timedelta(hours=expires_hours)
        
        payload = {
            "sub": user_id,
            "exp": expire,
            "iat": datetime.utcnow()
        }
        
        token = jwt.encode(
            payload,
            settings.JWT_SECRET,
            algorithm=settings.JWT_ALGORITHM
        )
        
        return token

    # ==================== Users Table Methods ====================

    @staticmethod
    def register_user(
        db: Session,
        name: str,
        email: str,
        phone: str,
        password: str
    ) -> Optional[Users]:
        """
        Register a new user in the Users table
        
        Args:
            db: Database session
            name: User's full name
            email: User's email (must be unique)
            phone: User's phone number
            password: Plain text password
            
        Returns:
            Users object if successful, None if user already exists
        """
        # Check if user already exists by email or phone
        existing_user = db.query(Users).filter(
            or_(Users.email == email, Users.phone == phone)
        ).first()
        
        if existing_user:
            return None
        
        # Create new user with hashed password
        user = Users(
            name=name,
            email=email,
            phone=phone,
            password_hash=AuthService.hash_password(password)
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def authenticate_user_by_email(
        db: Session,
        email: str,
        password: str
    ) -> Optional[Users]:
        """
        Authenticate user by email and password
        
        Args:
            db: Database session
            email: User's email
            password: Plain text password
            
        Returns:
            Users object if authentication successful, None otherwise
        """
        try:
            user = db.query(Users).filter(Users.email == email).first()
            if user and AuthService.verify_password(password, user.password_hash):
                return user
            return None
        except Exception as e:
            logger.error(f"Error authenticating user by email {email}: {repr(e)}")
            return None

    @staticmethod
    def authenticate_user_by_phone(
        db: Session,
        phone: str,
        password: str
    ) -> Optional[Users]:
        """
        Authenticate user by phone and password
        
        Args:
            db: Database session
            phone: User's phone number
            password: Plain text password
            
        Returns:
            Users object if authentication successful, None otherwise
        """
        try:
            user = db.query(Users).filter(Users.phone == phone).first()
            if user and AuthService.verify_password(password, user.password_hash):
                return user
            return None
        except Exception as e:
            logger.error(f"Error authenticating user by phone {phone}: {repr(e)}")
            return None

    @staticmethod
    def get_user_by_id(db: Session, user_id: UUID) -> Optional[Users]:
        """
        Get user by ID
        
        Args:
            db: Database session
            user_id: User's UUID
            
        Returns:
            Users object if found, None otherwise
        """
        return db.query(Users).filter(Users.id == user_id).first()

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[Users]:
        """
        Get user by email
        
        Args:
            db: Database session
            email: User's email
            
        Returns:
            Users object if found, None otherwise
        """
        return db.query(Users).filter(Users.email == email).first()

    @staticmethod
    def get_user_by_phone(db: Session, phone: str) -> Optional[Users]:
        """
        Get user by phone
        
        Args:
            db: Database session
            phone: User's phone number
            
        Returns:
            Users object if found, None otherwise
        """
        return db.query(Users).filter(Users.phone == phone).first()

    @staticmethod
    def login_user(db: Session, email: str, password: str) -> dict:
        """
        Login user by email and password, returns JWT token
        
        Args:
            db: Database session
            email: User's email
            password: Plain text password
            
        Returns:
            {access_token, user_id, token_type, user_data}
            
        Raises:
            Exception: If user not found or password invalid
        """
        try:
            user = AuthService.authenticate_user_by_email(db, email, password)
            
            if not user:
                logger.warning(f"Login failed for email: {email}")
                raise Exception("Invalid email or password")
            
            access_token = AuthService.create_access_token(str(user.id))
            logger.info(f"Successful login for user: {email}")
            
            return {
                "access_token": access_token,
                "user_id": str(user.id),
                "token_type": "bearer",
                "user": {
                    "id": str(user.id),
                    "name": user.name,
                    "email": user.email,
                    "phone": user.phone
                }
            }
        except Exception as e:
            logger.error(f"Login error for {email}: {repr(e)}")
            raise

