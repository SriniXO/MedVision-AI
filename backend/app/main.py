from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os

from .database import engine, Base, get_db
from . import crud, schemas, models

# Create database tables automatically
Base.metadata.create_all(bind=engine)

MAX_UPLOAD_BYTES = 10 * 1024 * 1024

app = FastAPI(
    title="MedVision AI - REST Inference API",
    version="1.0.0",
    description="Medical image analysis demo with Grad-CAM. The model is untrained: not for medical use."
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits local React connection
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "MedVision AI Inference API Online", "framework": "FastAPI", "engine": "PyTorch"}

@app.post("/api/predict")
async def predict_scan(
    file: UploadFile = File(...),
    modality: str = Form(...)
):
    if modality not in models.SCAN_CLASSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported scan type '{modality}'. Choose one of: {', '.join(models.SCAN_CLASSES)}"
        )

    # Read at most one byte past the limit, enough to tell that the file is too large
    image_bytes = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"The file is larger than {MAX_UPLOAD_BYTES // (1024 * 1024)} MB."
        )

    try:
        # Execute inference & generate Grad-CAM visualizations
        prediction_result = models.run_pytorch_inference(
            image_bytes=image_bytes,
            modality=modality
        )
        
        # Append original filename to response
        prediction_result["filename"] = file.filename
        
        return prediction_result
        
    except models.InvalidImageError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference pipeline failed: {str(e)}"
        )

@app.get("/api/history", response_model=List[schemas.DiagnosisResponse])
def get_diagnostic_history(db: Session = Depends(get_db)):
    try:
        records = crud.get_diagnoses(db)
        return records
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to read database logs: {str(e)}"
        )

@app.post("/api/history", response_model=schemas.DiagnosisResponse)
def save_diagnostic_record(
    record: schemas.DiagnosisCreate,
    db: Session = Depends(get_db)
):
    try:
        new_record = crud.create_diagnosis(db, record)
        return new_record
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save record to database: {str(e)}"
        )

@app.delete("/api/history/{id}")
def delete_diagnostic_record(id: int, db: Session = Depends(get_db)):
    success = crud.delete_diagnosis(db, id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Diagnostic log record with ID {id} not found."
        )
    return {"message": f"Successfully deleted record ID {id}"}
