# Blood Donation System - Data Model

## Database Schema Diagram

```mermaid
graph TD
    Users["👤 Users<br/>━━━━━━━━━━━━━<br/>• id: UUID PK<br/>• name: String<br/>• email: String UNIQUE<br/>• phone: String<br/>• password_hash: String<br/>• created_at: DateTime"]
    
    DonorProfile["🩸 DonorProfile<br/>━━━━━━━━━━━━━━━━<br/>• user_id: UUID PK, FK<br/>• blood_group: Enum<br/>• location: Point<br/>• city: String<br/>• state: String<br/>• date_of_birth: String<br/>• gender: String<br/>• emergency_contact_name<br/>• emergency_contact_number<br/>• available_to_donate: Bool<br/>• is_available: Bool<br/>• last_donated: DateTime<br/>• total_donations: Int<br/>• times_accepted: Int<br/>• times_showed_up: Int<br/>• avg_response_time_minutes<br/>• reliability_score<br/>• created_at, updated_at"]
    
    RecipientProfile["🏥 RecipientProfile<br/>━━━━━━━━━━━━━━━━<br/>• user_id: UUID PK, FK<br/>• hospital_name: String<br/>• location: Point<br/>• blood_group_needed: Enum<br/>• urgency: Enum<br/>• created_at, updated_at"]
    
    Request["📋 Request<br/>━━━━━━━━━━━<br/>• id: UUID PK<br/>• recipient_user_id: UUID FK<br/>• blood_group_needed: Enum<br/>• location: Point<br/>• hospital_name: String<br/>• urgency: Enum<br/>• status: Enum<br/>• selected_donor_user_id: UUID FK<br/>• radius_km: Int<br/>• created_at, fulfilled_at"]
    
    DonorResponse["✅ DonorResponse<br/>━━━━━━━━━━━━━━<br/>• id: UUID PK<br/>• request_id: UUID FK<br/>• donor_user_id: UUID FK<br/>• status: Enum<br/>• notified_at: DateTime<br/>• responded_at: DateTime"]
    
    Users -->|1-to-1| DonorProfile
    Users -->|1-to-1| RecipientProfile
    DonorProfile -->|1-to-many| DonorResponse
    DonorProfile -->|0-to-1| Request
    RecipientProfile -->|1-to-many| Request
    Request -->|1-to-many| DonorResponse
```

## Table Definitions

### 1. Users (Core Entity)
Base table for all system users. Every donor and recipient must be a user.

```
users
├── id (UUID, PK)
├── name (VARCHAR 100)
├── email (VARCHAR 100, UNIQUE)
├── phone (VARCHAR 15)
├── password_hash (VARCHAR 255)
└── created_at (TIMESTAMP)
```

**Relationships:**
- One user → at most one DonorProfile
- One user → at most one RecipientProfile

---

### 2. DonorProfile (Optional Extension of Users)
Created when a user completes the donor registration/profile form.

```
donor_profiles
├── user_id (UUID, PK, FK → users.id)
├── blood_group (ENUM: O+, O-, A+, A-, B+, B-, AB+, AB-)
├── location (POINT, SRID 4326)
├── city (VARCHAR 100)
├── state (VARCHAR 100, nullable)
├── date_of_birth (VARCHAR 10, YYYY-MM-DD)
├── gender (VARCHAR 20)
├── emergency_contact_name (VARCHAR 100)
├── emergency_contact_number (VARCHAR 15)
├── available_to_donate (BOOLEAN, default: true)
├── is_available (BOOLEAN, default: true)
├── last_donated (TIMESTAMP, nullable)
├── total_donations (INTEGER, default: 0)
├── times_accepted (INTEGER, default: 0)
├── times_showed_up (INTEGER, default: 0)
├── avg_response_time_minutes (FLOAT, default: 0.0)
├── reliability_score (FLOAT, default: 1.0)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

**Key Features:**
- Uses user_id as primary key (no separate donor_id)
- Tracks donor reliability metrics
- Geospatial location for distance queries

---

### 3. RecipientProfile (Optional Extension of Users)
Created when a user needs blood donation.

```
recipient_profiles
├── user_id (UUID, PK, FK → users.id)
├── hospital_name (VARCHAR 200)
├── location (POINT, SRID 4326)
├── blood_group_needed (ENUM)
├── urgency (ENUM: critical, urgent, planned)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

**Key Features:**
- Lightweight profile with essential info
- Urgency level drives donor matching priority

---

### 4. Request (Blood Request)
Created by recipients to request blood donations.

```
requests
├── id (UUID, PK)
├── recipient_user_id (UUID, FK → recipient_profiles.user_id)
├── blood_group_needed (ENUM)
├── location (POINT, SRID 4326)
├── hospital_name (VARCHAR 200)
├── urgency (ENUM)
├── status (ENUM: pending, donor_notified, donor_confirmed, fulfilled, cancelled)
├── selected_donor_user_id (UUID, FK → donor_profiles.user_id, nullable)
├── radius_km (INTEGER, default: 5)
├── created_at (TIMESTAMP)
└── fulfilled_at (TIMESTAMP, nullable)
```

**Status Flow:**
```
pending → donor_notified → donor_confirmed → fulfilled
                        ↓
                    cancelled
```

---

### 5. DonorResponse (Donor Reaction to Request)
Created when donors are notified of a blood request.

