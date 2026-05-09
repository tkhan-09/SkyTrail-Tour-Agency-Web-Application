"""
Demo data seed — run with:
  python -m app.seed.demo_data
"""
from ..database import SessionLocal, engine, Base
from ..models.user import User
from ..models.tour import Tour
from ..core.security import get_password_hash

Base.metadata.create_all(bind=engine)


TOURS = [
    {
        "title": "কক্সবাজার সমুদ্র সফর",
        "destination": "কক্সবাজার",
        "description": "বিশ্বের দীর্ঘতম সমুদ্র সৈকতে ৩ দিন ২ রাত।",
        "duration_days": 3,
        "price": 8500.0,
        "max_people": 20,
        "image_url": "https://example.com/cox.jpg",
        "includes": "হোটেল, নাস্তা, গাইড",
        "is_active": True,
    },
    {
        "title": "সুন্দরবন ম্যানগ্রোভ অ্যাডভেঞ্চার",
        "destination": "সুন্দরবন",
        "description": "রয়েল বেঙ্গল টাইগারের দেশে ২ দিনের বন্য অভিযান।",
        "duration_days": 2,
        "price": 6000.0,
        "max_people": 15,
        "image_url": "https://example.com/sundarbans.jpg",
        "includes": "লঞ্চ, খাবার, গাইড, পারমিট",
        "is_active": True,
    },
    {
        "title": "সাজেক ভ্যালি হিল ট্রিপ",
        "destination": "সাজেক, রাঙামাটি",
        "description": "মেঘের রাজ্যে ২ দিন ১ রাত। পাহাড়ের চূড়া থেকে সূর্যোদয়।",
        "duration_days": 2,
        "price": 7200.0,
        "max_people": 12,
        "image_url": "https://example.com/sajek.jpg",
        "includes": "রিসোর্ট, যানবাহন, গাইড",
        "is_active": True,
    },
    {
        "title": "বান্দরবান নীলগিরি ট্যুর",
        "destination": "বান্দরবান",
        "description": "নীলগিরি পাহাড়ে ৩ দিন ২ রাতের অ্যাডভেঞ্চার।",
        "duration_days": 3,
        "price": 9500.0,
        "max_people": 10,
        "image_url": "https://example.com/nilgiri.jpg",
        "includes": "হোটেল, গাইড, ট্রান্সপোর্ট",
        "is_active": True,
    },
    {
        "title": "রাতারগুল জলাবন ভ্রমণ",
        "destination": "সিলেট",
        "description": "বাংলাদেশের একমাত্র মিঠা পানির জলাবনে নৌকা ভ্রমণ।",
        "duration_days": 1,
        "price": 2500.0,
        "max_people": 25,
        "image_url": "https://example.com/ratargul.jpg",
        "includes": "নৌকা, গাইড",
        "is_active": True,
    },
]


def seed():
    db = SessionLocal()
    try:
        # Admin user
        if not db.query(User).filter(User.email == "admin@tourbd.com").first():
            admin = User(
                name="Admin",
                email="admin@tourbd.com",
                hashed_password=get_password_hash("admin123"),
                role="admin",
                is_active=True,
            )
            db.add(admin)

        # Test user
        if not db.query(User).filter(User.email == "user@tourbd.com").first():
            test_user = User(
                name="Test User",
                email="user@tourbd.com",
                hashed_password=get_password_hash("user1234"),
                role="user",
                is_active=True,
            )
            db.add(test_user)

        # Tours
        if db.query(Tour).count() == 0:
            for t in TOURS:
                db.add(Tour(**t))

        db.commit()
        print("✓ Demo data seeded successfully")
    except Exception as e:
        db.rollback()
        print(f"✗ Seed failed: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
