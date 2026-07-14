"""Reusable inference interface for the trained RetinaSight baseline model.

The predictor expects images that have already undergone the Phase 1 pipeline:
black-border cropping, resizing, and CLAHE enhancement. It applies only the
same deterministic validation transform used during evaluation (resize and
ImageNet normalization). Raw UI uploads must therefore be processed by a
separate, versioned Phase 1 preprocessing service before calling this module.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Union

import torch
from PIL import Image, UnidentifiedImageError

from dataset import build_transforms
from model import build_model
from utils import get_device, load_config


ImageInput = Union[str, Path, Image.Image]


class RetinaSightPredictor:
    """Load the best RetinaSight checkpoint once and predict processed images.

    Args:
        config_path: Optional path to ``training_config.yaml``. Relative paths
            are resolved from the ``model`` directory.
        checkpoint_path: Optional checkpoint override. Relative paths are
            resolved from the ``model`` directory.

    The public :meth:`predict` method accepts a processed image path or a PIL
    image and returns JSON-serializable Python values.
    """

    def __init__(
        self,
        config_path: str | Path | None = None,
        checkpoint_path: str | Path | None = None,
    ) -> None:
        self.model_root = Path(__file__).resolve().parent.parent
        self.config_path = self._resolve_path(
            config_path or self.model_root / "configs" / "training_config.yaml"
        )
        if not self.config_path.is_file():
            raise FileNotFoundError(f"Inference configuration was not found: {self.config_path}")

        self.config: dict[str, Any] = load_config(self.config_path)
        self.device = get_device(self.config["training"]["device"])
        configured_checkpoint = self.config["paths"]["best_checkpoint"]
        self.checkpoint_path = self._resolve_path(checkpoint_path or configured_checkpoint)
        if not self.checkpoint_path.is_file():
            raise FileNotFoundError(f"Model checkpoint was not found: {self.checkpoint_path}")

        model_config = self.config["model"]
        self.class_names: list[str] = list(self.config["project"]["class_names"])
        self.model = build_model(
            num_classes=self.config["project"]["num_classes"],
            pretrained=False,
            dropout=model_config["dropout"],
            freeze_backbone=False,
        ).to(self.device)

        try:
            checkpoint = torch.load(self.checkpoint_path, map_location=self.device, weights_only=False)
            state_dict = checkpoint["model_state_dict"]
        except (KeyError, RuntimeError, OSError) as error:
            raise RuntimeError(f"Could not load RetinaSight checkpoint: {self.checkpoint_path}") from error

        self.model.load_state_dict(state_dict, strict=True)
        self.model.eval()
        _, self.transform = build_transforms(self.config)

    def _resolve_path(self, path: str | Path) -> Path:
        """Resolve absolute paths directly and relative paths from ``model/``."""
        candidate = Path(path).expanduser()
        return candidate if candidate.is_absolute() else self.model_root / candidate

    @staticmethod
    def _load_image(image: ImageInput) -> Image.Image:
        """Load a file path or PIL image and return a safe RGB image copy."""
        if isinstance(image, Image.Image):
            return image.convert("RGB")
        if not isinstance(image, (str, Path)):
            raise TypeError("image must be a file path (str/Path) or PIL.Image.Image")

        image_path = Path(image).expanduser()
        if not image_path.is_file():
            raise FileNotFoundError(f"Input image was not found: {image_path}")
        try:
            with Image.open(image_path) as opened_image:
                return opened_image.convert("RGB")
        except (UnidentifiedImageError, OSError) as error:
            raise ValueError(f"Input image is unreadable or corrupted: {image_path}") from error

    def predict(self, image: ImageInput) -> dict[str, Any]:
        """Predict diabetic-retinopathy severity for one processed retinal image."""
        rgb_image = self._load_image(image)
        image_tensor = self.transform(rgb_image).unsqueeze(0).to(self.device)

        with torch.no_grad():
            probabilities = torch.softmax(self.model(image_tensor), dim=1).squeeze(0).cpu()

        predicted_index = int(torch.argmax(probabilities).item())
        probability_values = [float(value) for value in probabilities.tolist()]
        return {
            "predicted_class_index": predicted_index,
            "predicted_class_name": self.class_names[predicted_index],
            "confidence": probability_values[predicted_index],
            "probabilities": dict(zip(self.class_names, probability_values)),
        }
