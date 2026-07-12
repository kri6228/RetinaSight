"""Lightweight smoke tests for the RetinaSight inference interface."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

import pandas as pd


MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

try:
    from inference import RetinaSightPredictor
    from utils import load_config
except ModuleNotFoundError as import_error:
    RetinaSightPredictor = None
    load_config = None
    DEPENDENCY_ERROR = import_error
else:
    DEPENDENCY_ERROR = None


@unittest.skipIf(DEPENDENCY_ERROR is not None, f"Inference dependencies unavailable: {DEPENDENCY_ERROR}")
class TestRetinaSightPredictor(unittest.TestCase):
    """Load the model once for all smoke tests."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.config_path = MODEL_ROOT / "configs" / "training_config.yaml"
        cls.config = load_config(cls.config_path)
        cls.checkpoint_path = MODEL_ROOT / cls.config["paths"]["best_checkpoint"]
        cls.predictor = RetinaSightPredictor(cls.config_path)
        validation_frame = pd.read_csv(MODEL_ROOT / cls.config["data"]["val_csv"])
        cls.sample_image = MODEL_ROOT / cls.config["data"]["processed_images_dir"] / f"{validation_frame.iloc[0]['id_code']}.png"

    def test_configuration_and_checkpoint_exist(self) -> None:
        self.assertTrue(self.config_path.is_file())
        self.assertTrue(self.checkpoint_path.is_file())

    def test_predictor_is_in_evaluation_mode(self) -> None:
        self.assertFalse(self.predictor.model.training)

    def test_prediction_schema_and_probabilities(self) -> None:
        result = self.predictor.predict(self.sample_image)
        self.assertEqual(set(result), {"predicted_class_index", "predicted_class_name", "confidence", "probabilities"})
        self.assertEqual(set(result["probabilities"]), set(self.config["project"]["class_names"]))
        self.assertEqual(len(result["probabilities"]), self.config["project"]["num_classes"])
        self.assertAlmostEqual(sum(result["probabilities"].values()), 1.0, places=5)
        self.assertGreaterEqual(result["confidence"], 0.0)
        self.assertLessEqual(result["confidence"], 1.0)
        self.assertIn(result["predicted_class_index"], range(self.config["project"]["num_classes"]))
        self.assertEqual(result["predicted_class_name"], self.config["project"]["class_names"][result["predicted_class_index"]])

    def test_missing_input_image_has_clear_error(self) -> None:
        with self.assertRaisesRegex(FileNotFoundError, "Input image was not found"):
            self.predictor.predict(MODEL_ROOT / "data" / "processed" / "missing.png")


if __name__ == "__main__":
    unittest.main()
