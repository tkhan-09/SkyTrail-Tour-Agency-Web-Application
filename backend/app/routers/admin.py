from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.tour import Tour
from app.models.booking import Booking
from app.models.user import User
from app.core.deps import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    total_tours    = db.query(Tour).filter(Tour.is_active == True).count()
    total_bookings = db.query(Booking).count()
    pending        = db.query(Booking).filter(Booking.status == "pending").count()
    total_users    = db.query(User).count()
    return {
        "tours":    total_tours,
        "bookings": total_bookings,
        "pending":  pending,
        "users":    total_users,
    }


@router.get("/users")
def get_users(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    users = db.query(User).order_by(User.id).all()
    result = []
    for u in users:
        booking_count = db.query(Booking).filter(Booking.user_id == u.id).count()
        result.append({
            "id":             u.id,
            "name":           u.name,
            "email":          u.email,
            "role":           u.role.value if hasattr(u.role, "value") else u.role,
            "created_at":     str(u.created_at),
            "bookings_count": booking_count,
        })
    return result


@router.get("/bookings")
def get_all_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    bookings = db.query(Booking).order_by(Booking.id.desc()).all()
    result = []
    for b in bookings:
        user = db.query(User).filter(User.id == b.user_id).first()
        tour = db.query(Tour).filter(Tour.id == b.tour_id).first()
        result.append({
            "id":             b.id,
            "user_name":      user.name if user else "Unknown",
            "user_email":     user.email if user else "",
            "tour_title":     tour.title if tour else "Unknown",
            "persons":        b.num_people,
            "total_price":    b.total_price,
            "payment_status": b.payment_method or "unpaid",
            "status":         b.status.value if hasattr(b.status, "value") else b.status,
            "created_at":     str(b.created_at)[:10],
        })
    return result