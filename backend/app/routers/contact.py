from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

from ..database import get_db
from ..models.contact import ContactMessage
from ..core.deps import get_current_admin

router = APIRouter(prefix="/contact", tags=["Contact"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str


class ContactMessageResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    subject: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ContactAck(BaseModel):
    success: bool
    message: str


# ── Public: Send Message ──────────────────────────────────────────────────────

@router.post("/", response_model=ContactAck, status_code=status.HTTP_201_CREATED)
def send_contact_message(
    payload: ContactMessageCreate,
    db: Session = Depends(get_db),
):
    msg = ContactMessage(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        subject=payload.subject,
        message=payload.message,
    )
    db.add(msg)
    db.commit()
    return ContactAck(
        success=True,
        message="আপনার বার্তা পাঠানো হয়েছে। শীঘ্রই যোগাযোগ করা হবে।",
    )


# ── Admin: View All Messages ──────────────────────────────────────────────────

@router.get("/admin/messages", response_model=List[ContactMessageResponse])
def get_all_messages(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    return (
        db.query(ContactMessage)
        .order_by(ContactMessage.created_at.desc())
        .all()
    )


# ── Admin: Mark as Read ───────────────────────────────────────────────────────

@router.patch("/admin/messages/{msg_id}/read", response_model=ContactMessageResponse)
def mark_as_read(
    msg_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    msg = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    msg.is_read = True
    db.commit()
    db.refresh(msg)
    return msg


# ── Admin: Delete Message ─────────────────────────────────────────────────────

@router.delete("/admin/messages/{msg_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(
    msg_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    msg = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(msg)
    db.commit()