from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


class TourBase(BaseModel):
    title: str
    location: str
    category: Optional[str] = None  # ← NEW
    price: float
    available_seats: int
    duration_days: int
    description: Optional[str] = None
    is_active: Optional[bool] = True
    image_url: Optional[str] = None
    gallery_images: Optional[List[str]] = []
    included_services: Optional[List[str]] = []
    tour_date: Optional[date] = None


class TourCreate(TourBase):
    pass


class TourUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None  # ← NEW
    price: Optional[float] = None
    available_seats: Optional[int] = None
    duration_days: Optional[int] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    image_url: Optional[str] = None
    gallery_images: Optional[List[str]] = None
    included_services: Optional[List[str]] = None
    tour_date: Optional[date] = None


class TourOut(TourBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True