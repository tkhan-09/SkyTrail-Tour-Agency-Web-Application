from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.core.deps import get_current_user
from app.models.review import Review
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewOut

router = APIRouter(prefix="/reviews", tags=["reviews"])

@router.get("/tour/{tour_id}", response_model=List[ReviewOut])
def get_tour_reviews(tour_id: int, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.tour_id == tour_id).order_by(Review.id.desc()).all()
    result = []
    for r in reviews:
        user = db.query(User).filter(User.id == r.user_id).first()
        out = ReviewOut(
            id=r.id, tour_id=r.tour_id, rating=r.rating,
            comment=r.comment, user_id=r.user_id,
            user_name=user.name if user else "Anonymous",
            created_at=r.created_at,
        )
        result.append(out)
    return result

@router.post("/", response_model=ReviewOut)
def create_review(
    payload: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.query(Review).filter(
        Review.tour_id == payload.tour_id,
        Review.user_id == current_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this tour.")
    review = Review(
        tour_id=payload.tour_id,
        user_id=current_user.id,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    review.user_name = current_user.name
    return review
