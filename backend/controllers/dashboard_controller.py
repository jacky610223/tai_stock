from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session

from backend.db import SessionLocal, get_db
from backend.models import DashboardStock, Base
from backend.services.quote_service import get_quote

router = APIRouter()


class StockCreate(BaseModel):
    symbol: str


@router.get("/dashboard/stocks", response_model=List[dict])
def list_dashboard_stocks(db: Session = Depends(get_db)):
    items = db.query(DashboardStock).order_by(DashboardStock.added_at.desc()).all()
    results = []
    for it in items:
        try:
            q = get_quote(it.symbol)
        except Exception:
            q = {"symbol": it.symbol, "name": it.name}
        results.append(q)
    return results


@router.post("/dashboard/stocks", status_code=201)
def add_dashboard_stock(payload: StockCreate, db: Session = Depends(get_db)):
    sym = payload.symbol.strip()
    if not sym:
        raise HTTPException(status_code=400, detail="symbol required")
    try:
        quote = get_quote(sym)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))

    symbol = quote.get("symbol")
    name = quote.get("name")

    # check exists
    exists = db.query(DashboardStock).filter(DashboardStock.symbol == symbol).first()
    if exists:
        return quote

    rec = DashboardStock(symbol=symbol, name=name)
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return quote


@router.delete("/dashboard/stocks/{symbol}")
def delete_dashboard_stock(symbol: str, db: Session = Depends(get_db)):
    sym = symbol.strip()
    rec = db.query(DashboardStock).filter(DashboardStock.symbol == sym).first()
    if not rec:
        raise HTTPException(status_code=404, detail="not found")
    db.delete(rec)
    db.commit()
    return {"detail": "deleted"}
