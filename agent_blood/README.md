# Blood Donor Matching Web Application

A real-time blood donor-recipient matching platform that connects blood donors with patients in urgent need.

## Features

- **Smart Donor Matching**: Find compatible donors based on blood group and proximity using PostGIS
- **Real-time Notifications**: WhatsApp alerts to donors about blood requests
- **Live Tracking**: Real-time GPS tracking of donors heading to hospitals
- **Reliability Scoring**: Track donor reliability based on past behavior
- **WebSocket Updates**: Live status updates using WebSockets
- **Google Maps Integration**: Location picker and route visualization

## Tech Stack

**Backend:**
- FastAPI (Python web framework)
- PostgreSQL with PostGIS (spatial database)
- WebSockets for real-time updates
- JWT for authentication
- Twilio for WhatsApp notifications

**Frontend:**
- React.js with TypeScript
- Tailwind CSS for styling
- Leaflet for maps
- Zustand for state management
- Axios for API calls

## Architecture

```
agent_blood/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   ├── utils/         # Utilities
│   │   ├── core/          # Config, database
│   │   └── main.py        # FastAPI app
│   ├── migrations/        # Alembic migrations
│   ├── requirements.txt
│   ├── setup_db.py        # Database setup
│   └── init_db.py         # Table initialization
│
└── frontend/
    ├── src/
    │   ├── components/    # React components
    │   ├── api.ts         # API client
    │   ├── stores.ts      # Zustand stores
    │   ├── config.ts      # Configuration
    │   ├── App.tsx        # Main app
    │   └── main.tsx       # Entry point
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Installation

> ⭐ **NEW: Cloud Database Approach** (Recommended for restricted environments)
> 
> If you don't have admin access or PostgreSQL installed, use **Neon.tech** for a cloud database:
> - 📖 **[CLOUD_SETUP.md](CLOUD_SETUP.md)** - Complete cloud setup guide
> - 🎬 **[WALKTHROUGH.md](WALKTHROUGH.md)** - 5-minute video-style walkthrough
> - No admin password needed, all features included!

### Option 1: Cloud Database (NO ADMIN NEEDED) ⭐ RECOMMENDED

**Best for:** Corporate laptops, restricted environments, quick setup

See **[CLOUD_SETUP.md](CLOUD_SETUP.md)** for step-by-step instructions. Takes 5 minutes!

### Option 2: Traditional Local Setup (Requires PostgreSQL)

**Best for:** Full control, development, learning PostGIS

### Prerequisites (Traditional)
- Python 3.9+
- Node.js 16+
- PostgreSQL 12+
- PostGIS extension (requires PostgreSQL installation)

### Backend Setup (Traditional)

1. **Install PostgreSQL with PostGIS**

On Windows:
- Download PostgreSQL installer from https://www.postgresql.org/download/windows/
- During installation, remember the superuser password
- Use pgAdmin to verify PostGIS is installed

2. **Create Virtual Environment**
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install Dependencies**
```bash
pip install -r requirements.txt
```

4. **Set up Environment Variables**
```bash
cp .env.example .env
# Edit .env with your credentials
```

5. **Initialize Database**
```bash
python setup_db.py
python init_db.py
```

6. **Run Backend**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000

### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Configure Environment**
Create `.env.local`:
```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_API_BASE_URL=http://localhost:8000
```

3. **Run Development Server**
```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

## API Endpoints

### Donor Endpoints
- `POST /api/donors/register` - Register new donor
- `POST /api/donors/login` - Login
- `GET /api/donors/profile/{id}` - Get donor profile
- `PATCH /api/donors/{id}/availability` - Update availability

### Request Endpoints
- `POST /api/requests/create` - Create blood request
- `GET /api/requests/{id}/donors` - Get compatible donors
- `POST /api/requests/{id}/notify` - Notify donor
- `POST /api/requests/{id}/confirm` - Confirm donor
- `POST /api/requests/{id}/cancel` - Cancel request

### Donor Response Endpoints
- `POST /api/donors/{id}/accept/{request_id}` - Accept request
- `POST /api/donors/{id}/decline/{request_id}` - Decline request

