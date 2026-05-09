from datetime import date
from ..database import SessionLocal, engine, Base
from ..models.user import User, UserRole
from ..models.tour import Tour
from ..core.security import hash_password

Base.metadata.create_all(bind=engine)

TOURS = [
    {
        "title": "কক্সবাজার সমুদ্র সফর",
        "location": "কক্সবাজার",
        "category": "Beach",
        "description": "বিশ্বের দীর্ঘতম সমুদ্র সৈকতে ৩ দিন ২ রাত। সূর্যাস্তের অপরূপ দৃশ্য উপভোগ করুন।",
        "duration_days": 3,
        "price": 8500.0,
        "available_seats": 20,
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Cox%27s_Bazar_sea_beach.jpg/1280px-Cox%27s_Bazar_sea_beach.jpg",
        "included_services": ["হোটেল", "নাস্তা", "গাইড", "ট্রান্সপোর্ট"],
        "gallery_images": [],
        "tour_date": date(2026, 6, 15),
        "is_active": True,
    },
    {
        "title": "সুন্দরবন ম্যানগ্রোভ অ্যাডভেঞ্চার",
        "location": "সুন্দরবন",
        "category": "Wildlife",
        "description": "রয়েল বেঙ্গল টাইগারের দেশে ২ দিনের বন্য অভিযান।",
        "duration_days": 2,
        "price": 6000.0,
        "available_seats": 15,
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Treesinmangrove.jpg/1280px-Treesinmangrove.jpg",
        "included_services": ["লঞ্চ", "খাবার", "গাইড", "পারমিট"],
        "gallery_images": [],
        "tour_date": date(2026, 6, 20),
        "is_active": True,
    },
    {
        "title": "সাজেক ভ্যালি হিল ট্রিপ",
        "location": "সাজেক, রাঙামাটি",
        "category": "Adventure",
        "description": "মেঘের রাজ্যে ২ দিন ১ রাত। পাহাড়ের চূড়া থেকে সূর্যোদয়।",
        "duration_days": 2,
        "price": 7200.0,
        "available_seats": 12,
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Sajek_Valley.jpg/1280px-Sajek_Valley.jpg",
        "included_services": ["রিসোর্ট", "যানবাহন", "গাইড"],
        "gallery_images": [],
        "tour_date": date(2026, 7, 1),
        "is_active": True,
    },
    {
        "title": "বান্দরবান নীলগিরি ট্যুর",
        "location": "বান্দরবান",
        "category": "Mountain",
        "description": "নীলগিরি পাহাড়ে ৩ দিন ২ রাতের অ্যাডভেঞ্চার।",
        "duration_days": 3,
        "price": 9500.0,
        "available_seats": 10,
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Nilgiri_hill_bandarban.jpg/1280px-Nilgiri_hill_bandarban.jpg",
        "included_services": ["হোটেল", "গাইড", "ট্রান্সপোর্ট"],
        "gallery_images": [],
        "tour_date": date(2026, 7, 10),
        "is_active": True,
    },
    {
        "title": "রাতারগুল জলাবন ভ্রমণ",
        "location": "সিলেট",
        "category": "Wildlife",
        "description": "বাংলাদেশের একমাত্র মিঠা পানির জলাবনে নৌকা ভ্রমণ।",
        "duration_days": 1,
        "price": 2500.0,
        "available_seats": 25,
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Ratargul_Swamp_Forest.jpg/1280px-Ratargul_Swamp_Forest.jpg",
        "included_services": ["নৌকা", "গাইড"],
        "gallery_images": [],
        "tour_date": date(2026, 7, 20),
        "is_active": True,
    },
]

def seed():
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.email == "admin@skytrail.com").first():
            admin = User(
                name="Admin",
                email="admin@skytrail.com",
                hashed_password=hash_password("admin123"),
                role=UserRole.admin,
            )
            db.add(admin)

        if not db.query(User).filter(User.email == "user@skytrail.com").first():
            test_user = User(
                name="Test User",
                email="user@skytrail.com",
                hashed_password=hash_password("user1234"),
                role=UserRole.user,
            )
            db.add(test_user)

        if db.query(Tour).count() == 0:
            for t in TOURS:
                db.add(Tour(**t))
        else:
            # Already seeded — just update category
            category_map = {t["title"]: t["category"] for t in TOURS}
            for tour in db.query(Tour).all():
                if tour.title in category_map:
                    tour.category = category_map[tour.title]

        db.commit()
        print("✓ Demo data seeded successfully!")
        print("  Admin → admin@skytrail.com / admin123")
        print("  User  → user@skytrail.com / user1234")
    except Exception as e:
        db.rollback()
        print(f"✗ Seed failed: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()