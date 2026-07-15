import os

MODEL_VERSION: str = os.environ.get("ML_MODEL_VERSION", "efficientnet_b0_best.pt")
HOST: str = os.environ.get("ML_SERVICE_HOST", "0.0.0.0")
PORT: int = int(os.environ.get("ML_SERVICE_PORT", "8000"))
