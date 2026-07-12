"""Command-line prediction utility for the saved RetinaSight baseline."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from inference import RetinaSightPredictor


def main() -> None:
    """Parse CLI arguments, execute prediction, and print a readable result."""
    parser = argparse.ArgumentParser(description="Predict DR severity from a processed retinal image.")
    parser.add_argument("image", type=Path, help="Path to an already Phase 1-processed retinal image")
    parser.add_argument("--config", type=Path, default=None, help="Optional training_config.yaml override")
    parser.add_argument("--checkpoint", type=Path, default=None, help="Optional model checkpoint override")
    arguments = parser.parse_args()

    predictor = RetinaSightPredictor(arguments.config, arguments.checkpoint)
    result = predictor.predict(arguments.image)
    print(f"Device: {predictor.device}")
    print(f"Predicted DR class: {result['predicted_class_name']} ({result['predicted_class_index']})")
    print(f"Confidence: {result['confidence']:.2%}")
    print("Probabilities:")
    for class_name, probability in result["probabilities"].items():
        print(f"  {class_name}: {probability:.2%}")
    print("JSON result:")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
