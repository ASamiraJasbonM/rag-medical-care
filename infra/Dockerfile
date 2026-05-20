# ============================================================
# Stage 1: Build frontend (React + Vite)
# ============================================================
FROM node:20-alpine AS frontend-build

WORKDIR /build/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


# ============================================================
# Stage 2: Backend (FastAPI + ChromaDB + HF Inference)
# ============================================================
FROM python:3.11-slim

WORKDIR /app

# ── System deps ──────────────────────────────────────────────
RUN apt-get update && apt-get install -y --no-install-recommends \
    # pdfplumber / PyMuPDF / PIL dependencies
    libgl1-mesa-glx libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# ── Python deps ──────────────────────────────────────────────
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ── Application code ─────────────────────────────────────────
COPY backend/ .

# ── Built frontend (served as static files by FastAPI) ───────
COPY --from=frontend-build /build/frontend/dist ./static

# ── Runtime ──────────────────────────────────────────────────
EXPOSE 8000

# Pre-descarga del modelo de embeddings (opcional, se descarga solo al primer uso)
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')" 2>/dev/null || true

ENV PYTHONUNBUFFERED=1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
