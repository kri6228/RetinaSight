from __future__ import annotations

import sys
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

# Resolve model/src paths so imports from src directory resolve correctly
MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from inference import RetinaSightPredictor
from api.routers.predict import router as predict_router
from api.schemas import HealthResponse

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan manager to instantiate and share the PyTorch predictor state."""
    try:
        predictor = RetinaSightPredictor()
        app.state.predictor = predictor
    except Exception as exc:
        print(f"CRITICAL: Failed to load RetinaSight model: {exc}", file=sys.stderr)
        raise exc
    yield
    app.state.predictor = None


app = FastAPI(
    title="RetinaSight AI Inference Service",
    description="Microservice exposing EfficientNet-B0 inference and Grad-CAM overlays.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend accessibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include predict endpoints router
app.include_router(predict_router)


@app.get("/", summary="Root Endpoint")
async def root():
    """Minimal root redirect/info endpoint."""
    return {
        "service": "RetinaSight AI Inference Service",
        "documentation": "/docs"
    }


@app.get(
    "/health",
    response_model=HealthResponse,
    summary="Get Service Health Status",
    description="Returns whether the RetinaSight service is healthy and the model is loaded successfully."
)
async def health(request: Request):
    """Retrieve service health checking status and version metrics."""
    predictor: RetinaSightPredictor | None = getattr(request.app.state, "predictor", None)
    if predictor is None or predictor.model is None:
        return HealthResponse(
            status="unhealthy",
            model_loaded=False,
            model_version="unknown"
        )
    return HealthResponse(
        status="healthy",
        model_loaded=True,
        model_version=predictor.checkpoint_path.name
    )
