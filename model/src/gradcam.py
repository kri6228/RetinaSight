"""Grad-CAM Explainability Module for RetinaSight.

This module provides clean, reusable functions to generate and overlay Grad-CAM 
(Gradient-weighted Class Activation Mapping) visualizations on retinal scans.
It supports both the project's PyTorch-based pipeline and Keras/TensorFlow models.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Union, Tuple, Optional

import cv2
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms

# Reuses the exact ImageNet normalization tokens configured in the project
from dataset import IMAGENET_MEAN, IMAGENET_STD
from inference import RetinaSightPredictor




# Default input image size for the EfficientNet-B0 backbone
IMG_SIZE: int = 224

# Reusable default transform for normalization to prevent duplicate code
DEFAULT_TRANSFORM = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
])


class GradCAMHook:
    """Helper hook class to capture activations and gradients of a PyTorch layer."""

    def __init__(self, target_layer: nn.Module) -> None:
        if target_layer is None:
            raise ValueError("Target layer module cannot be None.")
        self.target_layer = target_layer
        self.activations: Optional[torch.Tensor] = None
        self.gradients: Optional[torch.Tensor] = None

        def forward_hook(module: nn.Module, input_t: Tuple[torch.Tensor, ...], output_t: torch.Tensor) -> None:
            self.activations = output_t
            def backward_hook(grad: torch.Tensor) -> None:
                self.gradients = grad
            output_t.register_hook(backward_hook)

        self.hook = self.target_layer.register_forward_hook(forward_hook)

    def remove(self) -> None:
        """Deregisters the forward and backward hooks from the layer module."""
        self.hook.remove()


def load_gradcam_model(
    config_path: str | Path | None = None,
    checkpoint_path: str | Path | None = None,
) -> Tuple[nn.Module, list[str], torch.device]:
    """Loads the trained EfficientNet-B0 classifier, class mappings, and target device.

    Reuses the existing RetinaSightPredictor initializer to ensure no duplicate 
    model loading or check pointing logic.

    Args:
        config_path: Optional custom path to training configuration YAML.
        checkpoint_path: Optional custom path to weights checkpoint.

    Returns:
        A tuple of (PyTorch model, list of class names, target torch.device).
    """
    predictor = RetinaSightPredictor(config_path=config_path, checkpoint_path=checkpoint_path)
    return predictor.model, predictor.class_names, predictor.device


def find_target_layer(model: nn.Module) -> Tuple[str, nn.Module]:
    """Dynamically locates the final convolutional Conv2d layer in a PyTorch model.

    Args:
        model: Loaded PyTorch neural network module.

    Returns:
        A tuple containing (layer_name, layer_module).

    Raises:
        ValueError: If model is invalid or contains no Conv2d layers.
    """
    if model is None:
        raise ValueError("Cannot locate target layer because model is None.")

    for name, module in reversed(list(model.named_modules())):
        if isinstance(module, torch.nn.Conv2d):
            return name, module

    raise ValueError("No Conv2d layers were found in the provided PyTorch model.")


def generate_gradcam(
    model: nn.Module,
    target_layer: nn.Module,
    input_image: Union[torch.Tensor, np.ndarray, Image.Image],
    class_idx: Optional[int] = None,
    device: torch.device = torch.device("cpu"),
) -> Tuple[np.ndarray, int]:
    """Generates a normalized 2D Grad-CAM heatmap for a PyTorch model.

    Args:
        model: Loaded PyTorch neural network module (must be in eval mode).
        target_layer: The target convolutional layer module to capture maps from.
        input_image: Preprocessed tensor, PIL Image, or NumPy array.
        class_idx: Optional target class index. If None, predicts automatically.
        device: PyTorch device (CPU or CUDA) where the model is allocated.

    Returns:
        A tuple containing:
          - 2D float32 NumPy array representing the normalized heatmap [0.0, 1.0].
          - Integer representing the predicted or target class index.

    Raises:
        ValueError: If inputs are invalid or dimensions mismatch.
    """
    if model is None:
        raise ValueError("Model is missing/None.")
    if target_layer is None:
        raise ValueError("Target layer is missing/None.")

    # 1. Resolve and transform inputs
    if isinstance(input_image, torch.Tensor):
        tensor_input = input_image.clone().detach()
        if len(tensor_input.shape) == 3:
            tensor_input = tensor_input.unsqueeze(0)  # Add batch dim
        if len(tensor_input.shape) != 4 or tensor_input.shape[1] != 3:
            raise ValueError(f"Invalid tensor shape: {tensor_input.shape}. Expected (1, 3, H, W) or (3, H, W).")
    elif isinstance(input_image, Image.Image):
        tensor_input = DEFAULT_TRANSFORM(input_image).unsqueeze(0)
    elif isinstance(input_image, np.ndarray):
        if len(input_image.shape) != 3 or input_image.shape[2] != 3:
            raise ValueError(f"Invalid NumPy array shape: {input_image.shape}. Expected (H, W, 3) channels.")
        pil_image = Image.fromarray(input_image)
        tensor_input = DEFAULT_TRANSFORM(pil_image).unsqueeze(0)
    else:
        raise TypeError("input_image must be a torch.Tensor, np.ndarray, or PIL.Image.Image.")

    tensor_input = tensor_input.to(device)

    # Ensure model parameters require gradients for trace back prop
    # This prevents errors if backbone layers are frozen
    for param in model.parameters():
        param.requires_grad = True

    # 2. Register Grad-CAM hooks
    hook = GradCAMHook(target_layer)

    # 3. Forward pass (disable torch.no_grad context to allow backward pass)
    model.zero_grad()
    output = model(tensor_input)

    if class_idx is None:
        class_idx = int(torch.argmax(output, dim=1).item())

    if class_idx < 0 or class_idx >= output.shape[1]:
        hook.remove()
        raise ValueError(f"Target class_idx={class_idx} is out of bounds [0, {output.shape[1] - 1}].")

    # 4. Backward pass
    score = output[0, class_idx]
    score.backward()

    if hook.activations is None or hook.gradients is None:
        hook.remove()
        raise RuntimeError("Failed to capture activations or gradients. Check hook registration and target layer.")

    # Extract NumPy representations
    activations = hook.activations.detach().cpu().numpy()[0]
    gradients = hook.gradients.detach().cpu().numpy()[0]

    # Clean up hooks immediately to prevent memory leaks
    hook.remove()

    # 5. Global average pooling on gradients
    weights = np.mean(gradients, axis=(1, 2))  # shape: [Channels]

    # 6. Compute weighted sum of activation maps
    heatmap = np.zeros(activations.shape[1:], dtype=np.float32)
    for i, w in enumerate(weights):
        heatmap += w * activations[i]

    # 7. Apply ReLU activation and normalize
    heatmap = np.maximum(heatmap, 0.0)
    max_val = np.max(heatmap)
    if max_val > 0.0:
        heatmap = heatmap / max_val

    return heatmap, class_idx





def overlay_heatmap(
    original_image: Union[np.ndarray, Image.Image],
    heatmap: np.ndarray,
    alpha: float = 0.4,
) -> np.ndarray:
    """Superimposes a Grad-CAM heatmap over the original retina scan using OpenCV.

    Args:
        original_image: Original/preprocessed image as a NumPy array (H, W, 3) 
                        or PIL RGB image.
        heatmap: 2D normalized float32 heatmap array.
        alpha: Blending weight for the color heatmap [0.0, 1.0].

    Returns:
        3D uint8 NumPy array in RGB format representing the overlaid image.
    """
    if heatmap is None:
        raise ValueError("Heatmap array is missing/None.")
    if not (0.0 <= alpha <= 1.0):
        raise ValueError(f"alpha weight {alpha} must be in range [0.0, 1.0].")

    # Resolve original image format to uint8 RGB array
    if isinstance(original_image, Image.Image):
        original_arr = np.array(original_image.convert("RGB"), dtype=np.uint8)
    elif isinstance(original_image, np.ndarray):
        if len(original_image.shape) != 3 or original_image.shape[2] != 3:
            raise ValueError(f"Invalid NumPy image dimensions: {original_image.shape}. Expected (H, W, 3).")
        original_arr = original_image.astype(np.uint8)
    else:
        raise TypeError("original_image must be a PIL.Image.Image or np.ndarray.")

    # 1. Resize heatmap to match target image resolution
    target_h, target_w = original_arr.shape[0], original_arr.shape[1]
    heatmap_resized = cv2.resize(heatmap, (target_w, target_h), interpolation=cv2.INTER_LINEAR)

    # 2. Scale heatmap to [0, 255] uint8
    heatmap_uint8 = np.uint8(255 * heatmap_resized)

    # 3. Apply color map and convert BGR (OpenCV default) to RGB
    color_mapped_bgr = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    color_mapped_rgb = cv2.cvtColor(color_mapped_bgr, cv2.COLOR_BGR2RGB)

    # 4. Blend images
    blended = cv2.addWeighted(color_mapped_rgb, alpha, original_arr, 1.0 - alpha, 0)
    return blended


def save_gradcam(path: Union[str, Path], image: np.ndarray) -> None:
    """Saves a NumPy image array to a file path using OpenCV.

    If the image has 3 channels, it is converted from RGB to BGR before writing.
    If the image is a 2D float32 normalized heatmap, it is scaled to [0, 255] uint8.

    Args:
        path: Path to write the output image file.
        image: NumPy array representing the image to save.

    Raises:
        ValueError: If input image is missing.
        IOError: If OpenCV fails to write the image file.
    """
    if image is None:
        raise ValueError("Cannot save image because image array is None.")

    path_obj = Path(path)
    path_obj.parent.mkdir(parents=True, exist_ok=True)

    if len(image.shape) == 3 and image.shape[2] == 3:
        # Convert RGB to BGR for standard OpenCV write
        bgr_image = cv2.cvtColor(image.astype(np.uint8), cv2.COLOR_RGB2BGR)
        success = cv2.imwrite(str(path_obj), bgr_image)
    else:
        # Scale float32 normalized heatmaps to uint8 scale
        if image.max() <= 1.0:
            image_to_save = np.uint8(255 * image)
        else:
            image_to_save = image.astype(np.uint8)
        success = cv2.imwrite(str(path_obj), image_to_save)

    if not success:
        raise IOError(f"OpenCV failed to write output file to: {path}")
