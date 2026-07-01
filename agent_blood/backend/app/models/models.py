from sqlalchemy import Column, String, DateTime, Boolean, Integer, Float, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from geoalchemy2 import Geometry
from datetime import datetime
import uuid
import enum

from app.core.database import Base


class BloodGroupEnum(str, enum.Enum):
    O_MINUS = "O-"
    O_PLUS = "O+"
    A_MINUS = "A-"
    A_PLUS = "A+"
    B_MINUS = "B-"
    B_PLUS = "B+"
    AB_MINUS = "AB-"
    AB_PLUS = "AB+"


class UrgencyEnum(str, enum.Enum):
    CRITICAL = "critical"
    URGENT = "urgent"
    PLANNED = "planned"


class RequestStatusEnum(str, enum.Enum):
    PENDING = "pending"
    DONOR_NOTIFIED = "donor_notified"
    DONOR_CONFIRMED = "donor_confirmed"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"


class DonorResponseStatusEnum(str, enum.Enum):
    NOTIFIED = "notified"
    ACCEPTED = "accepted"
    DECLINED = "declined"
    NO_RESPONSE = "no_response"


class Donor(Base):
    __tablename__ = "donors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(15), unique=True, nullable=False)
    blood_group = Column(SQLEnum(BloodGroupEnum), nullable=False)
    location = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=True)
    date_of_birth = Column(String(10), nullable=True)  # Format: YYYY-MM-DD
    gender = Column(String(20), nullable=True)  # male, female, other
    emergency_contact_name = Column(String(100), nullable=True)
    emergency_contact_number = Column(String(15), nullable=True)
    available_to_donate = Column(Boolean, default=True)
    is_available = Column(Boolean, default=True)
    last_donated = Column(DateTime, nullable=True)
    total_donations = Column(Integer, default=0)
    times_accepted = Column(Integer, default=0)
    times_showed_up = Column(Integer, default=0)
    avg_response_time_minutes = Column(Float, default=0.0)
    reliability_score = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Password for auth (in production use proper hashing)
    password_hash = Column(String(255), nullable=False)


class Recipient(Base):
    __tablename__ = "recipients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    phone = Column(String(15), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    location = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    blood_group_needed = Column(SQLEnum(BloodGroupEnum), nullable=False)
    urgency = Column(SQLEnum(UrgencyEnum), default=UrgencyEnum.URGENT)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Request(Base):
    __tablename__ = "requests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    recipient_id = Column(UUID(as_uuid=True), ForeignKey('recipients.id'), nullable=False)
    blood_group_needed = Column(SQLEnum(BloodGroupEnum), nullable=False)
    location = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    urgency = Column(SQLEnum(UrgencyEnum), nullable=False)
    status = Column(SQLEnum(RequestStatusEnum), default=RequestStatusEnum.PENDING)
    selected_donor_id = Column(UUID(as_uuid=True), ForeignKey('donors.id'), nullable=True)
    radius_km = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.utcnow)
    fulfilled_at = Column(DateTime, nullable=True)


class DonorResponse(Base):
    __tablename__ = "donor_responses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id = Column(UUID(as_uuid=True), ForeignKey('requests.id'), nullable=False)
    donor_id = Column(UUID(as_uuid=True), ForeignKey('donors.id'), nullable=False)
    status = Column(SQLEnum(DonorResponseStatusEnum), nullable=False)
    notified_at = Column(DateTime, default=datetime.utcnow)
    responded_at = Column(DateTime, nullable=True)




class Users(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    phone = Column(String(15), nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