```
donor_responses
├── id (UUID, PK)
├── request_id (UUID, FK → requests.id)
├── donor_user_id (UUID, FK → donor_profiles.user_id)
├── status (ENUM: notified, accepted, declined, no_response)
├── notified_at (TIMESTAMP, default: now)
└── responded_at (TIMESTAMP, nullable)
```

**Status Values:**
- `notified`: Initial state when donor is notified
- `accepted`: Donor confirmed willingness to donate
- `declined`: Donor declined the request
- `no_response`: Timeout reached without response

---

## Enums Reference

### BloodGroupEnum
```
O-, O+, A-, A+, B-, B+, AB-, AB+
```

### UrgencyEnum
```
critical   - Life-threatening, immediate need
urgent     - High priority, needed within hours
planned    - Scheduled procedure, can wait
```

### RequestStatusEnum
```
pending              - Initial state
donor_notified       - Donors have been contacted
donor_confirmed      - Donor agreed to donate
fulfilled            - Blood received
cancelled            - Request cancelled
```

### DonorResponseStatusEnum
```
notified     - Donor received notification
accepted     - Donor accepted the request
declined     - Donor declined the request
no_response  - No response within timeout period
```

---

## Relationships Summary

| From | To | Type | Foreign Key |
|------|-----|------|-------------|
| DonorProfile | Users | 1-to-1 | user_id → users.id |
| RecipientProfile | Users | 1-to-1 | user_id → users.id |
| Request | RecipientProfile | N-to-1 | recipient_user_id → recipient_profiles.user_id |
| Request | DonorProfile | 1-to-0 | selected_donor_user_id → donor_profiles.user_id |
| DonorResponse | Request | N-to-1 | request_id → requests.id |
| DonorResponse | DonorProfile | N-to-1 | donor_user_id → donor_profiles.user_id |

---

## User Lifecycle

### As Donor
```
1. User registers (Users table)
2. User completes donor profile (DonorProfile table)
3. System adds donor to matching pool
4. When blood request arrives → create DonorResponse
5. Track donor metrics (acceptance rate, response time, reliability)
```

### As Recipient
```
1. User registers (Users table)
2. User creates blood request (Request table)
3. System queries DonorProfile for nearby matches (geospatial)
4. Notifies selected donors (creates DonorResponse)
5. Track request status until fulfilled
```

### Both Roles
```
A single user can be BOTH donor and recipient
- Has Users record
- Has DonorProfile record
- Has RecipientProfile record
- Can create blood requests
- Can receive notifications for blood requests
```

---

## Key Design Principles

1. **Single Source of Truth**
   - User data (name, email, phone) only in Users table
   - No duplication across Donor/Recipient profiles

2. **Hierarchical Structure**
   - Users is the root entity
   - Profiles are optional extensions
   - Transactions (Request, DonorResponse) reference profiles

3. **UUID Consistency**
   - DonorProfile.user_id = Users.id = same UUID
   - No separate donor_id or recipient_id needed
   - Simplifies queries and joins

4. **Geospatial Queries**
   - Location stored as PostgreSQL POINT with SRID 4326 (WGS84)
   - Enables distance calculations for donor matching
   - Uses GeoAlchemy2 for ORM support

5. **Audit Trail**
   - created_at timestamp on all entities
   - updated_at on profiles
   - timestamps on responses for tracking

---

## Migration Path

If migrating from old schema (separate donor/recipient IDs):

```sql
-- 1. Rename tables
ALTER TABLE donors RENAME TO donor_profiles;
ALTER TABLE recipients RENAME TO recipient_profiles;

-- 2. Drop old id columns
ALTER TABLE donor_profiles DROP COLUMN id;
ALTER TABLE recipient_profiles DROP COLUMN id;

-- 3. Set user_id as primary key
ALTER TABLE donor_profiles ADD PRIMARY KEY (user_id);
ALTER TABLE recipient_profiles ADD PRIMARY KEY (user_id);

-- 4. Remove duplicate columns (name, email, phone, password_hash)
ALTER TABLE donor_profiles DROP COLUMN name;
ALTER TABLE donor_profiles DROP COLUMN phone;
ALTER TABLE donor_profiles DROP COLUMN password_hash;
ALTER TABLE recipient_profiles DROP COLUMN name;
ALTER TABLE recipient_profiles DROP COLUMN email;
ALTER TABLE recipient_profiles DROP COLUMN phone;
ALTER TABLE recipient_profiles DROP COLUMN password_hash;

-- 5. Update foreign keys
ALTER TABLE requests RENAME COLUMN recipient_id TO recipient_user_id;
ALTER TABLE requests DROP CONSTRAINT fk_requests_recipients;
ALTER TABLE requests ADD CONSTRAINT fk_requests_recipient_profiles 
    FOREIGN KEY (recipient_user_id) REFERENCES recipient_profiles(user_id);

ALTER TABLE requests RENAME COLUMN selected_donor_id TO selected_donor_user_id;
ALTER TABLE requests DROP CONSTRAINT fk_requests_donors;
ALTER TABLE requests ADD CONSTRAINT fk_requests_donor_profiles 
    FOREIGN KEY (selected_donor_user_id) REFERENCES donor_profiles(user_id);

ALTER TABLE donor_responses RENAME COLUMN donor_id TO donor_user_id;
ALTER TABLE donor_responses DROP CONSTRAINT fk_donor_responses_donors;
ALTER TABLE donor_responses ADD CONSTRAINT fk_donor_responses_donor_profiles 
    FOREIGN KEY (donor_user_id) REFERENCES donor_profiles(user_id);
```
