from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()


class DashboardStock(Base):
    __tablename__ = "dashboard_stocks"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=True)
    added_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
