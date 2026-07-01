import jwt
from datetime import datetime, timedelta
from app.core.config import settings
from typing import Optional
from uuid import UUID


def create_access_token(donor_id: UUID, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT token for donor"""
    if expires_delta is None:
        expires_delta = timedelta(hours=settings.JWT_EXPIRATION_HOURS)
    
    expire = datetime.utcnow() + expires_delta
    to_encode = {
        "sub": str(donor_id),
        "exp": expire,
        "iat": datetime.utcnow()
    }
    
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )
    return encoded_jwt


def verify_token(token: str) -> Optional[UUID]:
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM]
        )
        donor_id: str = payload.get("sub")
        if donor_id is None:
            return None
        return UUID(donor_id)
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
