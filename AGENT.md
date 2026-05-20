# 🤖 AI Agent Guide: RAG Hospitalario

Este documento proporciona instrucciones y contexto para agentes de IA que trabajen en este repositorio.

## 🏗️ Arquitectura del Sistema

El proyecto es un sistema RAG (Retrieval-Augmented Generation) para consultas médicas, diseñado para funcionar con modelos locales o gratuitos de Hugging Face.

- **Backend:** FastAPI (Python 3.11+).
- **Vector Store:** ChromaDB (Persistente en `backend/chroma_db`).
- **Embeddings:** `all-MiniLM-L6-v2` (Local via `sentence-transformers`).
- **LLM:** `Qwen/Qwen2.5-7B-Instruct` (via Hugging Face Inference API).
- **Frontend:** React + Vite (en `frontend/`).

## 📁 Estructura de Archivos Clave

- `backend/main.py`: Punto de entrada único del backend. Contiene la lógica de extracción (pdfplumber), fragmentación, indexación y búsqueda RAG.
- `backend/requirements.txt`: Dependencias de Python.
- `frontend/`: Aplicación React para la interfaz de usuario.

## 🛠️ Flujos de Desarrollo

### Backend
1. **Entorno:** Siempre usar el entorno virtual en `backend/.venv`.
2. **Ejecución:** 
   - Directa: `python backend/main.py` (incluye bloque main con uvicorn).
   - Estándar: `uvicorn main:app --reload` desde la carpeta `backend/`.
3. **Variables de Entorno:**
   - `HF_TOKEN`: Obligatorio para la API de inferencia de Hugging Face.
   - `HF_MODEL`: Opcional (por defecto `Qwen/Qwen2.5-7B-Instruct`).

### Frontend
1. **Instalación:** `npm install` dentro de `frontend/`.
2. **Ejecución:** `npm run dev`.

## ⚠️ Consideraciones Técnicas

- **Persistencia:** ChromaDB guarda los datos en disco. No es necesario re-indexar los PDFs en cada reinicio.
- **OCR:** El sistema actual usa `pdfplumber` para texto digital. Para PDFs escaneados, se recomienda implementar `pytesseract` (ver sugerencia en README.md).
- **CORS:** Configurado para permitir todas las conexiones en desarrollo (`allow_origins=["*"]`).

## 📋 Tareas Comunes para Agentes

- **Añadir Endpoints:** Mantener la consistencia en `backend/main.py`.
- **Mejorar RAG:** Ajustar `CHUNK_SIZE` o `TOP_K` en las variables globales de `main.py`.
- **Depuración:** Verificar logs de Uvicorn y errores de conexión con Hugging Face.
