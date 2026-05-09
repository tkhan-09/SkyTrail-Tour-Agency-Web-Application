from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.tour import Tour
from ..schemas.tour import TourCreate, TourUpdate, TourOut
from ..core.deps import get_current_user, require_admin

router = APIRouter(prefix="/tours", tags=["tours"])


@router.get("/", response_model=List[TourOut])
def get_all_tours(
    skip: int = 0,
    limit: int = 20,
    location: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Tour).filter(Tour.is_active == True)
    if location:
        query = query.filter(Tour.location.ilike(f"%{location}%"))
    if min_price is not None:
        query = query.filter(Tour.price >= min_price)
    if max_price is not None:
        query = query.filter(Tour.price <= max_price)
    return query.offset(skip).limit(limit).all()


@router.get("/{tour_id}", response_model=TourOut)
def get_tour(tour_id: int, db: Session = Depends(get_db)):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    return tour


@router.post("/", response_model=TourOut, status_code=201)
def create_tour(
    tour_in: TourCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    tour = Tour(**tour_in.dict())
    db.add(tour)
    db.commit()
    db.refresh(tour)
    return tour


@router.put("/{tour_id}", response_model=TourOut)
def update_tour(
    tour_id: int,
    tour_in: TourUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    for key, value in tour_in.dict(exclude_unset=True).items():
        setattr(tour, key, value)
    db.commit()
    db.refresh(tour)
    return tour


@router.delete("/{tour_id}", status_code=204)
def delete_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    db.delete(tour)
    db.commit()