### WebSocket
- `WS /ws/requests/{request_id}` - Real-time status updates

## Database Schema

### Donors Table
```sql
CREATE TABLE donors (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(15) UNIQUE,
    blood_group VARCHAR(5),
    location GEOGRAPHY(POINT, 4326),
    city VARCHAR(100),
    is_available BOOLEAN DEFAULT true,
    last_donated DATE,
    total_donations INT DEFAULT 0,
    times_accepted INT DEFAULT 0,
    times_showed_up INT DEFAULT 0,
    avg_response_time_minutes FLOAT DEFAULT 0,
    reliability_score FLOAT DEFAULT 1.0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Recipients Table
```sql
CREATE TABLE recipients (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(15),
    hospital_name VARCHAR(200),
    location GEOGRAPHY(POINT, 4326),
    blood_group_needed VARCHAR(5),
    urgency VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Requests Table
```sql
CREATE TABLE requests (
    id UUID PRIMARY KEY,
    recipient_id UUID REFERENCES recipients(id),
    blood_group_needed VARCHAR(5),
    location GEOGRAPHY(POINT, 4326),
    hospital_name VARCHAR(200),
    urgency VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending',
    selected_donor_id UUID REFERENCES donors(id),
    radius_km INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT NOW(),
    fulfilled_at TIMESTAMP
);
```

## Blood Group Compatibility

```python
COMPATIBILITY = {
    "O-":  ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    "O+":  ["O+", "A+", "B+", "AB+"],
    "A-":  ["A-", "A+", "AB-", "AB+"],
    "A+":  ["A+", "AB+"],
    "B-":  ["B-", "B+", "AB-", "AB+"],
    "B+":  ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"]
}
```

## Workflow

1. **Donor Registration**
   - Donor registers with blood group and location
   - Profile is stored in database

2. **Patient Request**
   - Recipient creates request with patient details and urgency
   - System finds 15 nearest compatible donors

3. **Notification**
   - Recipient selects donors to notify
   - Donors receive WhatsApp alerts via Twilio

4. **Donor Response**
   - Donor accepts or declines the request
   - Reliability score is updated

5. **Confirmation**
   - Recipient confirms the donor
   - Live tracking begins

6. **Tracking**
   - Real-time location updates via WebSocket
   - ETA calculation

## Configuration

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/blood_donor

# JWT
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890

# Google Maps
GOOGLE_MAPS_API_KEY=your-api-key

# Server
SERVER_HOST=localhost
SERVER_PORT=8000
DEBUG=true

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

## Reliability Scoring

Donors are scored based on:
- **Acceptance Rate**: How often they accept requests
- **Show-up Rate**: How often they actually show up
- **Response Time**: Average time to respond to requests
- **Distance**: Proximity to request location

## Running with Docker

1. **Build Docker Images**
```bash
docker-compose build
```

2. **Run Services**
```bash
docker-compose up
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

## Deployment

### Production Setup

1. Use environment-specific `.env` files
2. Set up PostgreSQL with automated backups
3. Use HTTPS/TLS for all connections
4. Configure CORS properly for production domains
5. Set JWT_SECRET to a strong random value
6. Use environment variables for sensitive data

### Using Gunicorn for Backend
```bash
gunicorn -w 4 -b 0.0.0.0:8000 app.main:app
```

## Testing

### API Testing
- Use Postman or curl to test endpoints
- WebSocket testing with tools like websocat

### Frontend Testing
```bash
cd frontend
npm run lint
```

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure PostGIS extension is installed

### WhatsApp Notifications Not Working
- Verify Twilio credentials
- Check WhatsApp number format
- Ensure Twilio sandbox is set up

### Location Services Issues
- Verify PostGIS installation
- Check coordinate format (longitude, latitude)
- Ensure SRID 4326 is used

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For support, email support@bloodmatch.com or open an issue on GitHub.

## Acknowledgments

- FastAPI for excellent web framework
- PostGIS for spatial database capabilities
- React for frontend framework
- Twilio for SMS/WhatsApp integration
