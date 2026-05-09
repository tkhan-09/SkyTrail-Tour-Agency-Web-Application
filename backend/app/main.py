"""
app/main.py
───────────
FastAPI application entry point।
CORS, middleware, এবং সব router এখানে register হয়।

Run:
    uvicorn app.main:app --reload
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routers import auth, tours, bookings, reviews, contact, admin


# ── FastAPI App Instance ─────────────────────────────────────────────────────
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="""
    🌍 **SkyTrail API** — Bangladesh এর tour packages manage করার জন্য।

    ## Features
    - 🔐 JWT Authentication (register, login, role-based access)
    - 🗺️ Tour CRUD (create, list, search, filter)
    - 📋 Booking System (booking create, status update)
    - 💳 Manual bKash Payment tracking
    - ⭐ Review & Rating system
    - 👤 Admin Dashboard API
    """,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


# ── CORS Middleware ──────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(tours.router)
app.include_router(bookings.router)
app.include_router(reviews.router)
app.include_router(contact.router)
app.include_router(admin.router)


# ── Root Endpoint ─────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "message": "SkyTrail API is running! 🌍",
        "version": settings.PROJECT_VERSION,
        "environment": settings.APP_ENV,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return JSONResponse(
        status_code=200,
        content={"status": "healthy", "app": settings.PROJECT_NAME},
    )


# ── Startup / Shutdown Events ─────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    print(f"✅ {settings.PROJECT_NAME} v{settings.PROJECT_VERSION} started.")
    print(f"📌 Environment: {settings.APP_ENV}")
    print(f"📖 API Docs: http://localhost:8000/docs")


@app.on_event("shutdown")
async def on_shutdown():
    print("🛑 Application shutting down...")