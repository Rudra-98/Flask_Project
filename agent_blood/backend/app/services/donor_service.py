from sqlalchemy.orm import Session
from sqlalchemy import func
from geoalchemy2 import Geometry
from geoalchemy2.functions import ST_DWithin, ST_Distance
from geoalchemy2.elements import WKTElement
from uuid import UUID
from typing import List, Optional
from datetime import datetime

from app.models.models import (
    DonorProfile, Request, DonorResponse, Users,
    BloodGroupEnum, UrgencyEnum, RequestStatusEnum, DonorResponseStatusEnum
)
from app.schemas.schemas import DonorForMatching
from app.utils.blood_compatibility import get_compatible_blood_groups


class DonorService:
    @staticmethod
    def create_donor_profile(
        db: Session,
        user_id: UUID,
        blood_group: str,
        latitude: float,
        longitude: float,
        city: str,
        state: Optional[str] = None,
        date_of_birth: Optional[str] = None,
        gender: Optional[str] = None,
        emergency_contact_name: Optional[str] = None,
        emergency_contact_number: Optional[str] = None
    ) -> Optional[DonorProfile]:
        """
        Create donor profile for existing user
        """
        # Check if profile already exists
        existing = db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()
        if existing:
            return None
        
        # Parse blood group safely
        try:
            bg_key = blood_group.replace("+", "_PLUS").replace("-", "_MINUS")
            blood_group_enum = BloodGroupEnum[bg_key]
        except (KeyError, AttributeError) as e:
            raise ValueError(f"Invalid blood group: {blood_group}. Valid groups are: O+, O-, A+, A-, B+, B-, AB+, AB-")
        
        # Create point geometry using WKTElement
        location_point = WKTElement(f'POINT({longitude} {latitude})', srid=4326)
        
        donor_profile = DonorProfile(
            user_id=user_id,
            blood_group=blood_group_enum,
            location=location_point,
            city=city,
            state=state,
            date_of_birth=date_of_birth,
            gender=gender,
            emergency_contact_name=emergency_contact_name,
            emergency_contact_number=emergency_contact_number,
            is_available=True
        )
        db.add(donor_profile)
        db.commit()
        db.refresh(donor_profile)
        return donor_profile

    @staticmethod
    def get_donor_profile(db: Session, user_id: UUID) -> Optional[DonorProfile]:
        """Get donor profile by user_id"""
        return db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()

    @staticmethod
    def get_donor_with_user(db: Session, user_id: UUID) -> Optional[dict]:
        """Get donor profile with user information"""
        user = db.query(Users).filter(Users.id == user_id).first()
        if not user:
            return None

        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()
        if not donor:
            return {
                "user_id": user_id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "blood_group": None,
                "city": None,
                "state": None,
                "date_of_birth": None,
                "gender": None,
                "emergency_contact_name": None,
                "emergency_contact_number": None,
                "is_available": False,
                "available_to_donate": None,
                "last_donated": None,
                "total_donations": 0,
                "times_accepted": 0,
                "times_showed_up": 0,
                "reliability_score": 0.0,
                "created_at": user.created_at
            }
        
        return {
            "user_id": user_id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "blood_group": donor.blood_group.value,
            "city": donor.city,
            "state": donor.state,
            "date_of_birth": donor.date_of_birth,
            "gender": donor.gender,
            "emergency_contact_name": donor.emergency_contact_name,
            "emergency_contact_number": donor.emergency_contact_number,
            "is_available": donor.is_available,
            "available_to_donate": donor.available_to_donate,
            "last_donated": donor.last_donated,
            "total_donations": donor.total_donations,
            "times_accepted": donor.times_accepted,
            "times_showed_up": donor.times_showed_up,
            "reliability_score": donor.reliability_score,
            "created_at": donor.created_at
        }


    @staticmethod
    def update_availability(db: Session, user_id: UUID, is_available: bool) -> Optional[DonorProfile]:
        """Update donor availability"""
        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()
        if donor:
            donor.is_available = is_available
            donor.updated_at = datetime.utcnow()
            db.commit()
            db.refresh(donor)
        return donor

    @staticmethod
    def update_profile(
        db: Session,
        user_id: UUID,
        blood_group: Optional[str] = None,
        date_of_birth: Optional[str] = None,
        gender: Optional[str] = None,
        city: Optional[str] = None,
        state: Optional[str] = None,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
        emergency_contact_name: Optional[str] = None,
        emergency_contact_number: Optional[str] = None,
        available_to_donate: Optional[bool] = None
    ) -> Optional[DonorProfile]:
        """Update donor profile with additional information. Creates profile if it doesn't exist."""
        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()
        
        # Fallback: Create profile if it doesn't exist (e.g., if registration profile creation failed)
        if not donor:
            if not blood_group or not latitude or not longitude:
                return None
            try:
                donor = DonorService.create_donor_profile(
                    db,
                    user_id=user_id,
                    blood_group=blood_group,
                    latitude=latitude,
                    longitude=longitude,
                    city=city or 'To be updated',
                    state=state
                )
                if not donor:
                    return None
            except Exception as e:
                raise ValueError(f"Failed to create donor profile: {str(e)}")
        
        if blood_group:
            try:
                bg_key = blood_group.replace("+", "_PLUS").replace("-", "_MINUS")
                blood_group_enum = BloodGroupEnum[bg_key]
                donor.blood_group = blood_group_enum
            except (KeyError, AttributeError) as e:
                raise ValueError(f"Invalid blood group: {blood_group}. Valid groups are: O+, O-, A+, A-, B+, B-, AB+, AB-")
        if date_of_birth:
            donor.date_of_birth = date_of_birth
        if gender:
            donor.gender = gender
        if city:
            donor.city = city
        if state:
            donor.state = state
        if latitude is not None and longitude is not None:
            location_point = WKTElement(f'POINT({longitude} {latitude})', srid=4326)
            donor.location = location_point
        if emergency_contact_name:
            donor.emergency_contact_name = emergency_contact_name
        if emergency_contact_number:
            donor.emergency_contact_number = emergency_contact_number
        if available_to_donate is not None:
            donor.available_to_donate = available_to_donate
        
        donor.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(donor)
        return donor

    @staticmethod
    def update_donor_stats(
        db: Session,
        user_id: UUID,
        response_time_minutes: Optional[float] = None,
        showed_up: bool = False
    ) -> None:
        """Update donor statistics after donation"""
        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user_id).first()
        if donor:
            if response_time_minutes is not None:
                # Update average response time
                if donor.avg_response_time_minutes == 0:
                    donor.avg_response_time_minutes = response_time_minutes
                else:
                    total_responses = donor.times_accepted + 1
                    donor.avg_response_time_minutes = (
                        (donor.avg_response_time_minutes * donor.times_accepted + response_time_minutes) 
                        / total_responses
                    )
            
            if showed_up:
                donor.times_showed_up += 1
                # Update reliability score (showed_up / accepted)
                if donor.times_accepted > 0:
                    donor.reliability_score = donor.times_showed_up / donor.times_accepted
            
            donor.total_donations += 1
            donor.last_donated = datetime.utcnow()
            donor.updated_at = datetime.utcnow()
            db.commit()
