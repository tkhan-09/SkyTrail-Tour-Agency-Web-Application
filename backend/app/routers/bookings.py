from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models.booking import Booking
from ..models.tour import Tour
from ..models.user import User
from ..schemas.booking import BookingCreate, BookingOut, BookingStatusUpdate
from ..core.deps import get_current_user, require_admin

router = APIRouter(prefix="/bookings", tags=["bookings"])


def _enrich(booking: Booking, db: Session) -> BookingOut:
    """Attach user_name, user_email, tour_title to a booking."""
    out = BookingOut.model_validate(booking)
    user = db.query(User).filter(User.id == booking.user_id).first()
    tour = db.query(Tour).filter(Tour.id == booking.tour_id).first()
    if user:
        out.user_name = user.name
        out.user_email = user.email
    if tour:
        out.tour_title = tour.title
    return out


@router.post("/", response_model=BookingOut, status_code=201)
def create_booking(
    booking_in: BookingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    tour = db.query(Tour).filter(Tour.id == booking_in.tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if not tour.is_active:
        raise HTTPException(status_code=400, detail="Tour is not available")
    if tour.available_seats < booking_in.num_persons:
        raise HTTPException(status_code=400, detail="Not enough seats available")

    booking = Booking(
        user_id=current_user.id,
        tour_id=booking_in.tour_id,
        num_persons=booking_in.num_persons,
        contact_name=booking_in.contact_name,
        contact_phone=booking_in.contact_phone,
        contact_email=booking_in.contact_email,
        total_price=tour.price * booking_in.num_persons,
        status="pending",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return _enrich(booking, db)


@router.get("/my", response_model=List[BookingOut])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    bookings = (
        db.query(Booking)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [_enrich(b, db) for b in bookings]


@router.get("/", response_model=List[BookingOut])
def get_all_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    bookings = db.query(Booking).order_by(Booking.created_at.desc()).all()
    return [_enrich(b, db) for b in bookings]


@router.patch("/{booking_id}/status", response_model=BookingOut)
def update_booking_status(
    booking_id: int,
    status_in: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking.status = status_in.status
    db.commit()
    db.refresh(booking)
    return _enrich(booking, db)


@router.delete("/{booking_id}", status_code=204)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id,
    ).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status == "confirmed":
        raise HTTPException(status_code=400, detail="Cannot cancel a confirmed booking")
    db.delete(booking)
    db.commit()