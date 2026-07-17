from __future__ import annotations

import io
from fastapi import APIRouter, File, UploadFile, HTTPException, Request
from PIL import Image, UnidentifiedImageError
import numpy as np
from typing import Any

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

def is_valid_fundus(img: Image.Image) -> tuple[bool, str]:
    try:
        w_orig, h_orig = img.size
        
        # 1. Check aspect ratio and minimum size
        aspect_ratio = max(h_orig, w_orig) / min(h_orig, w_orig)
        if aspect_ratio > 2.0:
            return False, "Image aspect ratio is too distorted for a standard fundus scan."
            
        if h_orig < 100 or w_orig < 100:
            return False, "Image resolution is too low."

        # Convert to numpy array to crop white/black flat borders
        arr_orig = np.array(img.convert("RGB"))
        gray_orig = np.mean(arr_orig, axis=2) # fast grayscale conversion
        
        # Detect active area (non-black, non-white borders)
        # We use a threshold: typical black border is < 18, white border is > 238
        mask = (gray_orig > 18) & (gray_orig < 238)
        
        if mask.any():
            # Get bounding box of mask
            rows = np.any(mask, axis=1)
            cols = np.any(mask, axis=0)
            ymin, ymax = np.where(rows)[0][[0, -1]]
            xmin, xmax = np.where(cols)[0][[0, -1]]
            
            # Crop original array
            arr_cropped = arr_orig[ymin:ymax+1, xmin:xmax+1]
        else:
            arr_cropped = arr_orig

        # Convert cropped back to PIL to resize it safely
        img_cropped = Image.fromarray(arr_cropped)
        img_small = img_cropped.resize((256, 256))
        arr = np.array(img_small.convert("RGB"))
        h, w = 256, 256

        # 2. Check for dark borders (corners of the cropped area should be dark/black)
        corner_h = max(1, int(h * 0.08))
        corner_w = max(1, int(w * 0.08))
        
        tl = arr[0:corner_h, 0:corner_w]
        tr = arr[0:corner_h, w-corner_w:w]
        bl = arr[h-corner_h:h, 0:corner_w]
        br = arr[h-corner_h:h, w-corner_w:w]
        
        corners_avg = (tl.mean() + tr.mean() + bl.mean() + br.mean()) / 4.0
        
        # In a fundus image, corners are black/dark
        if corners_avg > 65.0:
            return False, f"Image corners are too bright (average: {corners_avg:.1f}). A valid fundus image typically has a circular scan with a black/dark background mask."
            
        # 3. Check for the retinal color profile (warm/reddish orange) in the center 50%
        center_h_start, center_h_end = int(h * 0.25), int(h * 0.75)
        center_w_start, center_w_end = int(w * 0.25), int(w * 0.75)
        center = arr[center_h_start:center_h_end, center_w_start:center_w_end]
        
        r_mean = float(center[:, :, 0].mean())
        g_mean = float(center[:, :, 1].mean())
        b_mean = float(center[:, :, 2].mean())
        
        # Real fundus scans are reddish/brownish/warm-toned, so Red must be dominant over Blue
        # We relax this to just require Red > Blue and a minimal Red channel threshold (e.g. 30)
        if r_mean < 30.0:
            return False, f"The image center is too dark to be a valid retinal fundus scan (Red: {r_mean:.1f})."
            
        if r_mean <= b_mean:
            return False, f"Image color profile does not match a retinal fundus scan. Expected warm/reddish hues (Red: {r_mean:.1f} should be greater than Blue: {b_mean:.1f})."
            
        return True, "Valid fundus image."
    except Exception as exc:
        return False, f"Failed to analyze image content: {str(exc)}"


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

    # Validate image content
    is_fundus, message = is_valid_fundus(pil_image)
    if not is_fundus:
        raise HTTPException(
            status_code=400,
            detail=f"Image validation failed: {message}"
        )

    # 5. Run the predictive pipeline and Grad-CAM generation
    try:
        results = run_prediction_pipeline(predictor, pil_image)
        return results
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during prediction and explainability generation: {str(exc)}"
        )


@router.post(
    "/validate",
    summary="Validate if an uploaded image is a valid retinal fundus scan",
    description="Analyzes the visual structure and color profile of the image to ensure it is a valid retinal fundus scan."
)
async def validate(image: UploadFile = File(...)) -> Any:
    # 1. Validate MIME type
    if image.content_type not in SUPPORTED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported image type: {image.content_type}. "
                f"Supported types are: {', '.join(sorted(SUPPORTED_MIME_TYPES))}"
            )
        )

    # 2. Read bytes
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

    # 3. Decode PIL image
    try:
        pil_image = Image.open(io.BytesIO(image_bytes))
        pil_image.verify()
        pil_image = Image.open(io.BytesIO(image_bytes))
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image format. Please upload a valid image file."
        ) from exc

    # 4. Heuristic validation
    is_fundus, message = is_valid_fundus(pil_image)
    return {
        "valid": is_fundus,
        "message": message
    }
