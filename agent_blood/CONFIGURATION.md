# Environment Configuration Guide

## Backend Configuration

### Database Connection

#### `DATABASE_URL`
PostgreSQL connection string with PostGIS support

**Format:**
```
postgresql://username:password@hostname:port/database_name
```

**Examples:**

Local Development (Windows):
```
postgresql://postgres:your_password@localhost:5432/blood_donor
```

Local Development (Linux):
```
postgresql://postgres:your_password@127.0.0.1:5432/blood_donor
```

Docker Compose:
```
postgresql://postgres:postgres@postgres:5432/blood_donor
```

Production (AWS RDS):
```
postgresql://user:password@rds-instance.amazonaws.com:5432/blood_donor
```

**Required:** Yes  
**Default:** None

---

### JWT Configuration

#### `JWT_SECRET`
Secret key for signing JWT tokens

**Security Notes:**
- Use a strong, random string
- Minimum 32 characters
- Use `/dev/urandom` for generation:
  ```bash
  openssl rand -hex 32
  ```

**Example:**
```
JWT_SECRET=a7f3e8d1c9b2e4f6a1d8c3e5b9f2a4c6d8e1f3a5b7c9d2e4f6a8b1c3d5e7f9
```

**Default:** "your-secret-key-change-this-in-production"

---

#### `JWT_ALGORITHM`
Algorithm for JWT signing

**Valid Options:**
- `HS256` (HMAC SHA-256) - Default
- `HS384` (HMAC SHA-384)
- `HS512` (HMAC SHA-512)
- `RS256` (RSA) - Requires keys

**Recommendation:** Use HS256 for most applications

**Default:** "HS256"

---

#### `JWT_EXPIRATION_HOURS`
How long tokens are valid (in hours)

**Examples:**
- 1 (1 hour)
- 24 (1 day)
- 168 (1 week)
- 720 (30 days)

**Recommendation:** 24 hours for security, longer for mobile apps

**Default:** 24

---

### Twilio Configuration

#### `TWILIO_ACCOUNT_SID`
Your Twilio account SID (unique identifier)

**Where to Find:**
1. Go to https://www.twilio.com/console
2. Copy "Account SID" from the console

**Example:**
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Required:** Yes (if using WhatsApp notifications)

---

#### `TWILIO_AUTH_TOKEN`
Your Twilio authentication token

**Where to Find:**
1. Go to https://www.twilio.com/console
2. Copy "Auth Token" from the console

**Security:** Store securely, never commit to git

**Example:**
```
TWILIO_AUTH_TOKEN=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

**Required:** Yes (if using WhatsApp)

---

#### `TWILIO_WHATSAPP_NUMBER`
Your Twilio WhatsApp number

**Format:**
```
whatsapp:+1234567890
```

**Where to Find:**
1. Set up WhatsApp sandbox in Twilio console
2. Your number will be provided

**Example:**
```
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155552368
```

**Required:** Yes (if using WhatsApp)

---

### Google Maps Configuration

#### `GOOGLE_MAPS_API_KEY`
API key for Google Maps services

**Where to Obtain:**
1. Go to https://console.cloud.google.com
2. Create new project
3. Enable Maps Platform APIs:
   - Maps JavaScript API
   - Geocoding API
   - Directions API
4. Create API Key
5. Restrict key to your domain

**Restrictions:**
- Restrict to application (Web)
- HTTP referrers: your domain

**Example:**
```
GOOGLE_MAPS_API_KEY=AIzaSyD_mK6TbKwuArx_wZDPm3V1abc123def456
```

**Required:** Yes (for location features)

---

### Server Configuration

#### `SERVER_HOST`
Host address for FastAPI server

**Valid Values:**
- `localhost` - Only accessible locally
- `127.0.0.1` - Only accessible locally
- `0.0.0.0` - Accessible from all interfaces
- IP address - Accessible from that IP

**Development:**
```
SERVER_HOST=localhost
```

**Docker/Production:**
```
SERVER_HOST=0.0.0.0
```

**Default:** "localhost"

---

#### `SERVER_PORT`
Port for FastAPI server

**Valid Range:** 1024-65535

**Common Ports:**
- 8000 - Development (default)
- 8001 - Alternative development
- 5000 - Flask default
- 3000 - Node.js default

**Example:**
```
SERVER_PORT=8000
```

**Default:** 8000

---

#### `DEBUG`
Enable debug mode

**Valid Values:**
- `true` - Enable debug (development only)
- `false` - Disable debug (production)

**Development:**
```
DEBUG=true
```

**Production:**
```
DEBUG=false
```

**When Enabled:**
- Auto-reload on code changes
- Detailed error messages
- Swagger UI available

**Default:** true

---

### CORS Configuration

#### `ALLOWED_ORIGINS`
Comma-separated list of allowed frontend origins

**Format:**
```
http://localhost:3000,http://localhost:5173,https://example.com
```

**Development:**
```
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Production:**
```
ALLOWED_ORIGINS=https://app.bloodmatch.com,https://www.bloodmatch.com
```

