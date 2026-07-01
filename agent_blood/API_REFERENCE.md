# API Quick Reference Guide

## Authentication

All endpoints (except registration and login) require JWT token in header:
```bash
Authorization: Bearer {access_token}
```

---

## Donor Endpoints

### 1. Register Donor
**POST** `/api/donors/register`

**Request:**
```json
{
  "name": "John Doe",
  "phone": "+919876543210",
  "blood_group": "O+",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "city": "Delhi",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### 2. Login Donor
**POST** `/api/donors/login`

**Request:**
```json
{
  "phone": "+919876543210",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### 3. Get Donor Profile
**GET** `/api/donors/profile/{donor_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "phone": "+919876543210",
  "blood_group": "O+",
  "city": "Delhi",
  "is_available": true,
  "total_donations": 5,
  "times_accepted": 5,
  "times_showed_up": 4,
  "avg_response_time_minutes": 12.5,
  "reliability_score": 0.8,
  "created_at": "2024-01-15T10:30:00"
}
```

---

### 4. Update Donor Availability
**PATCH** `/api/donors/{donor_id}/availability`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "is_available": true
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "is_available": true,
  ...
}
```

---

## Request Endpoints

### 5. Create Blood Request
**POST** `/api/requests/create`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "recipient_id": "660e8400-e29b-41d4-a716-446655440001",
  "blood_group_needed": "O+",
  "latitude": 28.5355,
  "longitude": 77.3910,
  "hospital_name": "Max Healthcare",
  "urgency": "critical",
  "radius_km": 10
}
```

**Response:**
```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "recipient_id": "660e8400-e29b-41d4-a716-446655440001",
  "blood_group_needed": "O+",
  "hospital_name": "Max Healthcare",
  "urgency": "critical",
  "status": "pending",
  "selected_donor_id": null,
  "radius_km": 10,
  "created_at": "2024-01-15T10:35:00",
  "fulfilled_at": null
}
```

---

### 6. Get Compatible Donors
**GET** `/api/requests/{request_id}/donors`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "donors": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "phone": "+919876543210",
      "blood_group": "O+",
      "distance_km": 2.5,
      "reliability_score": 0.9,
      "times_accepted": 15,
      "times_showed_up": 13
    },
    ...
  ],
  "total": 12
}
```

---

### 7. Notify Donor
**POST** `/api/requests/{request_id}/notify`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "donor_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Donor notified successfully",
  "response_id": "880e8400-e29b-41d4-a716-446655440003"
}
```

---

### 8. Confirm Donor
**POST** `/api/requests/{request_id}/confirm`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "donor_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Donor confirmed successfully"
}
```

---

### 9. Cancel Request
**POST** `/api/requests/{request_id}/cancel`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "status": "success",
  "message": "Request cancelled successfully"
}
```

---

## Donor Response Endpoints

### 10. Accept Request
**POST** `/api/donors/{donor_id}/accept/{request_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "status": "success",
  "message": "Request accepted successfully",
  "response_id": "880e8400-e29b-41d4-a716-446655440003"
}
```

---

### 11. Decline Request
**POST** `/api/donors/{donor_id}/decline/{request_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "status": "success",
  "message": "Request declined successfully",
  "response_id": "880e8400-e29b-41d4-a716-446655440003"
}
```

---

## WebSocket Endpoint

### 12. Real-time Status Updates
**WebSocket** `/ws/requests/{request_id}`

**Connect:**
```javascript
const socket = new WebSocket('ws://localhost:8000/ws/requests/770e8400-e29b-41d4-a716-446655440002');
```

**Message Types:**

**Status Update:**
```json
{
  "type": "status_update",
  "status": "donor_confirmed",
  "donor_id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-01-15T10:40:00"
}
```

**Donor Accepted:**
```json
{
  "type": "donor_accepted",
  "donor_id": "550e8400-e29b-41d4-a716-446655440000",
  "donor_name": "John Doe",
  "timestamp": "2024-01-15T10:40:00"
}
```

**Location Update:**
```json
{
  "type": "location_update",
  "latitude": 28.615,
  "longitude": 77.225,
  "timestamp": "2024-01-15T10:42:00"
}
```

---

## Blood Groups Reference

**Supported Blood Groups:**
- O-
- O+
- A-
- A+
- B-
- B+
- AB-
- AB+

**Urgency Levels:**
- critical
- urgent
- planned

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Donor with this phone already exists"
}
```

### 401 Unauthorized
```json
{
  "detail": "Invalid credentials"
}
```

### 404 Not Found
```json
{
  "detail": "Donor not found"
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:8000/api/donors/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+919876543210",
    "blood_group": "O+",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "city": "Delhi",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/donors/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210",
    "password": "password123"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:8000/api/donors/profile/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer {token}"
```

---

## Testing with Postman

1. Import collection
2. Set `{{base_url}}` to `http://localhost:8000`
3. Set `{{token}}` from login response
4. Test endpoints

---

## Rate Limiting

Currently no rate limiting is implemented. For production, add:
- Per-IP rate limiting
- Per-user rate limiting
- Sliding window algorithms

---

## Pagination

For large result sets, implement:
- `limit` parameter
- `offset` parameter
- Response metadata

Example:
```
GET /api/requests?limit=20&offset=0
```

---

## Performance Tips

1. Use connection pooling for database
2. Add caching for donor profiles
3. Index location column for spatial queries
4. Use gzip compression
5. Implement CDN for static assets
