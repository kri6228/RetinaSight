"""Train the EfficientNet-B0 RetinaSight baseline."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
import torch
from sklearn.metrics import accuracy_score, f1_score
from torch import nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import ReduceLROnPlateau
from torch.utils.data import DataLoader

SRC_DIR = Path(__file__).resolve().parent
MODEL_ROOT = SRC_DIR.parent
sys.path.insert(0, str(SRC_DIR))

from dataset import RetinaDataset, build_transforms
from model import build_model
from utils import compute_class_weights, ensure_directories, get_device, load_config, save_checkpoint, set_seed


def run_epoch(model, loader, criterion, device, optimizer=None):
    is_training = optimizer is not None
    model.train(is_training)
    total_loss = 0.0
    labels, predictions = [], []
    for images, targets in loader:
        images, targets = images.to(device), targets.to(device)
        if is_training:
            optimizer.zero_grad(set_to_none=True)
        with torch.set_grad_enabled(is_training):
            logits = model(images)
            loss = criterion(logits, targets)
            if is_training:
                loss.backward()
                optimizer.step()
        total_loss += loss.item() * targets.size(0)
        labels.extend(targets.detach().cpu().tolist())
        predictions.extend(logits.argmax(dim=1).detach().cpu().tolist())
    return {
        "loss": total_loss / len(loader.dataset),
        "accuracy": accuracy_score(labels, predictions),
        "macro_f1": f1_score(labels, predictions, average="macro", zero_division=0),
    }


def main(config_path: str) -> None:
    config = load_config(config_path)
    set_seed(config["project"]["seed"])
    ensure_directories(config, MODEL_ROOT)
    device = get_device(config["training"]["device"])
    data_config = config["data"]
    train_transform, val_transform = build_transforms(config)
    train_csv = MODEL_ROOT / data_config["train_csv"]
    val_csv = MODEL_ROOT / data_config["val_csv"]
    image_dir = MODEL_ROOT / data_config["processed_images_dir"]
    train_dataset = RetinaDataset(train_csv, image_dir, train_transform)
    val_dataset = RetinaDataset(val_csv, image_dir, val_transform)
    loader_options = dict(batch_size=data_config["batch_size"], num_workers=data_config["num_workers"], pin_memory=data_config["pin_memory"] and device.type == "cuda")
    train_loader = DataLoader(train_dataset, shuffle=True, **loader_options)
    val_loader = DataLoader(val_dataset, shuffle=False, **loader_options)

    model_config = config["model"]
    model = build_model(config["project"]["num_classes"], model_config["pretrained"], model_config["dropout"], model_config["freeze_backbone"]).to(device)
    weights = compute_class_weights(train_csv, config["project"]["num_classes"]).to(device) if config["training"]["use_class_weights"] else None
    criterion = nn.CrossEntropyLoss(weight=weights, label_smoothing=config["training"]["label_smoothing"])
    optimizer = AdamW(filter(lambda parameter: parameter.requires_grad, model.parameters()), lr=config["training"]["learning_rate"], weight_decay=config["training"]["weight_decay"])
    scheduler_config = config["training"]["scheduler"]
    scheduler = ReduceLROnPlateau(optimizer, mode="max", factor=scheduler_config["factor"], patience=scheduler_config["patience"], min_lr=scheduler_config["min_lr"])

    history, best_f1, patience_counter = [], -1.0, 0
    best_path = MODEL_ROOT / config["paths"]["best_checkpoint"]
    for epoch in range(1, config["training"]["epochs"] + 1):
        train_metrics = run_epoch(model, train_loader, criterion, device, optimizer)
        val_metrics = run_epoch(model, val_loader, criterion, device)
        scheduler.step(val_metrics["macro_f1"])
        row = {"epoch": epoch, **{f"train_{key}": value for key, value in train_metrics.items()}, **{f"val_{key}": value for key, value in val_metrics.items()}, "learning_rate": optimizer.param_groups[0]["lr"]}
        history.append(row)
        print(f"Epoch {epoch:02d}: train loss={train_metrics['loss']:.4f}, val loss={val_metrics['loss']:.4f}, val macro-F1={val_metrics['macro_f1']:.4f}")
        if val_metrics["macro_f1"] > best_f1:
            best_f1, patience_counter = val_metrics["macro_f1"], 0
            save_checkpoint(best_path, {"epoch": epoch, "model_state_dict": model.state_dict(), "optimizer_state_dict": optimizer.state_dict(), "best_val_macro_f1": best_f1, "config": config})
        else:
            patience_counter += 1
            if patience_counter >= config["training"]["early_stopping_patience"]:
                print("Early stopping triggered.")
                break

    output_dir = MODEL_ROOT / config["paths"]["training_output_dir"]
    history_df = pd.DataFrame(history)
    history_df.to_csv(output_dir / "training_history.csv", index=False)
    history_df.plot(x="epoch", y=["train_loss", "val_loss"], title="Training and validation loss")
    plt.tight_layout(); plt.savefig(output_dir / "loss_curve.png", dpi=150); plt.close()
    history_df.plot(x="epoch", y=["train_macro_f1", "val_macro_f1"], title="Training and validation macro-F1")
    plt.tight_layout(); plt.savefig(output_dir / "macro_f1_curve.png", dpi=150); plt.close()
    print(f"Best model saved to: {best_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default=str(MODEL_ROOT / "configs" / "training_config.yaml"))
    arguments = parser.parse_args()
    main(arguments.config)
