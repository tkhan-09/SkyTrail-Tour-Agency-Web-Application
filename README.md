# 🌍 SkyTrail — Tour Agency Web App
 
A full-stack tour booking platform for Bangladesh travel packages.
 
## Why This Project?
SkyTrail makes it easy for travelers to discover, book, and pay for tour packages online — and gives agencies a simple admin panel to manage everything.
 
## What You Can Do
- 🔍 Browse & filter tour packages by location, price, and duration
- 📋 Book tours and submit bKash payment
- ⭐ Leave reviews and ratings
- 👑 Admin panel to manage tours, bookings, and users
## Tech Stack
`FastAPI` `PostgreSQL` `React` `Tailwind CSS` `JWT Auth`
 
## Quick Start
 
```bash
# Backend
cd backend
pip install -r requirements.txt
alembic upgrade head
python -m app.seed.demo_data
uvicorn app.main:app --reload
 
# Frontend
cd frontend
npm install
npm run dev
```
