from __future__ import annotations

from pydantic import BaseModel, Field
from typing import Dict


class HealthResponse(BaseModel):
    """Schema for service health check response."""
    status: str = Field(..., description="Overall service status", json_schema_extra={"example": "healthy"})
    model_loaded: bool = Field(..., description="Indicates if the ML model is successfully loaded into memory", json_schema_extra={"example": True})
    model_version: str = Field(..., description="The baseline model identifier or version", json_schema_extra={"example": "baseline-v1"})


class PredictionResponse(BaseModel):
    """Schema for model inference prediction response."""
    predicted_class: int = Field(..., description="The predicted class index", json_schema_extra={"example": 2})
    prediction: str = Field(..., description="The human-readable disease severity label", json_schema_extra={"example": "Moderate"})
    confidence: float = Field(..., description="Confidence score (probability) of the predicted class", json_schema_extra={"example": 0.87})
    probabilities: Dict[str, float] = Field(..., description="Detailed probabilities for each category", json_schema_extra={"example": {
        "No_DR": 0.05,
        "Mild": 0.08,
        "Moderate": 0.87,
        "Severe": 0.00,
        "Proliferate_DR": 0.00
    }})
    model_version: str = Field(..., description="The baseline model identifier or version", json_schema_extra={"example": "baseline-v1"})
