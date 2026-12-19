from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from .database import Base
from . import schemas

# SQLAlchemy database model
class DiagnosisRecord(Base):
    __tablename__ = "diagnosis_records"

    id = Column(Integer, primary_key=True, index=True)
    modality = Column(String(50), nullable=False)
    filename = Column(String(255), nullable=False)
    prediction_class = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    model_type = Column(String(100), nullable=False)
    clinician_notes = Column(Text, nullable=True)
    original_image = Column(Text, nullable=True)  # Holds base64 representation
    heatmap_image = Column(Text, nullable=True)   # Holds base64 representation
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

# CRUD methods
def get_diagnoses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(DiagnosisRecord).order_by(DiagnosisRecord.created_at.desc()).offset(skip).limit(limit).all()

def create_diagnosis(db: Session, diagnosis: schemas.DiagnosisCreate):
    db_record = DiagnosisRecord(
        modality=diagnosis.modality,
        filename=diagnosis.filename,
        prediction_class=diagnosis.prediction_class,
        confidence=diagnosis.confidence,
        model_type=diagnosis.model_type,
        clinician_notes=diagnosis.clinician_notes,
        original_image=diagnosis.original_image,
        heatmap_image=diagnosis.heatmap_image
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

def delete_diagnosis(db: Session, diagnosis_id: int):
    db_record = db.query(DiagnosisRecord).filter(DiagnosisRecord.id == diagnosis_id).first()
    if db_record:
        db.delete(db_record)
        db.commit()
        return True
    return False
