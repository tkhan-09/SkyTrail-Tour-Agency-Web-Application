"""
app/database.py
───────────────
SQLAlchemy database connection setup।
এখানে engine, session factory এবং Base class তৈরি হয়।

Usage:
    from app.database import get_db, Base

    # FastAPI dependency injection এ:
    def some_endpoint(db: Session = Depends(get_db)):
        ...

    # Model তৈরিতে:
    class MyModel(Base):
        __tablename__ = "my_table"
        ...
"""

from sqlalchemy import create_engine, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

from app.config import settings


# ── Engine ─────────────────────────────────────────────────────────────────
# connect_args: PostgreSQL এর জন্য দরকার নেই, কিন্তু SQLite এ check_same_thread লাগে
engine = create_engine(
    settings.DATABASE_URL,
    # Connection pool settings (production tuning)
    pool_pre_ping=True,        # Connection আগে alive কিনা check করে
    pool_size=10,              # Pool এ maximum 10 connection
    max_overflow=20,           # Extra 20 connection overflow হলে
    pool_recycle=3600,         # 1 ঘণ্টা পর connection recycle করে (stale connection avoid)
    echo=not settings.is_production,  # Development এ SQL log দেখাবে
)


# ── Session Factory ─────────────────────────────────────────────────────────
# autocommit=False: প্রতিটা transaction manually commit করতে হবে
# autoflush=False: explicit flush ছাড়া DB তে write হবে না
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# ── Declarative Base ────────────────────────────────────────────────────────
# সব SQLAlchemy model এই Base থেকে inherit করবে
Base = declarative_base()


# ── Dependency: FastAPI এ DB Session Inject করার জন্য ─────────────────────
def get_db():
    """
    FastAPI dependency — প্রতিটা request এর জন্য একটা DB session তৈরি করে,
    request শেষে automatically close করে দেয়।

    Usage:
        @router.get("/items")
        def get_items(db: Session = Depends(get_db)):
            return db.query(Item).all()
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── Helper: সব table create করে (Alembic ছাড়া quick dev setup এর জন্য) ────
def create_tables():
    """
    Development এ quick start এর জন্য।
    Production এ Alembic migrations use করো।
    """
    Base.metadata.create_all(bind=engine)
