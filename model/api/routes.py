from __future__ import annotations

import io
from typing import Any
from fastapi import APIRouter, File, UploadFile, HTTPException, Request
from PIL import Image, UnidentifiedImageError

# Note: src will be added to sys.path in main.py, so these top-level imports will work.
from preprocessing import preprocess_image
from inference import RetinaSightPredictor
from api.schemas import HealthResponse, PredictionResponse

router = APIRouter()

SUPPORTED_MIME_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/bmp",
    "image/webp"
}


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Get Service Health Status",
    description="Returns whether the RetinaSight service is healthy and the ML baseline model is loaded successfully."
)
async def health(request: Request) -> Any:
    predictor: RetinaSightPredictor | None = getattr(request.app.state, "predictor", None)
    
    if predictor is None or predictor.model is None:
        return HealthResponse(
            status="unhealthy",
            model_loaded=False,
            model_version="unknown"
        )
        
    model_version = predictor.checkpoint_path.name
    return HealthResponse(
        status="healthy",
        model_loaded=True,
        model_version=model_version
    )


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Predict DR Severity from Retinal Image",
    description=(
        "Accepts a raw retinal fundus image, validates it, "
        "applies Phase 1 preprocessing (Bell crop, resizing, and CLAHE), "
        "and runs inference using the loaded baseline model."
    )
)
async def predict(request: Request, image: UploadFile = File(...)) -> Any:
    # 1. Validate predictor is initialized
    predictor: RetinaSightPredictor | None = getattr(request.app.state, "predictor", None)
    if predictor is None or predictor.model is None:
        raise HTTPException(
            status_code=503,
            detail="Inference model is currently unavailable or failed to load."
        )

    # 2. Validate MIME type
    if image.content_type not in SUPPORTED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported image type: {image.content_type}. "
                f"Supported types are: {', '.join(sorted(SUPPORTED_MIME_TYPES))}"
            )
        )

    # 3. Read uploaded image bytes
    try:
        image_bytes = await image.read()
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Failed to read the uploaded file."
        ) from exc

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    # 4. Open image using PIL to validate integrity
    try:
        pil_image = Image.open(io.BytesIO(image_bytes))
        pil_image.verify()  # Verify image integrity (e.g. check for corruption)
        
        # PIL.Image.verify() closes the file pointer, so we must reopen for actual reading
        pil_image = Image.open(io.BytesIO(image_bytes))
    except (UnidentifiedImageError, SyntaxError, ValueError) as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image format. Please upload a valid image file."
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Failed to decode the uploaded image."
        ) from exc

    # 5. Preprocess the image using Phase 1 pipeline
    try:
        # Preprocessing accepts PIL.Image.Image and returns a PIL.Image.Image of size 224x224
        preprocessed_image = preprocess_image(pil_image)
    except Exception as exc:
        # Avoid leaking traceback, but log or raise clean error
        raise HTTPException(
            status_code=422,
            detail="Failed to preprocess the retinal image."
        ) from exc

    # 6. Run model prediction
    try:
        result = predictor.predict(preprocessed_image)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="An error occurred during model inference."
        ) from exc

    # 7. Formulate response
    model_version = predictor.checkpoint_path.name
    return PredictionResponse(
        predicted_class=result["predicted_class_index"],
        prediction=result["predicted_class_name"],
        confidence=result["confidence"],
        probabilities=result["probabilities"],
        model_version=model_version
    )
