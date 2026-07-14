from __future__ import annotations

import sys
import unittest
from pathlib import Path
from fastapi.testclient import TestClient

MODEL_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = MODEL_ROOT / "src"

# Bootstrap paths so pytest can resolve everything
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))
if str(MODEL_ROOT) not in sys.path:
    sys.path.insert(0, str(MODEL_ROOT))

try:
    from api.main import app
    from api.schemas import HealthResponse, PredictionResponse
    DEPENDENCIES_AVAILABLE = True
except ImportError:
    DEPENDENCIES_AVAILABLE = False


def _find_sample_image() -> bool:
    """Helper to verify sample image is found before executing the valid image test."""
    raw_root = MODEL_ROOT / "data" / "raw" / "train_images"
    if not raw_root.is_dir():
        return False
    for class_dir in raw_root.iterdir():
        if class_dir.is_dir():
            for img_file in class_dir.glob("*.png"):
                return True
    return False


@unittest.skipIf(not DEPENDENCIES_AVAILABLE, "FastAPI API components or dependencies are unavailable")
class TestRetinaSightAPI(unittest.TestCase):
    """Integration and Unit test suite for the FastAPI Inference Service."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)
        # Locate a valid raw sample image to test prediction
        raw_root = MODEL_ROOT / "data" / "raw" / "train_images"
        cls.sample_image_path = None
        for class_dir in raw_root.iterdir():
            if class_dir.is_dir():
                for img_file in class_dir.glob("*.png"):
                    cls.sample_image_path = img_file
                    break
            if cls.sample_image_path:
                break

    def test_root_endpoint_returns_json(self) -> None:
        """Root endpoint should return basic service info."""
        with TestClient(app) as client:
            response = client.get("/")
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertIn("service", data)
            self.assertEqual(data["service"], "RetinaSight AI Inference Service")

    def test_health_endpoint_healthy(self) -> None:
        """Health check endpoint should report status healthy and model loaded."""
        with TestClient(app) as client:
            response = client.get("/health")
            self.assertEqual(response.status_code, 200)
            
            data = response.json()
            self.assertEqual(data["status"], "healthy")
            self.assertTrue(data["model_loaded"])
            self.assertEqual(data["model_version"], "efficientnet_b0_best.pt")

    @unittest.skipIf(not DEPENDENCIES_AVAILABLE or not _find_sample_image(), "No sample raw image found or dependencies missing")
    def test_predict_endpoint_with_valid_image(self) -> None:
        """Predict endpoint should succeed and return expected schema on a valid raw image."""
        img_path = self.sample_image_path
        self.assertIsNotNone(img_path)
        self.assertTrue(img_path.is_file())

        with TestClient(app) as client:
            with open(img_path, "rb") as f:
                response = client.post(
                    "/predict",
                    files={"image": (img_path.name, f, "image/png")}
                )
            
            self.assertEqual(response.status_code, 200)
            data = response.json()
            
            # Verify Pydantic schema keys and values
            self.assertIn("predicted_class", data)
            self.assertIn("prediction", data)
            self.assertIn("confidence", data)
            self.assertIn("probabilities", data)
            self.assertIn("model_version", data)

            self.assertIsInstance(data["predicted_class"], int)
            self.assertIsInstance(data["prediction"], str)
            self.assertIsInstance(data["confidence"], float)
            self.assertIsInstance(data["probabilities"], dict)
            self.assertEqual(data["model_version"], "efficientnet_b0_best.pt")
            
            # Additional validity checks
            self.assertEqual(len(data["probabilities"]), 5)
            self.assertAlmostEqual(sum(data["probabilities"].values()), 1.0, places=5)
            self.assertGreaterEqual(data["confidence"], 0.0)
            self.assertLessEqual(data["confidence"], 1.0)

    def test_predict_endpoint_unsupported_mime(self) -> None:
        """Predict endpoint should reject non-image file types with 400 Bad Request."""
        with TestClient(app) as client:
            response = client.post(
                "/predict",
                files={"image": ("test.txt", b"hello world", "text/plain")}
            )
            self.assertEqual(response.status_code, 400)
            self.assertIn("Unsupported image type", response.json()["detail"])

    def test_predict_endpoint_corrupted_image(self) -> None:
        """Predict endpoint should reject corrupted or fake images with 400 Bad Request."""
        with TestClient(app) as client:
            response = client.post(
                "/predict",
                files={"image": ("corrupt.png", b"PNG\r\n\x1a\n\x00\x00\x00\rIHDRinvaliddata", "image/png")}
            )
            self.assertEqual(response.status_code, 400)
            self.assertIn("Invalid or corrupted image format", response.json()["detail"])

    def test_predict_endpoint_missing_file(self) -> None:
        """Predict endpoint should return 422 Unprocessable Entity if no file is sent."""
        with TestClient(app) as client:
            response = client.post("/predict")
            self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
