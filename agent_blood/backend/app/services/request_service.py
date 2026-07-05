from sqlalchemy.orm import Session
from sqlalchemy import func
from geoalchemy2.elements import WKTElement
from uuid import UUID
from typing import Optional, List
from datetime import datetime

from app.models.models import (
    Request, DonorProfile, DonorResponse,
    UrgencyEnum, RequestStatusEnum, DonorResponseStatusEnum
)


class RecipientRequestService:
    @staticmethod
    def create_blood_request(
        db: Session,
        recipient_user_id: UUID,
        blood_group_needed: str,
        latitude: float,
        longitude: float,
        hospital_name: str,
        urgency: str,
        radius_km: int = 5
    ) -> Optional[Request]:
        """Create a new blood request from recipient"""
        location_point = WKTElement(f'POINT({longitude} {latitude})', srid=4326)
        
        request = Request(
            recipient_user_id=recipient_user_id,
            blood_group_needed=blood_group_needed,
            location=location_point,
            hospital_name=hospital_name,
            urgency=urgency,
            radius_km=radius_km,
            status=RequestStatusEnum.PENDING
        )
        db.add(request)
        db.commit()
        db.refresh(request)
        return request

    @staticmethod
    def get_request(db: Session, request_id: UUID) -> Optional[Request]:
        """Get request details"""
        return db.query(Request).filter(Request.id == request_id).first()

    @staticmethod
    def update_request_status(
        db: Session,
        request_id: UUID,
        status: str
    ) -> Optional[Request]:
        """Update request status"""
        request = db.query(Request).filter(Request.id == request_id).first()
        if request:
            request.status = status
            if status == RequestStatusEnum.FULFILLED:
                request.fulfilled_at = datetime.utcnow()
            db.commit()
            db.refresh(request)
        return request

    @staticmethod
    def confirm_donor(
        db: Session,
        request_id: UUID,
        donor_user_id: UUID
    ) -> Optional[Request]:
        """Confirm a donor for the request"""
        request = db.query(Request).filter(Request.id == request_id).first()
        if request:
            request.selected_donor_user_id = donor_user_id
            request.status = RequestStatusEnum.DONOR_CONFIRMED
            db.commit()
            db.refresh(request)
        return request

    @staticmethod
    def mark_fulfilled(db: Session, request_id: UUID) -> Optional[Request]:
        """Mark request as fulfilled"""
        request = db.query(Request).filter(Request.id == request_id).first()
        if request:
            request.status = RequestStatusEnum.FULFILLED
            request.fulfilled_at = datetime.utcnow()
            db.commit()
            db.refresh(request)
        return request

    @staticmethod
    def cancel_request(db: Session, request_id: UUID) -> Optional[Request]:
        """Cancel a request"""
        request = db.query(Request).filter(Request.id == request_id).first()
        if request:
            request.status = RequestStatusEnum.CANCELLED
            db.commit()
            db.refresh(request)
        return request


class DonorResponseService:
    @staticmethod
    def notify_donor(
        db: Session,
        request_id: UUID,
        donor_user_id: UUID
    ) -> Optional[DonorResponse]:
        """Create a notification record for donor"""
        response = DonorResponse(
            request_id=request_id,
            donor_user_id=donor_user_id,
            status=DonorResponseStatusEnum.NOTIFIED
        )
        db.add(response)
        db.commit()
        db.refresh(response)
        return response

    @staticmethod
    def donor_accept(
        db: Session,
        request_id: UUID,
        donor_user_id: UUID
    ) -> Optional[DonorResponse]:
        """Record donor acceptance"""
        response = db.query(DonorResponse).filter(
            DonorResponse.request_id == request_id,
            DonorResponse.donor_user_id == donor_user_id
        ).first()
        
        if response:
            response.status = DonorResponseStatusEnum.ACCEPTED
            response.responded_at = datetime.utcnow()
            
            # Update donor stats
            donor = db.query(DonorProfile).filter(DonorProfile.user_id == donor_user_id).first()
            if donor:
                donor.times_accepted += 1
                donor.updated_at = datetime.utcnow()
            
            # Update request status
            request = db.query(Request).filter(Request.id == request_id).first()
            if request:
                request.status = RequestStatusEnum.DONOR_CONFIRMED
                request.selected_donor_user_id = donor_user_id
            
            db.commit()
            db.refresh(response)
        
        return response

    @staticmethod
    def donor_decline(
        db: Session,
        request_id: UUID,
        donor_user_id: UUID
    ) -> Optional[DonorResponse]:
        """Record donor decline"""
        response = db.query(DonorResponse).filter(
            DonorResponse.request_id == request_id,
            DonorResponse.donor_user_id == donor_user_id
        ).first()
        
        if response:
            response.status = DonorResponseStatusEnum.DECLINED
            response.responded_at = datetime.utcnow()
            db.commit()
            db.refresh(response)
        
        return response

    @staticmethod
    def get_donor_responses(
        db: Session,
        request_id: UUID
    ) -> List[DonorResponse]:
        """Get all responses for a request"""
        return db.query(DonorResponse).filter(
            DonorResponse.request_id == request_id
        ).all()

    @staticmethod
    def get_donor_response(
        db: Session,
        request_id: UUID,
        donor_id: UUID
    ) -> Optional[DonorResponse]:
        """Get specific donor response"""
        return db.query(DonorResponse).filter(
            DonorResponse.request_id == request_id,
            DonorResponse.donor_id == donor_id
        ).first()
