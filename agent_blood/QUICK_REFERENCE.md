# ⚡ Quick Reference Card

## 🎯 Your Setup at a Glance

```
NO ADMIN NEEDED ✅
- Python: Already installed ✅
- Node.js: Already installed ✅
- Database: Cloud (Neon.tech) ✅
- Installation: NO downloads needed ✅
```

---

## 📋 Checklist (Do These Steps)

### Step 1: Neon Database (2 min)
```
☐ Go to https://neon.tech
☐ Sign up with GitHub
☐ Create project named "blood-donor"
☐ Copy connection string
☐ Run SQL: CREATE EXTENSION IF NOT EXISTS postgis;
```

### Step 2: Backend Configuration (2 min)
```
☐ Edit backend/.env
☐ Paste Neon connection string as DATABASE_URL
☐ Save .env
```

### Step 3: Start Backend (3 min)
```
☐ cd backend
☐ pip install -r requirements.txt
☐ python init_db.py
☐ python -m uvicorn app.main:app --reload
✓ Should show: "Uvicorn running on http://127.0.0.1:8000"
```

### Step 4: Start Frontend (2 min)
```
☐ Open NEW PowerShell
☐ cd frontend
☐ npm install
☐ npm run dev
✓ Should show: "Local: http://localhost:5173"
```

### Step 5: Test (1 min)
```
☐ Open http://localhost:5173
☐ Click "Become a Donor"
☐ Fill & submit form
✓ Should succeed!
```

---

## 🔗 URLs to Keep Open

| What | URL |
|------|-----|
| **App** | http://localhost:5173 |
| **Backend API** | http://localhost:8000 |
| **API Docs** | http://localhost:8000/docs |
| **Neon Database** | https://neon.tech |

---

## 📚 Documentation Files

| File | Purpose | Read When |
|------|---------|-----------|
| **WALKTHROUGH.md** | Video-style guide | First time setup |
| **CLOUD_SETUP.md** | Detailed guide | Need more details |
| **QUICKSTART.md** | Both approaches | Reference |
| **API_REFERENCE.md** | API endpoints | Building features |
| **TROUBLESHOOTING.md** | Common issues | Something breaks |

---

## 🚨 Common Issues & Fixes

| Problem | Solution |
|---------|----------|
| **"Can't connect to DB"** | Check DATABASE_URL in .env, verify Neon is up |
| **"PostGIS not found"** | Run `CREATE EXTENSION postgis;` in Neon |
| **"pip install failed"** | Try: `pip config set global.index-url https://pypi.org/simple/` |
| **"npm install failed"** | Try: `npm config set registry https://registry.npmjs.org/` |
| **"App not loading"** | Check both terminals are running, see TROUBLESHOOTING.md |

---

## 💾 Important Passwords/Keys (Save Somewhere Safe!)

```
Neon Connection String:
postgresql://___@___.neon.tech/___

(Copy from Neon dashboard)
```

---

## ⏱️ Estimated Time

| Step | Time |
|------|------|
| Neon setup | 2 min |
| Backend config | 2 min |
| Backend start | 3 min |
| Frontend start | 2 min |
| Testing | 1 min |
| **TOTAL** | **10 min** |

---

## ✅ What You'll Have Running

```
✅ Backend:  http://localhost:8000 (FastAPI)
✅ Frontend: http://localhost:5173 (React)
✅ Database: Neon.tech cloud (PostgreSQL + PostGIS)
✅ Features: Donor registration, blood matching, request creation
```

---

## 🎯 Next Actions After Setup

1. **Immediate:**
   - Register as donor
   - Create blood request
   - Verify matching works

2. **Optional:**
   - Set up Twilio for WhatsApp
   - Get Google Maps API key
   - Customize app colors

3. **When Ready:**
   - Deploy to cloud
   - Share with others
   - Collect feedback

---

## 📞 Need Help?

1. Check TROUBLESHOOTING.md
2. Check terminal output for error messages
3. Try restarting (Ctrl+C, then restart)
4. Read related documentation file

---

**You're all set! Start at WALKTHROUGH.md and follow exactly. ✨**
