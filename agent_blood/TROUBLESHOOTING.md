# Troubleshooting & Development Guide

## Common Issues & Solutions

### Database Issues

#### Issue: "psycopg2.OperationalError: could not connect to server"

**Causes:**
- PostgreSQL not running
- Wrong connection string
- Database doesn't exist
- Wrong credentials

**Solutions:**

1. **Check if PostgreSQL is running:**
   ```bash
   # Linux
   sudo systemctl status postgresql
   
   # Mac
   brew services list | grep postgresql
   
   # Windows
   # Services app → PostgreSQL → Check status
   ```

2. **Start PostgreSQL:**
   ```bash
   # Linux
   sudo systemctl start postgresql
   
   # Mac
   brew services start postgresql
   
   # Windows - Use Services app or:
   # pg_ctl -D "C:\Program Files\PostgreSQL\data" start
   ```

3. **Verify connection string:**
   ```bash
   psql postgresql://postgres:password@localhost:5432/blood_donor
   ```

4. **Create database if missing:**
   ```bash
   python backend/setup_db.py
   ```

---

#### Issue: "CREATE EXTENSION postgis" fails

**Solution:**
1. Verify PostGIS installed:
   ```bash
   psql -c "SELECT postgis_version();"
   ```

2. Install PostGIS if missing:
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql-postgis
   
   # Mac
   brew install postgis
   
   # Windows
   # Download from PostgreSQL installer or use EnterpriseDB
   ```

3. Enable extension:
   ```bash
   psql -d blood_donor -c "CREATE EXTENSION postgis;"
   ```

---

### Backend Issues

#### Issue: "ModuleNotFoundError: No module named 'app'"

**Solution:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

---

#### Issue: "ImportError: cannot import name 'SQLAlchemy'"

**Solution:**
1. Ensure virtual environment is active
2. Reinstall dependencies:
   ```bash
   pip install --upgrade -r requirements.txt
   ```

---

#### Issue: Backend won't start - "Address already in use"

**Solution:**
1. **Check what's using port 8000:**
   ```bash
   # Linux/Mac
   lsof -i :8000
   
   # Windows (PowerShell)
   Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess
   ```

2. **Kill process:**
   ```bash
   # Linux/Mac
   kill -9 <PID>
   
   # Windows (PowerShell as Admin)
   Stop-Process -Id <PID> -Force
   ```

3. **Or use different port:**
   ```bash
   uvicorn app.main:app --port 8001
   ```

---

#### Issue: "JWT_SECRET not set" error

**Solution:**
1. Copy environment file:
   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `.env`:
   ```bash
   nano backend/.env  # or use your editor
   ```

3. Set JWT_SECRET:
   ```
   JWT_SECRET=your-random-string-here
   ```

---

### Frontend Issues

#### Issue: "npm ERR! Cannot find module"

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

#### Issue: Frontend won't connect to backend

**Causes:**
- Backend not running
- Wrong API URL
- CORS issue
- Port mismatch

**Solutions:**

1. **Verify backend is running:**
   ```bash
   curl http://localhost:8000/health
   ```

2. **Check API URL in config:**
   - File: `frontend/src/config.ts`
   - Should match backend URL

3. **Check browser console:**
   - F12 → Console tab
   - Look for CORS errors

4. **Check CORS in backend:**
   - File: `backend/.env`
   - ALLOWED_ORIGINS should include frontend URL

---

#### Issue: "Vite server not starting"

**Solution:**
```bash
cd frontend
npm run dev -- --host 0.0.0.0 --port 5173
```

---

### Map/Location Issues

#### Issue: "Maps not loading" or blank map

**Causes:**
- Google Maps API key invalid
- API not enabled in Google Cloud
- JavaScript API not included

**Solutions:**

1. **Verify API key:**
   ```bash
   # Test in browser console:
   fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=Delhi&key=YOUR_KEY`)
   ```

