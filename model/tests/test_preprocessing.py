"""Lightweight smoke tests for the RetinaSight Phase 1 preprocessing module.

Run from the ``model/`` directory::

    python -m pytest tests/test_preprocessing.py -v
    # or
    python tests/test_preprocessing.py

Tests
-----
* Module / function availability.
* Missing-file error path.
* Invalid-input-type error path.
* Processing of one real APTOS raw image.
* Returned object is a PIL RGB image.
* Processed image dimensions match Phase 1 output (224×224).
* Output can be passed directly to :class:`~inference.RetinaSightPredictor`.
* Prediction result has the expected schema.
* Five class probabilities are returned.
* Probabilities approximately sum to 1.
* Pixel-level consistency against the Phase 1 processed counterpart.
"""

from __future__ import annotations

import sys
import unittest
from pathlib import Path


# ---------------------------------------------------------------------------
# Path bootstrap
# ---------------------------------------------------------------------------

MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))


# ---------------------------------------------------------------------------
# Optional imports (tests skipped gracefully if dependencies are absent)
# ---------------------------------------------------------------------------

try:
    import numpy as np
    from PIL import Image
    from preprocessing import RetinaPreprocessor, preprocess_image, IMG_SIZE
    from inference import RetinaSightPredictor
    from utils import load_config
    DEPENDENCY_ERROR = None
except ModuleNotFoundError as _err:
    preprocess_image = None          # type: ignore[assignment]
    RetinaPreprocessor = None        # type: ignore[assignment]
    RetinaSightPredictor = None      # type: ignore[assignment]
    load_config = None               # type: ignore[assignment]
    IMG_SIZE = 224
    DEPENDENCY_ERROR = _err


# ---------------------------------------------------------------------------
# Locate one raw APTOS image and its Phase 1 processed counterpart
# ---------------------------------------------------------------------------

def _find_sample_pair() -> tuple[Path | None, Path | None]:
    """Return (raw_path, processed_path) for the first matching pair found."""
    raw_root = MODEL_ROOT / "data" / "raw" / "train_images"
    proc_root = MODEL_ROOT / "data" / "processed" / "train"

    for class_dir in sorted(raw_root.iterdir()):
        if not class_dir.is_dir():
            continue
        for raw_img in sorted(class_dir.glob("*.png")):
            stem = raw_img.stem
            proc_img = proc_root / f"{stem}.png"
            if proc_img.is_file():
                return raw_img, proc_img
    return None, None


_RAW_SAMPLE, _PROC_SAMPLE = _find_sample_pair()


# ---------------------------------------------------------------------------
# Test suite
# ---------------------------------------------------------------------------

@unittest.skipIf(
    DEPENDENCY_ERROR is not None,
    f"Preprocessing dependencies unavailable: {DEPENDENCY_ERROR}",
)
class TestPreprocessingModule(unittest.TestCase):
    """Basic availability / API smoke tests."""

    def test_preprocess_image_function_is_callable(self) -> None:
        """preprocess_image must be importable and callable."""
        self.assertTrue(callable(preprocess_image))

    def test_retina_preprocessor_class_is_available(self) -> None:
        """RetinaPreprocessor class must be importable."""
        self.assertIsNotNone(RetinaPreprocessor)

    def test_img_size_constant_is_224(self) -> None:
        """Phase 1 target size must be 224."""
        self.assertEqual(IMG_SIZE, 224)

    def test_missing_raw_image_raises_file_not_found(self) -> None:
        """A non-existent file path must raise FileNotFoundError."""
        with self.assertRaises(FileNotFoundError):
            preprocess_image(MODEL_ROOT / "data" / "raw" / "does_not_exist.png")

    def test_invalid_input_type_raises_type_error(self) -> None:
        """An integer input must raise TypeError."""
        with self.assertRaises(TypeError):
            preprocess_image(12345)  # type: ignore[arg-type]

    def test_invalid_input_list_raises_type_error(self) -> None:
        """A list input must raise TypeError."""
        with self.assertRaises(TypeError):
            preprocess_image([])  # type: ignore[arg-type]


