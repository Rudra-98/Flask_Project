from sqlalchemy.orm import Session
from sqlalchemy import func
from geoalchemy2.functions import ST_DWithin, ST_Distance
from uuid import UUID
from typing import List, Optional
from datetime import datetime

from app.models.models import (
    Donor, Recipient, Request, DonorResponse, Users,
    BloodGroupEnum, UrgencyEnum, RequestStatusEnum, DonorResponseStatusEnum
)
from app.schemas.schemas import DonorForMatching
from app.utils.blood_compatibility import get_compatible_blood_groups
from app.utils.security import hash_password, verify_password


class DonorService:
    @staticmethod
    def register_donor(
        db: Session,
        name: str,
        email: str,
        phone: str,
        blood_group: str,
        latitude: float,
        longitude: float,
        city: str,
        password: str
    ) -> Optional[Donor]:
        """
        Register a new donor
        1. Create user in Users table
        2. Create donor record linked to user
        """
        from app.services.auth_service import AuthService
        
        # Check if donor already exists
        existing = db.query(Donor).filter(Donor.phone == phone).first()
        if existing:
            return None
        
        # Create user in Users table first
        user = AuthService.register_user(db, name, email, phone, password)
        if not user:
            # User already exists with this email or phone
            return None
        
        # Create point geometry
        location_point = func.ST_GeomFromText(f'POINT({longitude} {latitude})', 4326)
        
        donor = Donor(
            user_id=user.id,
            name=name,
            phone=phone,
            blood_group=BloodGroupEnum[blood_group.replace("+", "_PLUS").replace("-", "_MINUS")],
            location=location_point,
            city=city,
            password_hash=hash_password(password),
            is_available=True
        )
        db.add(donor)
        db.commit()
        db.refresh(donor)
        return donor

    @staticmethod
    def get_donor_profile(db: Session, donor_id: UUID) -> Optional[Donor]:
        """Get donor profile"""
        return db.query(Donor).filter(Donor.id == donor_id).first()

    @staticmethod
    def update_availability(db: Session, donor_id: UUID, is_available: bool) -> Optional[Donor]:
        """Update donor availability"""
        donor = db.query(Donor).filter(Donor.id == donor_id).first()
        if donor:
            donor.is_available = is_available
            db.commit()
            db.refresh(donor)
        return donor

    @staticmethod
    def update_profile(
        db: Session,
        donor_id: UUID,
        date_of_birth: Optional[str] = None,
        gender: Optional[str] = None,
        city: Optional[str] = None,
        state: Optional[str] = None,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
        emergency_contact_name: Optional[str] = None,
        emergency_contact_number: Optional[str] = None,
        available_to_donate: Optional[bool] = None
    ) -> Optional[Donor]:
        """Update donor profile with additional information"""
        donor = db.query(Donor).filter(Donor.id == donor_id).first()
        if not donor:
            return None
        
        if date_of_birth:
            donor.date_of_birth = date_of_birth
        if gender:
            donor.gender = gender
        if city:
            donor.city = city
        if state:
            donor.state = state
        if latitude is not None and longitude is not None:
            from sqlalchemy import func
            location_point = func.ST_GeomFromText(f'POINT({longitude} {latitude})', 4326)
            donor.location = location_point
        if emergency_contact_name:
            donor.emergency_contact_name = emergency_contact_name
        if emergency_contact_number:
            donor.emergency_contact_number = emergency_contact_number
        if available_to_donate is not None:
            donor.available_to_donate = available_to_donate
        
        db.commit()
        db.refresh(donor)
        return donor

    @staticmethod
    def authenticate_donor(db: Session, phone: str, password: str) -> Optional[Donor]:
        """Authenticate donor with phone and password"""
        donor = db.query(Donor).filter(Donor.phone == phone).first()
        if donor and verify_password(password, donor.password_hash):
            return donor
        return None

    @staticmethod
    def update_donor_stats(
        db: Session,
        donor_id: UUID,
        response_time_minutes: Optional[float] = None,
        showed_up: bool = False
    ) -> None:
        """Update donor statistics after donation"""
        donor = db.query(Donor).filter(Donor.id == donor_id).first()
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
            db.commit()
