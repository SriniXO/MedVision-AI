# MedVision AI - Medical Image Analysis Demo

MedVision AI is a full-stack app for analysing X-rays, brain MRIs, skin images and retinal scans, and showing Grad-CAM (Gradient-weighted Class Activation Mapping) heatmaps.

> **Untrained demo, not for medical use.** No trained model is included. Every prediction and heatmap comes from a network with random weights and has no medical meaning.

| Scan type | Planned findings |
|---|---|
| Chest X-ray | Pneumonia, Tuberculosis, Normal |
| Limb bone X-ray | Fracture, Normal |
| Knee X-ray | Osteoarthritis, Normal |
| Spine X-ray | Vertebral Fracture, Scoliosis, Normal |
| Dental X-ray | Dental Caries, Periapical Lesion, Impacted Tooth, Normal |
| Abdominal X-ray | Bowel Obstruction, Kidney Stones, Normal |
| Brain MRI | Glioma, Meningioma, Pituitary Tumor, No Tumor |
| Skin lesion | Melanoma, Basal Cell Carcinoma, Nevus (benign mole) |
| Retinal scan | Severe or Mild Diabetic Retinopathy, Normal Retina |

---

## Technical Architecture

- **Frontend**: React 18, Vite, Vanilla CSS (Premium glassmorphic dashboard, dual-image blending slider, dynamic stats, historical review logs).
- **Backend**: FastAPI (Python), REST APIs, SQLAlchemy, SQLite (developer default) / PostgreSQL support.
- **Deep Learning Engine**: PyTorch, OpenCV, autograd hooks for Grad-CAM.

---

## Folder Directory Structure

```text
Medivision-AI/
├── docker-compose.yml        # Multi-container orchestration
├── README.md                 # User guide documentation
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt      # Python dependencies
│   ├── app/
│   │   ├── main.py           # FastAPI entrypoint & router mapping
│   │   ├── models.py         # PyTorch CNN structure & Grad-CAM hooks
│   │   ├── database.py       # SQLAlchemy engine and session pool
│   │   ├── schemas.py        # Pydantic schemas
│   │   └── crud.py           # Database transaction queries
│   └── tests/
│       └── test_main.py      # Unit testing framework
└── frontend/
    ├── Dockerfile
    ├── nginx.conf            # SPA routing & reverse proxy mapping
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── index.css         # Glassmorphic stylesheet
        ├── scanTypes.js     # Supported scan types
        ├── App.jsx           # Sidebar routing & navigation state
        └── components/
            ├── Dashboard.jsx # Metric widgets & shortcuts
            ├── Diagnose.jsx  # File uploading & interactive Grad-CAM blending
            ├── History.jsx   # Archive search & inspector modal
            ├── Analytics.jsx # SVG charts & architecture table
            └── Settings.jsx  # Backend connection
```

---

## Installation & Setup Instructions

### 1. Backend Service Setup (FastAPI + PyTorch)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install package dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend API will start at **http://localhost:8000** (Swagger documentation is accessible at http://localhost:8000/docs).

### 2. Frontend App Setup (React + Vite)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React developer server:
   ```bash
   npm run dev
   ```
   Open **http://localhost:3000** in your browser. (API requests are automatically reverse-proxied to http://localhost:8000).

---

### 3. Running Tests

```bash
cd backend
python -m pytest tests
```

Tests use a temporary database. GitHub Actions runs them and the frontend build on every push and pull request.

### 4. Docker

```bash
docker compose up --build
```

The app is served at **http://localhost**. The SQLite database is kept in the `medvision_data` volume.

---

## Diagnostic Workflow & Features

1. **Dashboard**: View counts of saved records and choose a scan type.
2. **Scan Console**:
   - Select the scan type and upload a PNG/JPG image (up to 10 MB).
   - Run the analysis. If it fails, the app shows an error and no result.
   - **Grad-CAM Blending**: Adjust the slider to blend the heatmap over the original image.
   - **Notes**: Write notes and click `Commit to Diagnostics Ledger` to save the record. If saving fails, the app says so.
3. **Ledger History**: Search historical archives by patient notes, classification, or file name, filter by scan type, delete records, and open the Rad-Viewer console to re-examine historical scans with the blend slider.
4. **Analytics**: View saved record counts and the training status of each scan type.
