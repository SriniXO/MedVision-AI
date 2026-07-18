import pytest
from fastapi.testclient import TestClient
import io
from PIL import Image

from app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "MedVision AI Inference API Online"

def test_get_history_empty():
    response = client.get("/api/history")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_predict_endpoint_validation():
    # Construct a dummy image in memory to upload
    file = io.BytesIO()
    image = Image.new('RGB', (100, 100), color = 'red')
    image.save(file, 'jpeg')
    file.seek(0)
    
    # Send post file uploader request
    response = client.post(
        "/api/predict",
        files={"file": ("test_scan.jpg", file, "image/jpeg")},
        data={"modality": "chest_xray", "model_type": "EfficientNet-B0"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["modality"] == "chest_xray"
    assert "prediction_class" in data
    assert "confidence" in data
    assert "original_image_base64" in data
    assert "heatmap_image_base64" in data
