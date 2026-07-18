from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class ProbabilityItem(BaseModel):
    class_name: str
    score: float

class DiagnosisCreate(BaseModel):
    modality: str
    filename: str
    prediction_class: str
    confidence: float
    model_type: str
    clinician_notes: Optional[str] = None
    original_image: Optional[str] = None  # Base64 string
    heatmap_image: Optional[str] = None   # Base64 string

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

    class Config:
        from_attributes = True
