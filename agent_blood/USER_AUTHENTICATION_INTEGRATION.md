# User Authentication Integration - Complete Guide

## Overview

I have successfully integrated the `Users` table with your authentication flow. Now when users create an account or sign in, their data is stored in and authenticated against the centralized `Users` table.

---

## 🔄 Authentication Flow

### User Registration Flow
```
User fills sign-up form
    ↓
Frontend sends POST /api/donors/register (with email, name, phone, password, etc.)
    ↓
Backend DonorService.register_donor() is called
    ↓
AuthService.register_user() creates user in Users table
    ↓
Donor record is created with user_id reference
    ↓
JWT token generated and returned to frontend
    ↓
User redirected to dashboard
```

### User Login Flow
```
User enters email and password
    ↓
Frontend sends POST /api/donors/login (with email, password)
    ↓
Backend AuthService.login_user() is called
    ↓
User authenticated against Users table
    ↓
JWT token generated and returned to frontend
    ↓
User redirected to dashboard
```

---

## 📁 Files Modified

### Backend Changes

#### 1. **[app/models/models.py](backend/app/models/models.py)** - Database Models
**Users Table** (Already existed):
```python
class Users(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    phone = Column(String(15), nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
```

**Donor Model** - Updated with:
- `user_id`: Foreign key reference to Users table
- All existing fields preserved

**Recipient Model** - Updated with:
- `user_id`: Foreign key reference to Users table
- All existing fields preserved

#### 2. **[app/services/auth_service.py](backend/app/services/auth_service.py)** - Authentication Service
**New Methods Added**:
- `register_user(db, name, email, phone, password)`: Create user in Users table
- `authenticate_user_by_email(db, email, password)`: Authenticate user by email
- `authenticate_user_by_phone(db, phone, password)`: Authenticate user by phone
- `get_user_by_id(db, user_id)`: Retrieve user by ID
- `get_user_by_email(db, email)`: Retrieve user by email
- `get_user_by_phone(db, phone)`: Retrieve user by phone
- `login_user(db, email, password)`: Complete login with JWT token generation

**Key Features**:
- Uses bcrypt for password hashing
- Returns JWT token on successful login
- Handles error cases gracefully

#### 3. **[app/services/donor_service.py](backend/app/services/donor_service.py)** - Donor Service
**Updated Methods**:
- `register_donor()`: Now accepts `email` parameter
- Creates user in Users table first via AuthService
- Links donor record to user via `user_id`

#### 4. **[app/schemas/schemas.py](backend/app/schemas/schemas.py)** - Request/Response Schemas
**Updated**:
- `DonorRegisterRequest`: Added `email` field (required)

#### 5. **[app/api/donors.py](backend/app/api/donors.py)** - API Endpoints
**Updated Endpoints**:
- `POST /api/donors/register`: 
  - Now accepts email in request
  - Creates user in Users table
  - Creates donor record
  - Returns JWT token

- `POST /api/donors/login`:
  - Authenticates against Users table
  - Returns JWT token with user data

---

### Frontend Changes

#### 1. **[frontend/src/components/DonorRegistrationScreen.tsx](frontend/src/components/DonorRegistrationScreen.tsx)** - Sign Up
**Changes**:
- Added `email` field to form (required)
- Added email validation (regex check)
- Updated API call to include `email`
- Enhanced error messages
- Added email validation before submission

**Form Fields**:
- Full Name (required)
- Email (required, with validation)
- Mobile Number (required)
- Blood Group (required)
- Password (required, min 6 chars)
- Confirm Password (required)

#### 2. **[frontend/src/components/LoginScreen.tsx](frontend/src/components/LoginScreen.tsx)** - Sign In
**Changes**:
- Updated login endpoint from `/auth/login` to `/api/donors/login`
- Redirects to `/donor/dashboard` instead of `/`
- Uses Users table for authentication

---

## 🔐 Security Features

1. **Password Hashing**: Uses bcrypt with salt for secure password storage
2. **JWT Tokens**: Secure token-based authentication
3. **Email Uniqueness**: Email is unique in Users table (enforced at DB level)
4. **Phone Uniqueness**: Phone is unique in Donor table
5. **Input Validation**: Email and phone validation on frontend and backend
6. **Error Handling**: Generic error messages to prevent user enumeration

