from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime

from app.core.database import get_db
from app.services.request_service import DonorResponseService, RecipientRequestService
from app.services.donor_service import DonorService
from app.utils.notifications import notification_service

router = APIRouter(prefix="/api/donors", tags=["donor-responses"])


@router.post("/{donor_user_id}/accept/{request_id}")
def accept_request(donor_user_id: UUID, request_id: UUID, db: Session = Depends(get_db)):
    """Donor accepts a blood request"""
    donor = DonorService.get_donor_profile(db, donor_user_id)
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    response = DonorResponseService.donor_accept(db, request_id, donor_user_id)
    if not response:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to accept request"
        )
    
    return {
        "status": "success",
        "message": "Request accepted successfully",
        "response_id": response.id
    }


@router.post("/{donor_user_id}/decline/{request_id}")
def decline_request(donor_user_id: UUID, request_id: UUID, db: Session = Depends(get_db)):
    """Donor declines a blood request"""
    donor = DonorService.get_donor_profile(db, donor_user_id)
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    response = DonorResponseService.donor_decline(db, request_id, donor_user_id)
    if not response:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to decline request"
        )
    
    return {
        "status": "success",
        "message": "Request declined successfully",
        "response_id": response.id
    }
