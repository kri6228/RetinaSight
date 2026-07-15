from __future__ import annotations

import io
from fastapi import APIRouter, File, UploadFile, HTTPException, Request
from PIL import Image, UnidentifiedImageError

from api.schemas import PredictionResponse
from api.services import run_prediction_pipeline
from inference import RetinaSightPredictor

router = APIRouter()

SUPPORTED_MIME_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/bmp",
    "image/webp"
}


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Predict DR Severity and generate Grad-CAM overlay",
    description=(
        "Accepts a raw retinal fundus image, validates integrity and format, "
        "preprocesses, runs neural inference, computes Grad-CAM heatmaps, "
        "and returns prediction details along with base64 encoded PNG visuals."
    )
)
async def predict(request: Request, image: UploadFile = File(...)) -> Any:
    # 1. Validate predictor state is loaded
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
        pil_image.verify()
        
        # Reopen for reading after validation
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

    # 5. Run the predictive pipeline and Grad-CAM generation
    try:
        results = run_prediction_pipeline(predictor, pil_image)
        return results
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during prediction and explainability generation: {str(exc)}"
        )
