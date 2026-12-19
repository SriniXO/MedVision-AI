from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator
from datetime import datetime, timezone
from typing import Optional, List

from .models import XRAY_CLASSES

class ProbabilityItem(BaseModel):
    class_name: str
    score: float

class DiagnosisCreate(BaseModel):
    modality: str
    filename: str
    prediction_class: str
    confidence: float = Field(ge=0, le=1)
    model_type: str
    clinician_notes: Optional[str] = None
    original_image: Optional[str] = None  # Base64 string
    heatmap_image: Optional[str] = None   # Base64 string

    @field_validator("modality")
    @classmethod
    def check_xray_type(cls, value):
        if value not in XRAY_CLASSES:
            raise ValueError("Unsupported X-ray type")
        return value

class DiagnosisResponse(BaseModel):
    id: int
    modality: str
    filename: str
    prediction_class: str
    confidence: float
    model_type: str
    clinician_notes: Optional[str] = None
    original_image: Optional[str] = None  # Base64 string
    heatmap_image: Optional[str] = None   # Base64 string
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime):
        # Stored as UTC without a timezone; without one, browsers would read it as local time
        return value.replace(tzinfo=timezone.utc).isoformat()