**Security Notes:**
- Never use `*` in production
- List specific domains only
- Include protocol (http/https)

**Default:** "http://localhost:3000,http://localhost:5173"

---

### Optional: SendGrid

#### `SENDGRID_API_KEY`
API key for SendGrid email service

**Where to Get:**
1. Create account at https://sendgrid.com
2. Go to Settings > API Keys
3. Create new API key

**Format:**
```
SENDGRID_API_KEY=SG.abcdefghijklmnopqrstuvwxyz1234567890
```

**Usage:** Email notifications (not yet implemented)

**Required:** No (optional for future email features)

---

## Frontend Configuration

### Environment Variables (`.env.local`)

#### `VITE_API_BASE_URL`
Backend API base URL

**Development:**
```
VITE_API_BASE_URL=http://localhost:8000
```

**Production:**
```
VITE_API_BASE_URL=https://api.bloodmatch.com
```

**Default:** `/api` (uses relative path)

---

#### `VITE_GOOGLE_MAPS_API_KEY`
Google Maps API key for frontend

**Note:** Same as backend `GOOGLE_MAPS_API_KEY`

**Example:**
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyD_mK6TbKwuArx_wZDPm3V1abc123def456
```

**Required:** Yes (for map features)

---

## Configuration by Environment

### Development Environment

```env
# Backend
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/blood_donor
JWT_SECRET=dev-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
TWILIO_ACCOUNT_SID=your-test-sid
TWILIO_AUTH_TOKEN=your-test-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155552368
GOOGLE_MAPS_API_KEY=your-dev-key
SERVER_HOST=localhost
SERVER_PORT=8000
DEBUG=true
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Docker Environment

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/blood_donor
JWT_SECRET=change-this-to-random-string
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155552368
GOOGLE_MAPS_API_KEY=your-key
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
DEBUG=false
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Production Environment

```env
DATABASE_URL=postgresql://prod_user:strong_password@prod-db.aws.com:5432/blood_donor_prod
JWT_SECRET=generate-random-64-char-string
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
TWILIO_ACCOUNT_SID=your-production-sid
TWILIO_AUTH_TOKEN=your-production-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+your-prod-number
GOOGLE_MAPS_API_KEY=your-production-key
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
DEBUG=false
ALLOWED_ORIGINS=https://bloodmatch.com,https://www.bloodmatch.com,https://api.bloodmatch.com
```

---

## Generating Secure Values

### JWT Secret
```bash
# Linux/Mac
openssl rand -hex 32

# Windows (PowerShell)
[System.Convert]::ToBase64String((Get-Random -InputObject (0..255) -Count 32))
```

### Database Password
```bash
# Linux/Mac
openssl rand -base64 32

# Windows (PowerShell)
[System.Convert]::ToBase64String((Get-Random -InputObject (0..255) -Count 24))
```

---

## Validation

### Test Database Connection
```bash
psql postgresql://user:password@localhost:5432/blood_donor -c "SELECT 1;"
```

### Test Twilio Connection
```bash
# Using Python
from twilio.rest import Client
client = Client("SID", "TOKEN")
account = client.api.accounts.list()
```

### Test Google Maps API
```bash
curl "https://maps.googleapis.com/maps/api/geocode/json?address=Delhi&key=YOUR_KEY"
```

---

## Common Issues & Solutions

### Database Connection Failed
- Check PostgreSQL is running
- Verify DATABASE_URL format
- Ensure database exists
- Check username/password

### WhatsApp Not Sending
- Verify TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN
- Check sandbox is set up
- Verify number format includes country code
- Check account has credit

### Maps Not Loading
- Verify GOOGLE_MAPS_API_KEY is correct
- Check APIs are enabled in Google Cloud
- Verify API key restrictions
- Check CORS configuration

### Port Already in Use
- Change SERVER_PORT
- Kill process using port: `lsof -i :8000`
- Or use different port: `SERVER_PORT=8001`

---

## Security Best Practices

1. **Never commit .env to git**
   - Add `.env` to `.gitignore`
   - Use `.env.example` as template

2. **Use strong secrets**
   - Minimum 32 characters for JWT_SECRET
   - Unique per environment
   - Generated randomly

3. **Rotate secrets regularly**
   - Change JWT_SECRET periodically
   - Rotate API keys
   - Update database passwords

4. **Restrict API keys**
   - Google Maps: restrict to domain
   - Twilio: use production credentials only
   - API endpoints: require authentication

5. **Environment isolation**
   - Never mix dev/prod credentials
   - Use separate Twilio/Google accounts
   - Isolated databases per environment

---

## References

- [Twilio Documentation](https://www.twilio.com/docs)
- [Google Maps Platform](https://developers.google.com/maps)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
- [JWT.io](https://jwt.io)