@unittest.skipIf(
    DEPENDENCY_ERROR is not None,
    f"Preprocessing dependencies unavailable: {DEPENDENCY_ERROR}",
)
@unittest.skipIf(
    _RAW_SAMPLE is None,
    "No matching raw/processed image pair found in the data directory.",
)
class TestPreprocessingOutput(unittest.TestCase):
    """Tests that validate the actual preprocessing output."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.raw_path: Path = _RAW_SAMPLE       # type: ignore[assignment]
        cls.proc_path: Path = _PROC_SAMPLE     # type: ignore[assignment]
        cls.result: Image.Image = preprocess_image(cls.raw_path)

    def test_returns_pil_image(self) -> None:
        """preprocess_image must return a PIL.Image.Image instance."""
        self.assertIsInstance(self.result, Image.Image)

    def test_returned_image_mode_is_rgb(self) -> None:
        """Returned PIL image must be in RGB mode."""
        self.assertEqual(self.result.mode, "RGB")

    def test_processed_image_width_is_224(self) -> None:
        """Processed image width must be 224 px (Phase 1 target)."""
        self.assertEqual(self.result.width, 224)

    def test_processed_image_height_is_224(self) -> None:
        """Processed image height must be 224 px (Phase 1 target)."""
        self.assertEqual(self.result.height, 224)

    def test_pil_image_input_accepted(self) -> None:
        """preprocess_image must also accept a PIL Image as input."""
        pil_input = Image.open(self.raw_path).convert("RGB")
        result = preprocess_image(pil_input)
        self.assertIsInstance(result, Image.Image)
        self.assertEqual(result.size, (224, 224))

    def test_preprocessor_class_produces_same_result(self) -> None:
        """RetinaPreprocessor.process() must produce a 224×224 RGB image."""
        prep = RetinaPreprocessor()
        result = prep.process(self.raw_path)
        self.assertIsInstance(result, Image.Image)
        self.assertEqual(result.size, (224, 224))
        self.assertEqual(result.mode, "RGB")

    # ------------------------------------------------------------------ #
    # Pixel-level consistency against Phase 1 saved image                 #
    # ------------------------------------------------------------------ #

    def test_output_is_consistent_with_phase1_processed_image(self) -> None:
        """Pixel values must closely match the Phase 1 processed image.

        Because OpenCV's CLAHE and PNG compression are deterministic on the
        same hardware, we expect exact or near-exact pixel equality.  A mean
        absolute difference (MAD) ≤ 2.0 per channel is accepted as
        numerically equivalent.
        """
        phase1_pil = Image.open(self.proc_path).convert("RGB")
        phase1_arr = np.array(phase1_pil, dtype=float)
        new_arr = np.array(self.result, dtype=float)

        self.assertEqual(
            phase1_arr.shape,
            new_arr.shape,
            msg="Shape mismatch between Phase 1 processed image and new output.",
        )

        mad = float(np.abs(phase1_arr - new_arr).mean())
        self.assertLessEqual(
            mad,
            2.0,
            msg=(
                f"Mean absolute pixel difference ({mad:.4f}) exceeds threshold "
                "of 2.0.  The preprocessing pipeline may differ from Phase 1."
            ),
        )


@unittest.skipIf(
    DEPENDENCY_ERROR is not None,
    f"Inference or preprocessing dependencies unavailable: {DEPENDENCY_ERROR}",
)
@unittest.skipIf(
    _RAW_SAMPLE is None,
    "No matching raw image found for end-to-end inference test.",
)
class TestPreprocessingToInferencePipeline(unittest.TestCase):
    """End-to-end tests: preprocessing output → RetinaSightPredictor."""

    @classmethod
    def setUpClass(cls) -> None:
        """Load the model once for the entire test class."""
        cls.config_path = MODEL_ROOT / "configs" / "training_config.yaml"
        cls.config = load_config(cls.config_path)
        cls.predictor = RetinaSightPredictor(cls.config_path)
        cls.processed_pil: Image.Image = preprocess_image(_RAW_SAMPLE)
        cls.result: dict = cls.predictor.predict(cls.processed_pil)

    def test_preprocessed_image_accepted_by_predictor(self) -> None:
        """predict() must not raise when given the preprocessed PIL image."""
        # Already called in setUpClass; result being present proves this.
        self.assertIsNotNone(self.result)

    def test_prediction_result_has_expected_keys(self) -> None:
        """Prediction dict must contain all four expected keys."""
        expected_keys = {
            "predicted_class_index",
            "predicted_class_name",
            "confidence",
            "probabilities",
        }
        self.assertEqual(set(self.result), expected_keys)

    def test_five_class_probabilities_are_returned(self) -> None:
        """Exactly 5 DR class probabilities must be present."""
        self.assertEqual(len(self.result["probabilities"]), 5)

    def test_class_probability_keys_match_config(self) -> None:
        """Probability keys must match the class names in the config."""
        expected_names = set(self.config["project"]["class_names"])
        self.assertEqual(set(self.result["probabilities"]), expected_names)

    def test_probabilities_sum_to_one(self) -> None:
        """All five probabilities must sum to approximately 1.0."""
        total = sum(self.result["probabilities"].values())
        self.assertAlmostEqual(total, 1.0, places=5)

    def test_confidence_is_between_zero_and_one(self) -> None:
        """Confidence score must be in [0, 1]."""
        self.assertGreaterEqual(self.result["confidence"], 0.0)
        self.assertLessEqual(self.result["confidence"], 1.0)

    def test_predicted_class_index_is_valid(self) -> None:
        """Predicted class index must be in the range [0, num_classes)."""
        num_classes = self.config["project"]["num_classes"]
        self.assertIn(self.result["predicted_class_index"], range(num_classes))

    def test_predicted_class_name_matches_index(self) -> None:
        """Class name must match the class_names list at predicted_index."""
        expected_name = self.config["project"]["class_names"][
            self.result["predicted_class_index"]
        ]
        self.assertEqual(self.result["predicted_class_name"], expected_name)


if __name__ == "__main__":
    unittest.main(verbosity=2)
