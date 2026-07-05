"""
Authentication endpoints for login and registration
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.schemas import LoginRequest, TokenResponse, UserRegisterRequest
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(request: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Generic user registration - creates user in Users table
    User is not yet assigned as donor or recipient at this stage
    
    Args:
        request: UserRegisterRequest with name, email, password
        db: Database session
        
    Returns:
        TokenResponse with access_token, user_id, token_type
    """
    try:
        user = AuthService.register_user(db, request.name, request.email,request.phone, request.password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )
        
        # Generate token for newly registered user
        access_token = AuthService.create_access_token(str(user.id))
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user_id=str(user.id),
            user={
                "id": str(user.id),
                "name": user.name,
                "email": user.email,
                "phone": user.phone
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        print("REGISTRATION ERROR:", repr(e))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration failed. Please try again."
        )


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Generic login with email and password
    User can be either donor or recipient - role is determined by their actions
    
    Args:
        request: LoginRequest with email and password
        db: Database session
        
    Returns:
        TokenResponse with access_token, user_id, token_type
    """
    try:
        result = AuthService.login_user(db, request.email, request.password)
        return TokenResponse(
            access_token=result['access_token'],
            token_type=result['token_type'],
            user_id=result['user_id'],
            user=result.get('user')
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"LOGIN ERROR: {repr(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
