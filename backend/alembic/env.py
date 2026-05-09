import sys
import os
from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

# ── Path fix: backend/ folder কে sys.path এ যোগ করো ────────────────────────
# যাতে `from app.xxx import xxx` কাজ করে
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# ── App imports ───────────────────────────────────────────────────────────────
from app.config import settings
from app.database import Base

# সব models import করতে হবে — না করলে autogenerate কাজ করবে না
from app.models import user, tour, booking, review   # noqa: F401
from app.models.contact import ContactMessage         # noqa: F401

# ── Alembic Config ────────────────────────────────────────────────────────────
config = context.config

# alembic.ini এর sqlalchemy.url override করো settings থেকে
# এতে আলাদা করে alembic.ini তে DB URL লিখতে হবে না
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

# Logging setup
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# ── Target Metadata ───────────────────────────────────────────────────────────
target_metadata = Base.metadata


# ── Offline mode ──────────────────────────────────────────────────────────────
def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


# ── Online mode ───────────────────────────────────────────────────────────────
def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()