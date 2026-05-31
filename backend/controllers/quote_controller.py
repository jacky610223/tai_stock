from fastapi import APIRouter, HTTPException
from backend.services.quote_service import get_index, get_quote

router = APIRouter()


@router.get("/index")
def get_index_route():
    try:
        return get_index()
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get("/quote/{code}")
def get_quote_route(code: str):
    try:
        return get_quote(code)
    except KeyError:
        raise HTTPException(status_code=404, detail="no data for symbol")
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))
