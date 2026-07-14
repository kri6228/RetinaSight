"""Evaluate a saved RetinaSight EfficientNet-B0 checkpoint on validation data."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
import torch
from sklearn.metrics import accuracy_score, balanced_accuracy_score, classification_report, cohen_kappa_score, confusion_matrix, precision_recall_fscore_support
from torch.utils.data import DataLoader

SRC_DIR = Path(__file__).resolve().parent
MODEL_ROOT = SRC_DIR.parent
sys.path.insert(0, str(SRC_DIR))

from dataset import RetinaDataset, build_transforms
from model import build_model
from utils import get_device, load_config


def main(config_path: str, checkpoint_path: str | None = None) -> None:
    config = load_config(config_path)
    device = get_device(config["training"]["device"])
    data_config = config["data"]
    _, val_transform = build_transforms(config)
    dataset = RetinaDataset(MODEL_ROOT / data_config["val_csv"], MODEL_ROOT / data_config["processed_images_dir"], val_transform)
    loader = DataLoader(dataset, batch_size=data_config["batch_size"], shuffle=False, num_workers=data_config["num_workers"], pin_memory=data_config["pin_memory"] and device.type == "cuda")
    model_config = config["model"]
    model = build_model(config["project"]["num_classes"], pretrained=False, dropout=model_config["dropout"], freeze_backbone=False).to(device)
    resolved_checkpoint = Path(checkpoint_path) if checkpoint_path else MODEL_ROOT / config["paths"]["best_checkpoint"]
    checkpoint = torch.load(resolved_checkpoint, map_location=device, weights_only=False)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    labels, predictions, probabilities = [], [], []
    with torch.no_grad():
        for images, targets in loader:
            logits = model(images.to(device))
            labels.extend(targets.tolist())
            predictions.extend(logits.argmax(dim=1).cpu().tolist())
            probabilities.extend(torch.softmax(logits, dim=1).cpu().tolist())

    precision, recall, f1, _ = precision_recall_fscore_support(labels, predictions, average="macro", zero_division=0)
    metrics = {"accuracy": accuracy_score(labels, predictions), "balanced_accuracy": balanced_accuracy_score(labels, predictions), "macro_precision": precision, "macro_recall": recall, "macro_f1": f1, "quadratic_weighted_kappa": cohen_kappa_score(labels, predictions, weights="quadratic")}
    output_dir = MODEL_ROOT / config["paths"]["evaluation_output_dir"]
    output_dir.mkdir(parents=True, exist_ok=True)
    pd.DataFrame([metrics]).to_csv(output_dir / "metrics.csv", index=False)
    (output_dir / "classification_report.txt").write_text(classification_report(labels, predictions, target_names=config["project"]["class_names"], zero_division=0), encoding="utf-8")
    prediction_df = dataset.data[["id_code", "diagnosis"]].copy()
    prediction_df["prediction"] = predictions
    prediction_df[[f"probability_{index}" for index in range(config["project"]["num_classes"])]] = probabilities
    prediction_df.to_csv(output_dir / "validation_predictions.csv", index=False)
    matrix = confusion_matrix(labels, predictions, labels=range(config["project"]["num_classes"]))
    plt.figure(figsize=(8, 6))
    sns.heatmap(matrix, annot=True, fmt="d", cmap="Blues", xticklabels=config["project"]["class_names"], yticklabels=config["project"]["class_names"])
    plt.xlabel("Predicted"); plt.ylabel("True"); plt.title("Validation confusion matrix")
    plt.tight_layout(); plt.savefig(output_dir / "confusion_matrix.png", dpi=150); plt.close()
    for name, value in metrics.items():
        print(f"{name}: {value:.4f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default=str(MODEL_ROOT / "configs" / "training_config.yaml"))
    parser.add_argument("--checkpoint", default=None)
    arguments = parser.parse_args()
    main(arguments.config, arguments.checkpoint)
