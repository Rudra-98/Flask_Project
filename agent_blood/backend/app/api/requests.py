from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.schemas.schemas import (
    RequestCreateRequest, RequestStatusResponse, CompatibleDonorsResponse,
    DonorForMatching, RequestWithDonorsResponse
)
from app.services.request_service import RecipientRequestService, DonorResponseService
from app.services.matching_service import MatchingService
from app.services.donor_service import DonorService
from app.utils.notifications import notification_service

router = APIRouter(prefix="/api/requests", tags=["requests"])


@router.post("/{recipient_user_id}/create", response_model=RequestWithDonorsResponse)
def create_blood_request(
    recipient_user_id: UUID,
    request: RequestCreateRequest,
    db: Session = Depends(get_db)
):
    """Create a new blood request and immediately return matched donors"""
    blood_request = RecipientRequestService.save_new_request(
        db,
        recipient_user_id=recipient_user_id,
        blood_group_needed=request.blood_group_needed.value,
        latitude=request.latitude,
        longitude=request.longitude,
        hospital_name=request.hospital_name,
        urgency=request.urgency.value,
        radius_km=request.radius_km
    )

    if not blood_request:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create request"
        )

    # Automatically find compatible donors after creating the request
    donors_with_distance = MatchingService.find_compatible_donors(
        db,
        blood_request.id,
        blood_request.blood_group_needed.value,
        request.latitude,
        request.longitude,
        blood_request.radius_km,
        limit=15
    )

    donors_list = []
    for donor_profile, distance_km in donors_with_distance:
        donor_with_user = DonorService.get_donor_with_user(db, donor_profile.user_id)
        if donor_with_user:
            donors_list.append(DonorForMatching(
                user_id=donor_profile.user_id,
                name=donor_with_user["name"],
                phone=donor_with_user["phone"],
                blood_group=donor_with_user["blood_group"],
                distance_km=distance_km,
                reliability_score=donor_with_user["reliability_score"],
                times_accepted=donor_with_user["times_accepted"],
                times_showed_up=donor_with_user["times_showed_up"]
            ))

    return {
        "id": blood_request.id,
        "recipient_user_id": blood_request.recipient_user_id,
        "blood_group_needed": blood_request.blood_group_needed.value,
        "hospital_name": blood_request.hospital_name,
        "urgency": blood_request.urgency.value,
        "status": blood_request.status.value,
        "selected_donor_user_id": blood_request.selected_donor_user_id,
        "radius_km": blood_request.radius_km,
        "created_at": blood_request.created_at,
        "fulfilled_at": blood_request.fulfilled_at,
        "donors": donors_list,
        "donor_count": len(donors_list),
    }


@router.get("/{request_id}/donors", response_model=CompatibleDonorsResponse)
def get_compatible_donors(request_id: UUID, db: Session = Depends(get_db)):
    """Get top 15 nearby compatible donors for a request"""
    blood_request = RecipientRequestService.get_request(db, request_id)
    
    if not blood_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Get request location (need to extract coordinates)
    from geoalchemy2.functions import ST_X, ST_Y
    from sqlalchemy import func
    
    coords = db.query(
        func.ST_X(blood_request.location).label('lon'),
        func.ST_Y(blood_request.location).label('lat')
    ).first()
    
    if not coords:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request location"
        )
    
    # Find compatible donors within radius
    donors_with_distance = MatchingService.find_compatible_donors(
        db,
        request_id,
        blood_request.blood_group_needed.value,
        coords.lat,
        coords.lon,
        blood_request.radius_km,
        limit=15
    )

    # Build donor list with user details
    donors_list = []
    for donor_profile, distance_km in donors_with_distance:
        donor_with_user = DonorService.get_donor_with_user(db, donor_profile.user_id)
        if donor_with_user:
            donors_list.append(DonorForMatching(
                user_id=donor_profile.user_id,
                name=donor_with_user["name"],
                phone=donor_with_user["phone"],
                blood_group=donor_with_user["blood_group"],
                distance_km=distance_km,
                reliability_score=donor_with_user["reliability_score"],
                times_accepted=donor_with_user["times_accepted"],
                times_showed_up=donor_with_user["times_showed_up"]
            ))

    return {
        "donors": donors_list,
        "total": len(donors_list)
    }


@router.post("/{request_id}/notify")
def notify_donor(request_id: UUID, donor_user_id: UUID, db: Session = Depends(get_db)):
    """Notify a specific donor about blood request"""
    blood_request = RecipientRequestService.get_request(db, request_id)
    if not blood_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    donor = DonorService.get_donor_profile(db, donor_user_id)
    if not donor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor not found"
        )
    
    # Create donor response record
    response = DonorResponseService.notify_donor(db, request_id, donor_user_id)
    
    # Send WhatsApp notification
    if notification_service:
        from app.models.models import Users
        user = db.query(Users).filter(Users.id == donor_user_id).first()
        if user:
            notification_service.send_donor_notification(
                user.phone,
                blood_request.hospital_name,
                blood_request.blood_group_needed.value,
                blood_request.urgency.value,
                0.0,  # Will be calculated on frontend
                str(request_id)
            )
    
    # Update request status
    RecipientRequestService.update_request_status(db, request_id, "donor_notified")
    
    return {
        "status": "success",
        "message": "Donor notified successfully",
        "response_id": response.id
    }


@router.post("/{request_id}/confirm")
def confirm_donor(request_id: UUID, donor_user_id: UUID, db: Session = Depends(get_db)):
    """Recipient confirms a donor"""
    blood_request = RecipientRequestService.confirm_donor(db, request_id, donor_user_id)
    
    if not blood_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    donor = DonorService.get_donor_profile(db, donor_user_id)
    if donor and notification_service:
        from app.models.models import Users
        user = db.query(Users).filter(Users.id == donor_user_id).first()
        if user:
            notification_service.send_confirmation_notification(
                user.phone,
                blood_request.hospital_name,
                "Hospital address will be sent separately"
            )
    
    return {
        "status": "success",
        "message": "Donor confirmed successfully"
    }


@router.post("/{request_id}/cancel")
def cancel_request(request_id: UUID, db: Session = Depends(get_db)):
    """Cancel a blood request"""
    blood_request = RecipientRequestService.cancel_request(db, request_id)
    
    if not blood_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    return {
        "status": "success",
        "message": "Request cancelled successfully"
    }