---

## 📝 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Donor Table (Updated)
```sql
CREATE TABLE donors (
    id UUID PRIMARY KEY,
    user_id UUID FOREIGN KEY REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    blood_group ENUM NOT NULL,
    location GEOMETRY NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    date_of_birth VARCHAR(10),
    gender VARCHAR(20),
    emergency_contact_name VARCHAR(100),
    emergency_contact_number VARCHAR(15),
    available_to_donate BOOLEAN DEFAULT TRUE,
    is_available BOOLEAN DEFAULT TRUE,
    last_donated TIMESTAMP,
    total_donations INTEGER DEFAULT 0,
    times_accepted INTEGER DEFAULT 0,
    times_showed_up INTEGER DEFAULT 0,
    avg_response_time_minutes FLOAT DEFAULT 0.0,
    reliability_score FLOAT DEFAULT 1.0,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔄 User Registration Process (Step-by-Step)

1. User enters:
   - Full Name
   - Email
   - Phone Number
   - Blood Group
   - Password

2. Frontend validates:
   - Email format
   - Phone number (min 10 digits)
   - Password (min 6 characters)
   - Password confirmation match

3. Frontend sends POST /api/donors/register with:
   ```json
   {
       "name": "John Doe",
       "email": "john@example.com",
       "phone": "9876543210",
       "blood_group": "O+",
       "latitude": 28.6139,
       "longitude": 77.2090,
       "city": "To be updated",
       "password": "securepassword"
   }
   ```

4. Backend:
   - Checks if user exists (email/phone in Users table)
   - Creates user in Users table with hashed password
   - Creates donor record linked to user (user_id)
   - Returns JWT token and user_id

5. Frontend:
   - Stores JWT token in auth store
   - Redirects to dashboard
   - User sees profile completion card

---

## 🔐 Login Process (Step-by-Step)

1. User enters:
   - Email
   - Password

2. Frontend validates:
   - Email not empty
   - Password not empty

3. Frontend sends POST /api/donors/login with:
   ```json
   {
       "email": "john@example.com",
       "password": "securepassword"
   }
   ```

4. Backend:
   - Queries Users table for user with email
   - Verifies password hash
   - If valid, generates JWT token
   - Returns token with user data

5. Frontend:
   - Stores JWT token
   - Redirects to dashboard
   - User is authenticated

---

## ✅ Testing Checklist

- [ ] User can register with email, phone, name, blood group, password
- [ ] Email validation works on frontend
- [ ] Duplicate email registration is rejected
- [ ] Duplicate phone registration is rejected
- [ ] Password hashing works (can't see plain text in DB)
- [ ] User can log in with email and password
- [ ] JWT token is generated and returned
- [ ] User is stored in Users table
- [ ] Donor record is created with user_id
- [ ] Redirect to dashboard on successful login
- [ ] Incorrect password shows error
- [ ] Non-existent email shows error
- [ ] Profile completion card appears on dashboard
- [ ] User can complete profile after login
- [ ] All profile fields are optional initially

---

## 🚀 API Endpoints Summary

| Method | Endpoint | Purpose | Auth Required |
|--------|----------|---------|---------------|
| POST | `/api/donors/register` | Create new donor account | No |
| POST | `/api/donors/login` | Login and get JWT token | No |
| PATCH | `/api/donors/{donor_id}/profile` | Complete profile | Yes |
| GET | `/api/donors/profile/{donor_id}` | Get donor profile | Yes |
| PATCH | `/api/donors/{donor_id}/availability` | Toggle availability | Yes |

---

## 🔍 Key Points

1. **Users table is now the central authentication hub**
2. **All donors/recipients must be registered in Users table first**
3. **Email is unique across the system**
4. **Phone is unique per donor/recipient**
5. **Password hashing is done with bcrypt**
6. **JWT tokens are used for session management**
7. **Profile completion is separate from authentication**

---

## 📚 Next Steps (Optional Enhancements)

1. Add email verification/OTP
2. Add password reset functionality
3. Add role-based access control (RBAC)
4. Add refresh token mechanism
5. Add login history/audit trail
6. Add two-factor authentication (2FA)
7. Add social login integration (Google, GitHub)

