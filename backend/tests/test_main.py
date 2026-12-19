import io
from datetime import datetime, timezone

import numpy as np
import pytest
from PIL import Image

from app import main, models
from app.database import engine
from app.models import MODEL_NAME, SCAN_CLASSES


def image_bytes(fmt="JPEG", size=(100, 100)):
    buffer = io.BytesIO()
    Image.new("RGB", size, color="red").save(buffer, fmt)
    return buffer.getvalue()


def predict(client, content, modality="chest_xray"):
    return client.post(
        "/api/predict",
        files={"file": ("scan.jpg", content, "image/jpeg")},
        data={"modality": modality},
    )


def record(**changes):
    return {
        "modality": "chest_xray",
        "filename": "scan.jpg",
        "prediction_class": "Normal",
        "confidence": 0.5,
        "model_type": MODEL_NAME,
        "clinician_notes": "note",
        "original_image": "data:image/jpeg;base64,AAAA",
        "heatmap_image": "data:image/jpeg;base64,BBBB",
        **changes,
    }


def test_uses_temporary_database():
    assert engine.url.database.endswith("test.db")


def test_read_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "MedVision AI Inference API Online"


@pytest.mark.parametrize("modality", SCAN_CLASSES)
def test_predict_each_scan_type(client, modality):
    response = predict(client, image_bytes(), modality)
    assert response.status_code == 200
    data = response.json()
    assert data["modality"] == modality
    assert data["prediction_class"] in SCAN_CLASSES[modality]
    assert data["model_type"] == MODEL_NAME
    assert "not been trained" in data["model_explanation"]
    assert {p["class_name"] for p in data["class_probabilities"]} == set(SCAN_CLASSES[modality])
    assert sum(p["score"] for p in data["class_probabilities"]) == pytest.approx(1, abs=1e-4)
    assert data["original_image_base64"].startswith("data:image/jpeg;base64,")
    assert data["heatmap_image_base64"].startswith("data:image/jpeg;base64,")


def test_predict_accepts_png(client):
    assert predict(client, image_bytes("PNG")).status_code == 200


def test_predict_rejects_unknown_scan_type(client):
    assert predict(client, image_bytes(), "foot_ct").status_code == 400


@pytest.mark.parametrize("content", [
    b"",
    b"not an image",
    image_bytes()[:200],  # truncated
    image_bytes("GIF"),   # unsupported format
])
def test_predict_rejects_invalid_images(client, content):
    response = predict(client, content)
    assert response.status_code == 400
    assert "PNG or JPG" in response.json()["detail"]


def test_predict_rejects_large_files(client, monkeypatch):
    monkeypatch.setattr(main, "MAX_UPLOAD_BYTES", 100)
    assert predict(client, image_bytes()).status_code == 413


def test_predict_rejects_too_many_pixels(client, monkeypatch):
    monkeypatch.setattr(models, "MAX_IMAGE_PIXELS", 50 * 50)
    response = predict(client, image_bytes())
    assert response.status_code == 400
    assert "megapixels" in response.json()["detail"]


def test_16_bit_png_keeps_its_contrast():
    # 12-bit data stored in 16 bits, as X-ray exports often are
    ramp = np.linspace(0, 4095, 10000).reshape(100, 100).astype("uint16")
    buffer = io.BytesIO()
    Image.fromarray(ramp).save(buffer, "PNG")
    pixels = np.array(models.load_image(buffer.getvalue()))
    assert pixels.shape == (100, 100, 3)
    assert (pixels.min(), pixels.max()) == (0, 255)
    assert 120 < pixels.mean() < 135


def test_history_starts_empty(client):
    response = client.get("/api/history")
    assert response.status_code == 200
    assert response.json() == []


def test_save_list_and_delete_record(client):
    saved = client.post("/api/history", json=record())
    assert saved.status_code == 200
    body = saved.json()
    assert {key: body[key] for key in record()} == record()

    assert client.get("/api/history").json() == [body]

    assert client.delete(f"/api/history/{body['id']}").status_code == 200
    assert client.get("/api/history").json() == []


def test_created_at_is_sent_as_utc(client):
    created = datetime.fromisoformat(client.post("/api/history", json=record()).json()["created_at"])
    assert created.tzinfo is not None
    assert abs((datetime.now(timezone.utc) - created).total_seconds()) < 60


@pytest.mark.parametrize("changes", [
    {"modality": "foot_ct"},
    {"confidence": 1.5},
    {"confidence": -0.1},
    {"prediction_class": None},
])
def test_save_rejects_invalid_records(client, changes):
    assert client.post("/api/history", json=record(**changes)).status_code == 422
    assert client.get("/api/history").json() == []


def test_delete_missing_record(client):
    assert client.delete("/api/history/999").status_code == 404
