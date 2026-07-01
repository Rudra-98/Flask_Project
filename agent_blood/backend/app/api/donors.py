from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.schemas.schemas import (
    DonorRegisterRequest, DonorProfileResponse, DonorAvailabilityUpdate,
    DonorProfileUpdate, LoginRequest, TokenResponse
)
from app.services.donor_service import DonorService
from app.services.auth_service import AuthService
from app.utils.jwt_utils import create_access_token

router = APIRouter(prefix="/api/donors", tags=["donors"])



@router.post("/login", response_model=TokenResponse)
def login_donor(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Login donor with email and password
    Authenticates against the Users table and returns JWT token
    """
    try:
        # Authenticate user through the Users table
        result = AuthService.login_user(db, request.email, request.password)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )


@router.get("/profile/{donor_id}", response_model=DonorProfileResponse)
def get_donor_profile(donor_id: UUID, db: Session = Depends(get_db)):
    """Get donor profile"""
    donor = DonorService.get_donor_profile(db, donor_id)
    
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    return {
        "id": donor.id,
        "name": donor.name,
        "phone": donor.phone,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }


@router.patch("/{donor_id}/availability", response_model=DonorProfileResponse)
def update_donor_availability(
    donor_id: UUID,
    request: DonorAvailabilityUpdate,
    db: Session = Depends(get_db)
):
    """Update donor availability"""
    donor = DonorService.update_availability(db, donor_id, request.is_available)
    
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    return {
        "id": donor.id,
        "name": donor.name,
        "phone": donor.phone,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }


@router.patch("/{donor_id}/profile", response_model=DonorProfileResponse)
def update_donor_profile(
    donor_id: UUID,
    request: DonorProfileUpdate,
    db: Session = Depends(get_db)
):
    """Update donor profile with additional information"""
    donor = DonorService.update_profile(
        db,
        donor_id,
        date_of_birth=request.date_of_birth,
        gender=request.gender,
        city=request.city,
        state=request.state,
        latitude=request.latitude,
        longitude=request.longitude,
        emergency_contact_name=request.emergency_contact_name,
        emergency_contact_number=request.emergency_contact_number,
        available_to_donate=request.available_to_donate
    )
    
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    return {
        "id": donor.id,
        "name": donor.name,
        "phone": donor.phone,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }
