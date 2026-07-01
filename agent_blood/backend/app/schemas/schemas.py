from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum


class BloodGroupEnum(str, Enum):
    O_MINUS = "O-"
    O_PLUS = "O+"
    A_MINUS = "A-"
    A_PLUS = "A+"
    B_MINUS = "B-"
    B_PLUS = "B+"
    AB_MINUS = "AB-"
    AB_PLUS = "AB+"


class UrgencyEnum(str, Enum):
    CRITICAL = "critical"
    URGENT = "urgent"
    PLANNED = "planned"


class LocationBase(BaseModel):
    latitude: float
    longitude: float


# Donor Schemas
class DonorRegisterRequest(BaseModel):
    name: str
    email: str
    phone: str
    blood_group: BloodGroupEnum
    latitude: float
    longitude: float
    city: str
    password: str

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str) -> str:
        """Validate phone number has at least 10 digits"""
        if not v or not v.strip():
            raise ValueError('Phone number is required')
        digits_only = ''.join(c for c in v if c.isdigit())
        if len(digits_only) < 10:
            raise ValueError('Phone number must contain at least 10 digits')
        return v


class DonorProfileResponse(BaseModel):
    id: UUID
    name: str
    phone: str
    blood_group: str
    city: str
    is_available: bool
    total_donations: int
    times_accepted: int
    times_showed_up: int
    avg_response_time_minutes: float
    reliability_score: float
    created_at: datetime

    class Config:
        from_attributes = True


class DonorAvailabilityUpdate(BaseModel):
    is_available: bool


class DonorProfileUpdate(BaseModel):
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_number: Optional[str] = None
    available_to_donate: Optional[bool] = None


# Recipient Schemas
class RecipientCreateRequest(BaseModel):
    name: str
    phone: str
    hospital_name: str
    latitude: float
    longitude: float
    blood_group_needed: BloodGroupEnum
    urgency: UrgencyEnum

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str) -> str:
        """Validate phone number has at least 10 digits"""
        if not v or not v.strip():
            raise ValueError('Phone number is required')
        digits_only = ''.join(c for c in v if c.isdigit())
        if len(digits_only) < 10:
            raise ValueError('Phone number must contain at least 10 digits')
        return v


class RecipientResponse(BaseModel):
    id: UUID
    name: str
    phone: str
    hospital_name: str
    blood_group_needed: str
    urgency: str
    created_at: datetime

    class Config:
        from_attributes = True


# Request Schemas
class RequestCreateRequest(BaseModel):
    recipient_id: UUID
    blood_group_needed: BloodGroupEnum
    latitude: float
    longitude: float
    hospital_name: str
    urgency: UrgencyEnum
    radius_km: int = 5


class RequestStatusResponse(BaseModel):
    id: UUID
    recipient_id: UUID
    blood_group_needed: str
    hospital_name: str
    urgency: str
    status: str
    selected_donor_id: Optional[UUID]
    radius_km: int
    created_at: datetime
    fulfilled_at: Optional[datetime]

    class Config:
        from_attributes = True


class DonorForMatching(BaseModel):
    id: UUID
    name: str
    phone: str
    blood_group: str
    distance_km: float
    reliability_score: float
    times_accepted: int
    times_showed_up: int

    class Config:
        from_attributes = True


class CompatibleDonorsResponse(BaseModel):
    donors: List[DonorForMatching]
    total: int


# Donor Response Schemas
class DonorAcceptRequest(BaseModel):
    pass


class DonorDeclineRequest(BaseModel):
    reason: Optional[str] = None


class DonorResponseStatus(BaseModel):
    id: UUID
    request_id: UUID
    donor_id: UUID
    status: str
    notified_at: datetime
    responded_at: Optional[datetime]

    class Config:
        from_attributes = True


# Auth Schemas
class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: str


class LoginRequest(BaseModel):
    email: str
    password: str


class UserRegisterRequest(BaseModel):
    name: str
    email: str
    phone: str
    password: str

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str) -> str:
        """Validate phone number has at least 10 digits"""
        if not v or not v.strip():
            raise ValueError('Phone number is required')
        digits_only = ''.join(c for c in v if c.isdigit())
        if len(digits_only) < 10:
            raise ValueError('Phone number must contain at least 10 digits')
        return v
