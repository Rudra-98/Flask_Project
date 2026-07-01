# 🎬 5-Minute Video Walkthrough (Follow Along!)

Follow these exact steps. No deviations needed!

---

## ⏱️ Part 1: Create Neon Account (2 min)

### 🔗 Step 1: Open Browser
Go to: **https://neon.tech**

You should see the Neon homepage with "Get Started" button

### 📝 Step 2: Click "Sign Up"
- Choose **"Continue with GitHub"** (easiest)
- If you don't have GitHub, create one (takes 1 min) at github.com

### ✉️ Step 3: Verify Email
- Check your email
- Click the Neon confirmation link
- You should now be in Neon dashboard

### 📦 Step 4: Create Project
Click **"New Project"**
- Project name: `blood-donor`
- Postgres version: 15 (default)
- Region: default is fine
- Click **"Create project"**

### 📋 Step 5: Copy Connection String
You'll see a screen like:
```
Connection string (PostgreSQL):

postgresql://neondb_owner:XXXXXXXXXXX@ep-xxxxx.neon.tech/neondb
```

✅ **Copy this entire string** (should start with "postgresql://")

❌ **Don't lose it!** Paste it somewhere safe

---

## ⏱️ Part 2: Enable PostGIS (1 min)

### 🔧 Step 1: Open SQL Editor
In Neon dashboard:
1. Click your project name
2. Click **"SQL Editor"** (left sidebar)

### 📝 Step 2: Copy-Paste Command
Paste this into the SQL editor:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

### ▶️ Step 3: Execute
Click the **"Execute"** button (green button)

You should see: `Command executed successfully`

✅ **PostGIS is enabled!**

---

## ⏱️ Part 3: Configure Backend (2 min)

### 📂 Step 1: Open Backend Folder
On your laptop:
```powershell
cd c:\Users\Rudra\PycharmProjects\agent_blood\backend
```

### 📄 Step 2: Create .env File
If you don't see `.env` file:
```powershell
copy .env.example .env
```

If you already see `.env` file, skip this step

### 🔑 Step 3: Edit .env
Open the `.env` file in VS Code or Notepad

Find this line:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/blood_donor
```

**Replace the entire line with your Neon connection string:**
```env
DATABASE_URL=postgresql://neondb_owner:XXXXXXXXXXX@ep-xxxxx.neon.tech/neondb
```

✅ **Save the file** (Ctrl+S)

---

## ⏱️ Part 4: Run Backend (2 min)

### ⚙️ Step 1: Install Python Packages
In PowerShell (in backend folder):
```powershell
pip install -r requirements.txt
```

Wait for this to finish (should say "Successfully installed X packages")

### 🗄️ Step 2: Initialize Database
```powershell
python init_db.py
```

Should show:
```
Database initialized successfully!
Tables created...
```

### ▶️ Step 3: Start Backend Server
```powershell
python -m uvicorn app.main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

✅ **Backend is running!** (Keep this window open!)

---

## ⏱️ Part 5: Run Frontend (2 min)

### 🆕 Step 1: Open NEW PowerShell Window
(Keep the backend window running!)

In this new window:
```powershell
cd c:\Users\Rudra\PycharmProjects\agent_blood\frontend
```

### 📦 Step 2: Install Node Packages
```powershell
npm install
```

Should finish in ~2 minutes

### ▶️ Step 3: Start Frontend Server
```powershell
npm run dev
```

You should see:
```
VITE v5.0.0  ready in XXX ms

➜  Local:   http://localhost:5173/
```

✅ **Frontend is running!**

---

## 🧪 Part 6: Test Everything (1 min)

### 📱 Step 1: Open App
Go to: **http://localhost:5173**

You should see the blood donor app homepage!

### 👤 Step 2: Register as Donor
Click **"Become a Donor"**

Fill in:
- Name: `John Doe`
- Phone: `+919876543210`
- Blood Group: `O+`
- City: `Delhi`
- Password: `Test123!`
- Click on map to select location

Click **"Register"**

✅ **You should see success message!**

### 🩸 Step 3: Create Blood Request
Go back (click logo)

Click **"Request Blood"**

Fill in:
- Patient Name: `Jane Smith`
- Hospital: `Max Delhi`
- Blood Group: `O+`
- Urgency: `Urgent`
- Click on map to select location

Click **"Create Request"**

✅ **Should find your donor!**

---

## ✅ Done! You're All Set!

```
✅ Backend: http://localhost:8000 (Running)
✅ Frontend: http://localhost:5173 (Running)
✅ Database: Neon.tech (Cloud)
✅ App: Fully functional
```

---

## 🛑 If Something Goes Wrong

### ❌ "Can't see the app"
1. Is both terminals still running? (Both should show no errors)
2. Check: http://localhost:8000 (should work)
3. Check: http://localhost:5173 (should work)

### ❌ "Backend shows error"
1. Check DATABASE_URL is correct in `.env`
2. Can you reach Neon at neon.tech?
3. Run: `python init_db.py` again

### ❌ "Frontend shows error"
1. Check backend is running (check first terminal)
2. Open browser console (F12) to see error
3. Check CORS settings in backend `.env`

### ❌ "Nothing works"
1. Stop both terminals (Ctrl+C)
2. Start over from Part 4
3. Check CLOUD_SETUP.md for troubleshooting

---

## 📚 Next Steps

### Immediate
- ✅ Register as donor
- ✅ Create blood request
- ✅ Explore features
- ✅ Test with different blood groups

### Optional
- Set up Twilio WhatsApp (CONFIGURATION.md)
- Get Google Maps API key (CONFIGURATION.md)
- Customize app colors/text

### When Ready to Deploy
- See SETUP.md for production deployment
- Or check docker-compose.yml for container setup

---

## 🎉 Congratulations!

Your blood donor matching system is now **fully running** on your laptop with **cloud database**!

No admin password needed! 🎊

**Let's save lives! 🩸❤️**
