"""End-to-end CLI prediction: raw retinal image -> Phase 1 preprocessing -> DR class.

Usage (run from the ``model/`` directory)::

    python scripts/predict_raw_image.py path/to/raw_image.png
    python scripts/predict_raw_image.py path/to/raw_image.png --config configs/training_config.yaml
    python scripts/predict_raw_image.py path/to/raw_image.png --checkpoint checkpoints/best_model/efficientnet_b0_best.pt

The script applies the exact Phase 1 preprocessing pipeline (crop black
borders -> resize 224x224 -> CLAHE) before forwarding the image to the
trained EfficientNet-B0 model.
"""

from __future__ import annotations

import argparse
import io
import json
import sys
from pathlib import Path

# Force UTF-8 on stdout to avoid codec errors on Windows consoles.
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
elif sys.stdout.encoding != "utf-8":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")


# ---------------------------------------------------------------------------
# Path bootstrap – allows running from the model/ directory
# ---------------------------------------------------------------------------

MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from inference import RetinaSightPredictor          # noqa: E402
from preprocessing import preprocess_image          # noqa: E402


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="predict_raw_image",
        description=(
            "Predict diabetic-retinopathy severity from a raw (unprocessed) "
            "retinal image.  The script applies the Phase 1 preprocessing "
            "pipeline (black-border crop → resize → CLAHE) before inference."
        ),
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument(
        "image",
        type=Path,
        help="Path to the raw (unprocessed) retinal image.",
    )
    parser.add_argument(
        "--config",
        type=Path,
        default=None,
        help=(
            "Optional path to training_config.yaml.  "
            "Defaults to configs/training_config.yaml inside the model directory."
        ),
    )
    parser.add_argument(
        "--checkpoint",
        type=Path,
        default=None,
        help=(
            "Optional path to a model checkpoint (.pt).  "
            "Defaults to the best_checkpoint specified in the config."
        ),
    )
    return parser


def main() -> None:
    """Parse CLI arguments and run the complete raw-image prediction pipeline."""
    args = _build_parser().parse_args()

    # ------------------------------------------------------------------ #
    # Step 1: Phase 1 preprocessing                                        #
    # ------------------------------------------------------------------ #
    print("=" * 60)
    print("RetinaSight – Raw Image Prediction Pipeline")
    print("=" * 60)
    print(f"\n[1/3]  Preprocessing raw image …")
    print(f"       Input : {args.image}")

    processed_image = preprocess_image(args.image)

    print(f"       Output: PIL RGB image  {processed_image.size[0]}×{processed_image.size[1]} px")

    # ------------------------------------------------------------------ #
    # Step 2: Load model                                                   #
    # ------------------------------------------------------------------ #
    print(f"\n[2/3]  Loading RetinaSight checkpoint …")
    predictor = RetinaSightPredictor(args.config, args.checkpoint)
    print(f"       Device     : {predictor.device}")
    print(f"       Checkpoint : {predictor.checkpoint_path}")

    # ------------------------------------------------------------------ #
    # Step 3: Inference                                                    #
    # ------------------------------------------------------------------ #
    print(f"\n[3/3]  Running inference …")
    result: dict = predictor.predict(processed_image)

    # ------------------------------------------------------------------ #
    # Output                                                               #
    # ------------------------------------------------------------------ #
    print("\n" + "=" * 60)
    print("PREDICTION RESULT")
    print("=" * 60)

    print(f"  Device                : {predictor.device}")
    print(f"  Predicted class index : {result['predicted_class_index']}")
    print(f"  Predicted class name  : {result['predicted_class_name']}")
    print(f"  Confidence            : {result['confidence']:.2%}")

    print("\n  Class probabilities:")
    for class_name, prob in result["probabilities"].items():
        bar_width = int(prob * 30)
        bar = "#" * bar_width + "." * (30 - bar_width)
        print(f"    {class_name:<18s} [{bar}]  {prob:.4f}  ({prob:.2%})")

    print("\n  JSON-ready result:")
    print(json.dumps(result, indent=4))
    print("=" * 60)


if __name__ == "__main__":
    main()
