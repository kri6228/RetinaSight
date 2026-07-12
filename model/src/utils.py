"""Shared helpers for reproducible RetinaSight experiments."""

from __future__ import annotations

import random
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import torch
import yaml


def load_config(config_path: str | Path) -> dict[str, Any]:
    with Path(config_path).open("r", encoding="utf-8") as config_file:
        return yaml.safe_load(config_file)


def ensure_directories(config: dict[str, Any], model_root: str | Path) -> None:
    root = Path(model_root)
    for key in ("checkpoint_dir", "training_output_dir", "evaluation_output_dir"):
        (root / config["paths"][key]).mkdir(parents=True, exist_ok=True)
    (root / config["paths"]["best_checkpoint"]).parent.mkdir(parents=True, exist_ok=True)


def set_seed(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False


def get_device(requested_device: str = "auto") -> torch.device:
    if requested_device == "auto":
        return torch.device("cuda" if torch.cuda.is_available() else "cpu")
    return torch.device(requested_device)


def compute_class_weights(csv_path: str | Path, num_classes: int) -> torch.Tensor:
    labels = pd.read_csv(csv_path)["diagnosis"].astype(int)
    counts = labels.value_counts().reindex(range(num_classes), fill_value=0).sort_index()
    if (counts == 0).any():
        raise ValueError(f"Cannot compute class weights; missing classes: {counts[counts == 0].index.tolist()}")
    weights = len(labels) / (num_classes * counts.to_numpy(dtype=float))
    return torch.tensor(weights, dtype=torch.float32)


def save_checkpoint(path: str | Path, state: dict[str, Any]) -> None:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    torch.save(state, path)
