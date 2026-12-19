FROM python:3.12-slim

WORKDIR /workspace

# Install system dependencies if required
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY app/ ./app/

# Expose FastAPI default port
EXPOSE 8000

RUN mkdir -p /data

# Keep the database outside the code folder so a volume can't hide the code
ENV DATABASE_URL=sqlite:////data/medvision.db

# Run uvicorn server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
