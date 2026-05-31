"""Quote service: encapsulates data fetching logic (yfinance + Yahoo fallback)."""
from typing import Any, Dict, List
import datetime
import requests

try:
    import yfinance as yf
    HAS_YFINANCE = True
except Exception:
    HAS_YFINANCE = False


def _normalize_code(code: str) -> str:
    code = code.strip().upper()
    if "." in code:
        return code
    return f"{code}.TW"


def _query_yahoo(symbols: List[str]) -> Dict[str, Any]:
    """使用 Yahoo Finance 匿名 JSON API 取得報價資料（回退）。"""
    url = "https://query1.finance.yahoo.com/v7/finance/quote"
    try:
        r = requests.get(url, params={"symbols": ",".join(symbols)}, timeout=8)
        r.raise_for_status()
        data = r.json()
        results = data.get("quoteResponse", {}).get("result", [])
        return {item.get("symbol"): item for item in results}
    except Exception:
        return {}


def _get_price_yfinance(symbol: str) -> Dict[str, Any]:
    """使用 yfinance 取得最近一個交易日的 OHLCV，以及嘗試抓公司名稱。"""
    t = yf.Ticker(symbol)

    name = None
    try:
        info = None
        if hasattr(t, "get_info"):
            info = t.get_info()
        else:
            info = getattr(t, "info", None)
        if info:
            name = info.get("shortName") or info.get("longName") or info.get("name")
    except Exception:
        name = None

    hist = t.history(period="1d")
    if hist.empty:
        raise ValueError("no data from yfinance")
    last = hist.iloc[-1]
    ts = hist.index[-1]
    return {
        "symbol": symbol,
        "name": name,
        "open": float(last.get("Open")) if last.get("Open") is not None else None,
        "high": float(last.get("High")) if last.get("High") is not None else None,
        "low": float(last.get("Low")) if last.get("Low") is not None else None,
        "close": float(last.get("Close")) if last.get("Close") is not None else None,
        "volume": int(last.get("Volume")) if "Volume" in last else None,
        "timestamp": ts.isoformat(),
    }


def get_index() -> Dict[str, Any]:
    """取得大盤指數（^TWII）。"""
    symbol = "^TWII"
    try:
        if HAS_YFINANCE:
            payload = _get_price_yfinance(symbol)
            payload["source"] = "yfinance"
            return payload

        data = _query_yahoo([symbol]).get(symbol)
        if not data:
            raise Exception("no data from fallback API")
        ts = None
        if data.get("regularMarketTime"):
            ts = datetime.datetime.fromtimestamp(int(data.get("regularMarketTime"))).isoformat()
        return {
            "symbol": symbol,
            "price": data.get("regularMarketPrice"),
            "previousClose": data.get("regularMarketPreviousClose"),
            "timestamp": ts,
            "source": "yahoo",
        }
    except Exception:
        raise


def get_quote(code: str) -> Dict[str, Any]:
    """以股票代號回傳最新報價（例如 2330 或 2330.TW）。"""
    symbol = _normalize_code(code)
    try:
        if HAS_YFINANCE:
            payload = _get_price_yfinance(symbol)
            payload["source"] = "yfinance"
            return payload

        data = _query_yahoo([symbol]).get(symbol)
        if not data:
            # 使用 KeyError 表示找不到該股票資料，controller 會轉為 404
            raise KeyError("no data for symbol")
        ts = None
        if data.get("regularMarketTime"):
            ts = datetime.datetime.fromtimestamp(int(data.get("regularMarketTime"))).isoformat()
        return {
            "symbol": symbol,
            "name": data.get("shortName") or data.get("longName"),
            "price": data.get("regularMarketPrice"),
            "open": data.get("regularMarketOpen"),
            "high": data.get("regularMarketDayHigh"),
            "low": data.get("regularMarketDayLow"),
            "previousClose": data.get("regularMarketPreviousClose"),
            "volume": data.get("regularMarketVolume"),
            "timestamp": ts,
            "source": "yahoo",
        }
    except KeyError:
        raise
    except Exception:
        raise
