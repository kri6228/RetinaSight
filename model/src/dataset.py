"""Dataset and transform utilities for RetinaSight model training."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Callable, Optional

import pandas as pd
from PIL import Image
from torch import Tensor
from torch.utils.data import Dataset
from torchvision import transforms


IMAGENET_MEAN = (0.485, 0.456, 0.406)
IMAGENET_STD = (0.229, 0.224, 0.225)
REQUIRED_COLUMNS = {"id_code", "diagnosis"}


class RetinaDataset(Dataset[tuple[Tensor, Tensor]]):
    """PyTorch dataset backed by a RetinaSight split CSV.

    The Phase 1 CSV paths are relative to ``model/notebooks``. To make source
    scripts independent of the current working directory, the canonical path
    is reconstructed from ``id_code`` and ``processed_images_dir`` first.
    """

    def __init__(
        self,
        csv_path: str | Path,
        processed_images_dir: str | Path,
        transform: Optional[Callable[[Image.Image], Tensor]] = None,
    ) -> None:
        self.csv_path = Path(csv_path)
        self.processed_images_dir = Path(processed_images_dir)
        self.transform = transform
        self.data = pd.read_csv(self.csv_path)

        missing = REQUIRED_COLUMNS.difference(self.data.columns)
        if missing:
            raise ValueError(f"{self.csv_path} is missing required columns: {sorted(missing)}")
        if self.data.empty:
            raise ValueError(f"{self.csv_path} contains no records")

    def __len__(self) -> int:
        return len(self.data)

    def _resolve_image_path(self, row: pd.Series) -> Path:
        canonical_path = self.processed_images_dir / f"{row['id_code']}.png"
        if canonical_path.is_file():
            return canonical_path

        if "image_path" in row.index and pd.notna(row["image_path"]):
            stored_path = Path(str(row["image_path"]).replace("\\", "/"))
            candidates = (
                stored_path,
                self.csv_path.parent / stored_path,
                self.csv_path.parent.parent.parent / "notebooks" / stored_path,
            )
            for candidate in candidates:
                if candidate.is_file():
                    return candidate

        raise FileNotFoundError(
            f"Processed image for id_code={row['id_code']!r} was not found. "
            f"Expected {canonical_path}."
        )

    def __getitem__(self, index: int) -> tuple[Tensor, Tensor]:
        row = self.data.iloc[index]
        image_path = self._resolve_image_path(row)
        with Image.open(image_path) as opened_image:
            image = opened_image.convert("RGB")

        if self.transform is not None:
            image = self.transform(image)
        else:
            image = transforms.ToTensor()(image)

        import torch

        label = torch.tensor(int(row["diagnosis"]), dtype=torch.long)
        return image, label


def build_transforms(config: dict[str, Any]) -> tuple[Callable, Callable]:
    """Build ImageNet-normalized training and validation transforms."""
    image_size = int(config["data"]["image_size"])
    augmentation = config.get("augmentation", {})
    jitter = augmentation.get("color_jitter", {})

    train_transform = transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.RandomHorizontalFlip(augmentation.get("horizontal_flip_probability", 0.0)),
            transforms.RandomVerticalFlip(augmentation.get("vertical_flip_probability", 0.0)),
            transforms.RandomRotation(augmentation.get("rotation_degrees", 0)),
            transforms.ColorJitter(
                brightness=jitter.get("brightness", 0.0),
                contrast=jitter.get("contrast", 0.0),
                saturation=jitter.get("saturation", 0.0),
            ),
            transforms.ToTensor(),
            transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
        ]
    )
    validation_transform = transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
        ]
    )
    return train_transform, validation_transform
