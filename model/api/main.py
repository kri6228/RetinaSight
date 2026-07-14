from __future__ import annotations

import sys
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI

# ---------------------------------------------------------------------------
# Path Bootstrap
# ---------------------------------------------------------------------------
# We add the model/src directory to sys.path so flat imports within the ML
# codebase (e.g. `import dataset` inside inference.py) resolve correctly.
MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

# Now we import dependencies after the path is configured
from inference import RetinaSightPredictor
from api.routes import router

# ---------------------------------------------------------------------------
# Lifespan Context Manager
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager to load the ML baseline model once at startup."""
    # Startup: Initialize the RetinaSightPredictor
    try:
        predictor = RetinaSightPredictor()
        app.state.predictor = predictor
    except Exception as exc:
        # If model loading fails, we log it or print a clear message to console
        print(f"CRITICAL: Failed to load RetinaSight model: {exc}", file=sys.stderr)
        raise exc
        
    yield
    
    # Shutdown: Clean up references
    app.state.predictor = None


# ---------------------------------------------------------------------------
# FastAPI Application
# ---------------------------------------------------------------------------
app = FastAPI(
    title="RetinaSight AI Inference Service",
    description="Minimal, clean independent microservice for serving RetinaSight DR predictions.",
    version="1.0.0",
    lifespan=lifespan,
)

# Register routes
app.include_router(router)


@app.get("/", summary="Root Endpoint")
async def root():
    """Minimal root redirect/info endpoint."""
    return {
        "service": "RetinaSight AI Inference Service",
        "documentation": "/docs"
    }
