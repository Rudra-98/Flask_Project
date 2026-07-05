from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.schemas.schemas import (
    DonorProfileCreateRequest, DonorProfileResponse, DonorDetailResponse, 
    DonorAvailabilityUpdate, DonorProfileUpdate, LoginRequest, TokenResponse
)
from app.services.donor_service import DonorService
from app.services.auth_service import AuthService
from app.models.models import Users

router = APIRouter(prefix="/api/donors", tags=["donors"])


@router.post("/{user_id}/profile", response_model=DonorProfileResponse)
def create_donor_profile(
    user_id: UUID,
    request: DonorProfileCreateRequest,
    db: Session = Depends(get_db)
):
    """Create donor profile for existing user"""
    try:
        donor = DonorService.create_donor_profile(
            db,
            user_id=user_id,
            blood_group=request.blood_group.value,
            latitude=request.latitude,
            longitude=request.longitude,
            city=request.city,
            state=request.state,
            date_of_birth=request.date_of_birth,
            gender=request.gender,
            emergency_contact_name=request.emergency_contact_name,
            emergency_contact_number=request.emergency_contact_number
        )
        
        if not donor:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Donor profile already exists or invalid user"
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error creating donor profile: {repr(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create donor profile: {str(e)}"
        )
    
    return {
        "user_id": donor.user_id,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "state": donor.state,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }


@router.get("/profile/{user_id}", response_model=DonorDetailResponse)
def get_donor_profile(user_id: UUID, db: Session = Depends(get_db)):
    """Get donor profile with user details"""
    donor_data = DonorService.get_donor_with_user(db, user_id)
    
    if not donor_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    return donor_data


@router.patch("/{user_id}/availability", response_model=DonorProfileResponse)
def update_donor_availability(
    user_id: UUID,
    request: DonorAvailabilityUpdate,
    db: Session = Depends(get_db)
):
    """Update donor availability"""
    donor = DonorService.update_availability(db, user_id, request.is_available)
    
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    return {
        "user_id": donor.user_id,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "state": donor.state,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }


@router.patch("/{user_id}/profile", response_model=DonorProfileResponse)
def update_donor_profile(
    user_id: UUID,
    request: DonorProfileUpdate,
    db: Session = Depends(get_db)
):
    """Update donor profile with additional information"""
    # Check if user exists first
    user = db.query(Users).filter(Users.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    try:
        donor = DonorService.update_profile(
            db,
            user_id,
            blood_group=request.blood_group,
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
                detail="Donor profile not found and could not be created. Please ensure blood group and location are provided."
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating donor profile for user {user_id}: {repr(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to update profile: {str(e)}"
        )
    
    return {
        "user_id": donor.user_id,
        "blood_group": donor.blood_group.value,
        "city": donor.city,
        "state": donor.state,
        "is_available": donor.is_available,
        "total_donations": donor.total_donations,
        "times_accepted": donor.times_accepted,
        "times_showed_up": donor.times_showed_up,
        "avg_response_time_minutes": donor.avg_response_time_minutes,
        "reliability_score": donor.reliability_score,
        "created_at": donor.created_at
    }
