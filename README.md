# 🏥 RAG Hospitalario

Sistema de consulta médica inteligente con base de conocimiento en PDF.
Usa **100% modelos de Hugging Face** — sin dependencia de APIs propietarias de pago.

---

## Modelos utilizados

| Rol | Modelo | Dónde corre |
|-----|--------|-------------|
| **Embeddings** | `sentence-transformers/all-MiniLM-L6-v2` | Local (sin API key) |
| **Generación** | `Qwen/Qwen2.5-7B-Instruct` *(recomendado)* | HF Inference API (requiere HF_TOKEN) |

### Alternativas de generación
Cambia `HF_MODEL` a cualquiera de estos:

| Modelo | Características |
|--------|----------------|
| `Qwen/Qwen2.5-7B-Instruct` | ✅ Recomendado — gratis, excelente en español |
| `mistralai/Mistral-7B-Instruct-v0.3` | Alternativa sólida, gratis |
| `meta-llama/Llama-3.1-8B-Instruct` | Muy capaz, requiere aceptar licencia en HF |
| `Qwen/Qwen3-8B` | Más reciente, buen razonamiento |

---

## Arquitectura

```
┌──────────────────┐   REST/JSON   ┌─────────────────────────────────────────┐
│  Frontend React  │ ◄───────────► │  Backend FastAPI (:8000)                │
│  (Vite · :5173)  │               │                                         │
└──────────────────┘               │  PDF → pdfplumber → chunks              │
                                   │       ↓                                 │
                                   │  all-MiniLM-L6-v2 (local)              │
                                   │       ↓                                 │
                                   │  ChromaDB (vectorstore persistente)     │
                                   │       ↓ top-K chunks                   │
                                   │  HF Inference API → Qwen2.5-7B         │
                                   │       ↓                                 │
                                   │  Respuesta con 【referencias】          │
                                   └─────────────────────────────────────────┘
```

**Flujo RAG:**
1. PDF → extracción de texto página a página (`pdfplumber`)
2. Texto → chunks de 800 chars con solapamiento de 100 chars
3. Chunks → embeddings `all-MiniLM-L6-v2` → ChromaDB (similitud coseno)
4. Pregunta → top-5 chunks más similares → contexto para Qwen
5. Qwen genera respuesta citando fuentes con `【Fuente: archivo | Sección N】`

---

## Requisitos

- Python ≥ 3.10
- Node.js ≥ 18
- Token gratuito de Hugging Face: https://huggingface.co/settings/tokens

---

## Instalación

### 1. Backend

```bash
cd backend

python -m venv .venv
source .venv/bin/activate          # Linux/Mac
# .venv\Scripts\activate           # Windows

pip install -r requirements.txt

# ── Variables de entorno ──────────────────────────────────────
export HF_TOKEN="hf_xxxxxxxxxxxxxxxxxxxx"       # obligatorio
export HF_MODEL="Qwen/Qwen2.5-7B-Instruct"     # opcional (es el valor por defecto)

uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Documentación interactiva: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Estado, conteo de docs, modelo activo |
| `POST` | `/upload` | Sube PDF (multipart/form-data) |
| `POST` | `/ask` | Consulta RAG `{ "question": "..." }` |
| `GET` | `/documents` | Lista documentos indexados |
| `DELETE` | `/documents/{doc_id}` | Elimina un documento |

### Ejemplo `/ask`

```json
POST /ask  { "question": "¿Dosis de amoxicilina en neumonía pediátrica?" }

{
  "answer": "La dosis recomendada es de 40-90 mg/kg/día... 【Fuente: guia_neumonia.pdf | Sección 3】",
  "sources": [{ "filename": "guia_neumonia.pdf", "chunk_index": 2, "relevance_score": 91.2 }],
  "chunks_used": 3,
  "model_used": "Qwen/Qwen2.5-7B-Instruct"
}
```

---

## Para PDFs escaneados (sin texto digital)

Agrega OCR con `pytesseract`:

```bash
pip install pytesseract pdf2image
# + instalar Tesseract en el sistema: https://github.com/tesseract-ocr/tesseract
```

Reemplaza `extract_text_from_pdf` en `main.py`:

```python
from pdf2image import convert_from_bytes
import pytesseract

def extract_text_from_pdf(file_bytes: bytes) -> str:
    images = convert_from_bytes(file_bytes)
    return "\n\n".join(
        f"[Página {i+1}]\n{pytesseract.image_to_string(img, lang='spa')}"
        for i, img in enumerate(images)
    )
```

---

## Documentos recomendados

- Guías clínicas y protocolos hospitalarios
- Formularios de medicamentos y vademécums
- Manuales de procedimientos de enfermería
- Normativas de bioseguridad e INVIMA
- Literatura médica y revisiones sistemáticas

---

> ⚠ **Advertencia:** Herramienta de apoyo informativo para profesionales de la salud.
> No reemplaza el criterio médico clínico ni fuentes oficiales actualizadas.

---

## Estructura del proyecto

```
rag-medicina/
├── AGENT.md                 # Guía para agentes IA (español)
├── AGENTS.md                # Guía para agentes IA (inglés, comandos + estilo)
├── README.md                # Este documento
├── backend/
│   ├── main.py              # API FastAPI + lógica RAG completa
│   ├── requirements.txt     # Dependencias Python
│   └── chroma_db/           # Vectorstore ChromaDB (persistente)
├── frontend/
│   ├── index.html           # HTML de entrada
│   ├── main.jsx             # Entry point React
│   ├── App.jsx              # Componente principal (739 líneas)
│   ├── vite.config.js       # Configuración de Vite
│   ├── package.json         # Dependencias Node
│   ├── dist/                # Build de producción
│   └── src/
│       └── main.jsx         # Entry point duplicado (sin usar)
├── chroma_db/               # Copia del vectorstore (sobrante)
├── infra/                   # Placeholder para infraestructura
└── issues/
    └── white-screen-issue.md # Bug conocido (entry points duplicados)
```
