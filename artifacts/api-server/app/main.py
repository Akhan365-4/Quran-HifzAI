import os
from typing import Dict

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

api_router = APIRouter()


@api_router.get("/healthz")
async def health_check() -> Dict[str, str]:
    """Health check — matches OpenAPI `HealthStatus` (status: string)."""
    return {"status": "ok"}


app = FastAPI(title="Api", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router, prefix="/api")


def main() -> None:
    raw = os.environ.get("PORT")
    if not raw:
        raise RuntimeError(
            "PORT environment variable is required but was not provided.",
        )
    port = int(raw)
    if port <= 0:
        raise RuntimeError(f'Invalid PORT value: "{raw}"')

    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=port,
        log_level="info",
    )


if __name__ == "__main__":
    main()
