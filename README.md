# MedVision AI - Multi-Disease Medical Image Diagnosis System

MedVision AI is a premium, full-stack medical scanner diagnostic workstation. It classifies chest radiographs, brain MRI scans, skin lesions, and retinal scans, and renders Explainable AI (XAI) heatmaps using PyTorch-based Grad-CAM (Gradient-weighted Class Activation Mapping).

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
        ├── App.jsx           # Sidebar routing & navigation state
        └── components/
            ├── Dashboard.jsx # Metric widgets & shortcuts
            ├── Diagnose.jsx  # File uploading & interactive Grad-CAM blending
            ├── History.jsx   # Archive search & inspector modal
            ├── Analytics.jsx # SVG charts & architecture table
            └── Settings.jsx  # Network & database configurations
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

## Diagnostic Workflow & Features

1. **Dashboard Console**: View metrics such as scan totals, healthy ratios, and diagnostic throughput. Select a scanner module to launch the diagnostic cockpit.
2. **Scanner Module**:
   - Select modality (Chest X-ray, Brain MRI, Skin Lesion, Retinal scan).
   - Drag and drop a PNG/JPG medical scan.
   - Run predictions. PyTorch executes forward/backward passes to determine top classes and generate the Grad-CAM matrix.
   - **Grad-CAM Blending**: Adjust the console range slider to blend the Jet-heatmap transparently directly over the original diagnostic image.
   - **Commit Notes**: Write diagnostic notes and click `Commit to Diagnostics Ledger` to save the scan, classes, and base64 imagery to SQLite/PostgreSQL.
3. **Ledger History**: Search historical archives by patient notes, classification, or file name, filter by modality, delete records, and open the Rad-Viewer console to re-examine historical scans with the blend slider.
4. **Analytics**: Inspect real-time pathology distribution ratios, model performance specifications, and input matrix requirements.
