import pytest
from fastapi.testclient import TestClient
import io
from PIL import Image

from app.main import app
from app.models import MODEL_NAME, XRAY_CLASSES

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "MedVision AI Inference API Online"

def test_get_history_empty():
    response = client.get("/api/history")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.parametrize("modality", XRAY_CLASSES)
def test_predict_each_xray_type(modality):
    # Construct a dummy image in memory to upload
    file = io.BytesIO()
    image = Image.new('RGB', (100, 100), color = 'red')
    image.save(file, 'jpeg')
    file.seek(0)
    
    # Send post file uploader request
    response = client.post(
        "/api/predict",
        files={"file": ("test_scan.jpg", file, "image/jpeg")},
        data={"modality": modality}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["modality"] == modality
    assert data["prediction_class"] in XRAY_CLASSES[modality]
    assert data["model_type"] == MODEL_NAME
    assert "not been trained" in data["model_explanation"]
    assert "confidence" in data
    assert "original_image_base64" in data
    assert "heatmap_image_base64" in data

def test_predict_rejects_non_xray_type():
    response = client.post(
        "/api/predict",
        files={"file": ("scan.jpg", b"unused", "image/jpeg")},
        data={"modality": "brain_mri"}
    )
    assert response.status_code == 400
