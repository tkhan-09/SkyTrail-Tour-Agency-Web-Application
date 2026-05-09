from sqlalchemy import Column, Integer, String, Text, Float, Boolean, Date, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Tour(Base):
    __tablename__ = "tours"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(200), nullable=False)
    category = Column(String(100), nullable=True, default="Adventure")  # ← NEW
    price = Column(Float, nullable=False)
    duration_days = Column(Integer, nullable=False)
    image_url = Column(String(500), nullable=True)
    gallery_images = Column(JSON, default=list)
    included_services = Column(JSON, default=list)
    tour_date = Column(Date, nullable=False)
    available_seats = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    bookings = relationship("Booking", back_populates="tour", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="tour", cascade="all, delete-orphan")