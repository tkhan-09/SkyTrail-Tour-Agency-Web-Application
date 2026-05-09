from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class BookingCreate(BaseModel):
    tour_id: int
    num_persons: int
    contact_name: str
    contact_phone: str
    contact_email: str


class BookingStatusUpdate(BaseModel):
    status: str


class BookingOut(BaseModel):
    id: int
    user_id: int
    tour_id: int
    num_persons: int
    contact_name: str
    contact_phone: str
    contact_email: str
    total_price: float
    status: str
    created_at: Optional[datetime] = None
    # Extra fields joined in router (not in DB column, set manually)
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    tour_title: Optional[str] = None

    class Config:
        from_attributes = True