2. **Check Google Cloud Console:**
   - Go to https://console.cloud.google.com
   - Project > APIs & Services > Enabled APIs
   - Verify "Maps JavaScript API" is enabled
   - Verify "Geocoding API" is enabled

3. **Check API restrictions:**
   - APIs & Services > Credentials
   - Select your key
   - Application restrictions: should be "Web"
   - Website restrictions: add your domain

---

#### Issue: "Click on map" not working

**Solution:**
Check browser console for errors. Common issues:
1. Leaflet library not loaded
2. Location coordinates format wrong (should be [lat, lon])
3. Invalid geojson/geometry

---

### WhatsApp/Twilio Issues

#### Issue: "WhatsApp message not sending"

**Causes:**
- Twilio credentials wrong
- Sandbox not set up
- Number not registered
- No credit/trial expired

**Solutions:**

1. **Verify credentials:**
   ```python
   from twilio.rest import Client
   client = Client("SID", "TOKEN")
   print(client.api.accounts.get())
   ```

2. **Check sandbox setup:**
   - Twilio Console > Messaging > Try it out > WhatsApp
   - Verify sandbox is active
   - Join sandbox with: "join [word]"

3. **Check number format:**
   - Should be: `whatsapp:+1234567890`
   - Include country code
   - Use + prefix

4. **Check account status:**
   - Twilio Console > Account > Upgrade info
   - Verify trial or paid account active

---

### WebSocket Issues

#### Issue: "WebSocket connection fails"

**Causes:**
- WebSocket endpoint not available
- CORS not allowing WebSocket
- Port blocked by firewall

**Solutions:**

1. **Test WebSocket:**
   ```javascript
   // In browser console:
   const ws = new WebSocket('ws://localhost:8000/ws/requests/test-id');
   ws.onopen = () => console.log('Connected');
   ws.onerror = (e) => console.error('Error', e);
   ```

2. **Check backend logs:**
   ```
   Look for WebSocket connection messages
   ```

3. **Allow WebSocket through firewall:**
   - Windows Defender
   - Third-party firewall
   - AWS Security Groups

---

## Debugging Tips

### Backend Debugging

#### Enable SQL Logging
```python
# In backend/app/core/database.py
engine = create_engine(
    settings.DATABASE_URL,
    echo=True  # Shows all SQL queries
)
```

#### Print Variables
```python
import logging
logger = logging.getLogger(__name__)
logger.info(f"Debug: {variable}")
```

#### Use Python Debugger
```python
import pdb
pdb.set_trace()  # Execution will pause here
```

#### Check Recent Requests
```bash
# View API logs
tail -f logs/app.log
```

---

### Frontend Debugging

#### React DevTools
1. Install React DevTools extension
2. F12 → Components tab
3. Inspect component state

#### Redux DevTools
- Check Zustand store state
- Inspect state changes
- Time-travel debugging

#### Network Tab
1. F12 → Network tab
2. Filter: Fetch/XHR
3. Check request/response headers
4. Verify status codes

#### Console Errors
```javascript
// Common errors and solutions:

// "Cannot find module"
// → Install dependencies: npm install

// "CORS error"
// → Check backend ALLOWED_ORIGINS

// "Cannot read property of undefined"
// → Check API response format

// "Failed to fetch"
// → Verify backend is running
```

---

### Database Debugging

#### Query the Database
```bash
psql -d blood_donor -c "SELECT * FROM donors LIMIT 5;"
```

#### Check Tables
```bash
psql -d blood_donor -c "\dt"
```

#### Describe Table
```bash
psql -d blood_donor -c "\d donors"
```

#### View Recent Entries
```sql
SELECT * FROM requests ORDER BY created_at DESC LIMIT 10;
SELECT * FROM donor_responses ORDER BY responded_at DESC LIMIT 10;
```

---

## Performance Optimization

### Backend Performance

#### 1. Database Query Optimization
```python
# Instead of N+1 queries:
donors = session.query(Donor).all()
for donor in donors:
    print(donor.requests)  # Multiple queries!

# Use joinedload:
from sqlalchemy.orm import joinedload
donors = session.query(Donor).options(joinedload(Donor.requests)).all()
```

