import io
import time
import base64
import torch
import numpy as np
from PIL import Image
from typing import Dict, Any

from preprocessing import preprocess_image
from inference import RetinaSightPredictor
import gradcam

def image_to_base64(img: Image.Image) -> str:
    """Encodes a PIL Image into a base64 Data URL string."""
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{img_str}"

def array_to_base64(arr: np.ndarray) -> str:
    """Encodes a NumPy RGB array into a base64 Data URL string."""
    img = Image.fromarray(arr.astype(np.uint8))
    return image_to_base64(img)

def run_prediction_pipeline(
    predictor: RetinaSightPredictor,
    pil_image: Image.Image
) -> Dict[str, Any]:
    """Orchestrates image preprocessing, inference, and Grad-CAM generation.

    Args:
        predictor: Active RetinaSightPredictor state instance.
        pil_image: Raw PIL Image input.

    Returns:
        Dict containing prediction metadata and base64-encoded visual maps.
    """
    start_time = time.time()
    
    # 1. Preprocess raw fundus image
    preprocessed_img = preprocess_image(pil_image)
    
    # 2. Predict disease severity class
    result = predictor.predict(preprocessed_img)
    
    # 3. Generate Grad-CAM heatmaps
    model = predictor.model
    device = predictor.device
    
    # Auto-detect target conv layer
    _, target_layer = gradcam.find_target_layer(model)
    
    # Prepare image tensor matching validation composition transforms
    image_tensor = predictor.transform(preprocessed_img).unsqueeze(0).to(device)
    
    # Run PyTorch autograd trace hooks to generate the heatmap
    predicted_idx = result["predicted_class_index"]
    heatmap, _ = gradcam.generate_gradcam(
        model=model,
        target_layer=target_layer,
        input_image=image_tensor,
        class_idx=predicted_idx,
        device=device
    )
    
    # Render overlay using JET colormapping and linear blending
    overlay = gradcam.overlay_heatmap(preprocessed_img, heatmap)
    
    # 4. Formulate response payload
    processing_time_ms = int((time.time() - start_time) * 1000)
    
    preprocessed_b64 = image_to_base64(preprocessed_img)
    gradcam_b64 = array_to_base64(overlay)
    
    return {
        "predicted_class": result["predicted_class_index"],
        "prediction": result["predicted_class_name"],
        "confidence": result["confidence"],
        "probabilities": result["probabilities"],
        "model_version": predictor.checkpoint_path.name,
        "processing_time_ms": processing_time_ms,
        "preprocessed_image": preprocessed_b64,
        "gradcam_image": gradcam_b64
    }
