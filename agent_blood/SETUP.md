# Setup Instructions

## Quick Start

### 1. Database Setup (PostgreSQL + PostGIS)

**Windows:**
1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run installer and note the password for `postgres` user
3. Open pgAdmin (comes with PostgreSQL)
4. In Query Tool, run:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib postgis
```

**macOS:**
```bash
brew install postgresql postgis
brew services start postgresql
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env with your settings
# nano .env  (or use your editor)

# Setup database
python setup_db.py

# Initialize tables
python init_db.py

# Run server
uvicorn app.main:app --reload
```

Server will start at: http://localhost:8000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start at: http://localhost:5173

## Services & Ports

| Service | URL | Purpose |
|---------|-----|---------|
| Backend | http://localhost:8000 | FastAPI server |
| Frontend | http://localhost:5173 | React app |
| Docs | http://localhost:8000/docs | API documentation |
| PgAdmin | http://localhost:5050 | Database admin (if running) |

## Obtaining API Keys

### Twilio (WhatsApp)
1. Create account at https://www.twilio.com
2. Get Account SID and Auth Token
3. Create WhatsApp sandbox
4. Add your number to sandbox

### Google Maps
1. Go to https://cloud.google.com/maps-platform
2. Enable Maps and Geocoding APIs
3. Create API key
4. Add to frontend `.env.local`

## Testing the Application

### 1. Register as Donor
- Go to http://localhost:5173
- Click "Become a Donor"
- Fill in details and select location on map
- Submit

### 2. Request Blood
- Go to http://localhost:5173
- Click "Request Blood"
- Fill in patient details and hospital location
- System will find and show compatible donors

### 3. Notify Donor
- Click "Notify Donor" button
- Donor will receive WhatsApp alert (if Twilio configured)
- Donor can accept/decline

### 4. Live Tracking
- After donor accepts, live tracking begins
- Real-time location updates on map

## Troubleshooting

### PostgreSQL Connection Failed
```bash
# Check if PostgreSQL is running
psql -U postgres -d postgres

# If not running:
# Linux: sudo systemctl start postgresql
# Mac: brew services start postgresql
# Windows: Services app → Start PostgreSQL
```

### Port Already in Use
```bash
# Backend on different port:
uvicorn app.main:app --port 8001

# Frontend on different port:
npm run dev -- --port 5174
```

### Module Import Errors
```bash
# Verify virtual environment is activated
# Reinstall packages:
pip install --upgrade -r requirements.txt
```

### Database Not Found
```bash
# Run setup script:
python backend/setup_db.py

# If still issues, connect to postgres and run:
# CREATE DATABASE blood_donor;
# CREATE EXTENSION postgis;
```

## API Testing with Curl

### Register Donor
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

### Create Request
```bash
curl -X POST http://localhost:8000/api/requests/create \
  -H "Content-Type: application/json" \
  -d '{
    "recipient_id": "uuid-here",
    "blood_group_needed": "O+",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "hospital_name": "Max Hospital",
    "urgency": "urgent",
    "radius_km": 5
  }'
```

## Development Tips

- Use FastAPI docs at http://localhost:8000/docs to test API
- Check backend logs for errors
- Use browser DevTools for frontend debugging
- Use pgAdmin to inspect database

## Production Deployment

See DEPLOYMENT.md for production setup instructions.