#### 2. Add Database Indexes
```sql
CREATE INDEX idx_donor_location ON donors USING GIST (location);
CREATE INDEX idx_donor_blood_group ON donors(blood_group);
CREATE INDEX idx_request_status ON requests(status);
```

#### 3. Connection Pooling
```python
from sqlalchemy.pool import QueuePool
engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=10,
    max_overflow=20
)
```

#### 4. Caching
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def get_blood_compatibility(blood_group):
    return COMPATIBILITY[blood_group]
```

---

### Frontend Performance

#### 1. Code Splitting
```typescript
// Use React.lazy for route-based code splitting
const DonorListScreen = React.lazy(() => 
  import('./components/DonorListScreen')
);
```

#### 2. Memoization
```typescript
import React from 'react';

// Memoize expensive components
const DonorCard = React.memo(({ donor }) => {
  return <div>{donor.name}</div>;
});
```

#### 3. Virtual Scrolling
```typescript
// For large lists, use react-window
import { FixedSizeList } from 'react-window';
```

---

## Testing

### Backend Testing

#### Unit Tests
```python
# Create tests/test_donors.py
import pytest
from app.services.donor_service import DonorService

def test_register_donor(db):
    donor = DonorService.register_donor(
        db, "John", "+919876543210", "O+", 28.6, 77.2, "Delhi", "pass"
    )
    assert donor.name == "John"
```

#### API Tests
```bash
# Test endpoints
pytest tests/test_api.py -v

# With coverage
pytest --cov=app tests/
```

---

### Frontend Testing

#### Component Tests
```typescript
import { render, screen } from '@testing-library/react';
import { DonorRegistrationScreen } from './DonorRegistrationScreen';

test('renders registration form', () => {
  render(<DonorRegistrationScreen />);
  expect(screen.getByText(/registration/i)).toBeInTheDocument();
});
```

#### E2E Tests
```bash
# Using Playwright
npx playwright test

# Using Cypress
npx cypress open
```

---

## Monitoring

### Logs to Check

**Backend:**
- `logs/app.log` - Application logs
- Database connection logs
- API request logs

**Frontend:**
- Browser console (F12)
- Network tab (F12 → Network)
- Application storage (F12 → Storage)

---

### Health Checks

```bash
# Backend health
curl http://localhost:8000/health

# Frontend health
curl http://localhost:5173

# Database health
psql -c "SELECT 1;" -d blood_donor
```

---

## Useful Commands

### Backend

```bash
# Start server with auto-reload
uvicorn app.main:app --reload

# Run with custom settings
uvicorn app.main:app --host 0.0.0.0 --port 8001

# Format code
black app/

# Lint code
flake8 app/

# Type checking
mypy app/
```

### Frontend

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Format code
npx prettier --write src/
```

### Database

```bash
# Backup database
pg_dump blood_donor > backup.sql

# Restore database
psql blood_donor < backup.sql

# Connect to database
psql -d blood_donor

# List all databases
psql -l
```

---

## Resources

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [Twilio WhatsApp API](https://www.twilio.com/docs/whatsapp)
- [Google Maps API](https://developers.google.com/maps)

---

## Getting Help

1. **Check logs** - Most issues are revealed in logs
2. **Use browser DevTools** - F12 for frontend debugging
3. **Test API endpoints** - Use Postman or curl
4. **Read error messages** - They often indicate the problem
5. **Consult documentation** - Check package docs
6. **Ask in communities** - Stack Overflow, GitHub Issues

---

## Performance Benchmarks

Typical response times:
- GET /api/donors/profile: < 100ms
- GET /api/requests/{id}/donors: < 500ms (with 15 donors)
- POST /api/requests/create: < 200ms
- WebSocket message: < 50ms

Typical database queries:
- Find nearby donors (within 5km): < 100ms
- Blood compatibility check: < 10ms
- User authentication: < 50ms

---
