from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.controllers.quote_controller import router as quote_router
from backend.controllers.dashboard_controller import router as dashboard_router


app = FastAPI(title="Taiwan Stock Scraper API", version="0.1")

# Allow local frontend dev server (Vite) to access the API during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(quote_router)
app.include_router(dashboard_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
