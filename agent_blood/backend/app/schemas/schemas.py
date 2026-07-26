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


# ============= USER SCHEMAS =============
class UserRegisterRequest(BaseModel):
    """Registration schema - create user account"""
    name: str
    email: str
    phone: str
    password: str

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError('Phone number is required')
        digits_only = ''.join(c for c in v if c.isdigit())
        if len(digits_only) < 10:
            raise ValueError('Phone number must contain at least 10 digits')
        return v


class TokenResponse(BaseModel):
    """JWT token response"""
    access_token: str
    token_type: str
    user_id: str
    user: Optional[dict] = None


class LoginRequest(BaseModel):
    """Login schema"""
    email: str
    password: str


# ============= DONOR PROFILE SCHEMAS =============
class DonorProfileCreateRequest(BaseModel):
    """Create donor profile (after user registration)"""
    blood_group: BloodGroupEnum
    latitude: float
    longitude: float
    city: str
    state: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_number: Optional[str] = None


class DonorProfileResponse(BaseModel):
    """Donor profile response"""
    user_id: UUID
    blood_group: str
    city: str
    state: Optional[str]
    is_available: bool
    total_donations: int
    times_accepted: int
    times_showed_up: int
    avg_response_time_minutes: float
    reliability_score: float
    created_at: datetime

    class Config:
        from_attributes = True


class DonorDetailResponse(BaseModel):
    """Detailed donor info including user data"""
    user_id: UUID
    name: str
    email: str
    phone: str
    blood_group: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_number: Optional[str] = None
    is_available: bool = False
    available_to_donate: Optional[bool]
    last_donated: Optional[datetime]
    total_donations: int = 0
    times_accepted: int = 0
    times_showed_up: int = 0
    reliability_score: float = 0.0
    created_at: datetime

    class Config:
        from_attributes = True


class DonorAvailabilityUpdate(BaseModel):
    is_available: bool


class DonorProfileUpdate(BaseModel):
    blood_group: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_number: Optional[str] = None
    available_to_donate: Optional[bool] = None


# ============= REQUEST SCHEMAS =============
class RequestCreateRequest(BaseModel):
    """Create blood request"""
    blood_group_needed: BloodGroupEnum
    latitude: float
    longitude: float
    hospital_name: str
    urgency: UrgencyEnum
    radius_km: int = 5


class RequestStatusResponse(BaseModel):
    """Blood request response"""
    id: UUID
    recipient_user_id: UUID
    blood_group_needed: str
    hospital_name: str
    urgency: str
    status: str
    selected_donor_user_id: Optional[UUID]
    radius_km: int
    created_at: datetime
    fulfilled_at: Optional[datetime]

    class Config:
        from_attributes = True


class DonorForMatching(BaseModel):
    """Donor for matching in search results"""
    user_id: UUID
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
    """Compatible donors response"""
    donors: List[DonorForMatching]
    total: int


class RequestWithDonorsResponse(BaseModel):
    """Combined response: created request + matched donors"""
    id: UUID
    recipient_user_id: UUID
    blood_group_needed: str
    hospital_name: str
    urgency: str
    status: str
    selected_donor_user_id: Optional[UUID]
    radius_km: int
    created_at: datetime
    fulfilled_at: Optional[datetime]
    donors: List[DonorForMatching]
    donor_count: int

    class Config:
        from_attributes = True



# ============= DONOR RESPONSE SCHEMAS =============
class DonorAcceptRequest(BaseModel):
    pass


class DonorDeclineRequest(BaseModel):
    reason: Optional[str] = None


class DonorResponseStatus(BaseModel):
    """Donor response to blood request"""
    id: UUID
    request_id: UUID
    donor_user_id: UUID
    status: str
    notified_at: datetime
    responded_at: Optional[datetime]

    class Config:
        from_attributes = True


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
