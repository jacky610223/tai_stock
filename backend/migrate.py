"""Simple migration helper: create tables from SQLAlchemy models.

This is a convenience script for development. For full migration
management use Alembic (configured in backend/alembic/).
"""
import os
import sys
# ensure project root in sys.path so `import backend` works when running this script
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.db import engine
from backend.models import Base


def upgrade():
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    upgrade()
    print("Tables created (if not existing).")
