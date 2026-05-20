"""
RAG Hospitalario - Backend FastAPI
Sistema de consulta médica con base de conocimiento en PDF

Modelos:
  - Embeddings : sentence-transformers/all-MiniLM-L6-v2  (local, sin API key)
  - Generación : Qwen/Qwen2.5-7B-Instruct via HF Inference API
                 Alternativas: mistralai/Mistral-7B-Instruct-v0.3
                               meta-llama/Llama-3.1-8B-Instruct
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import chromadb
from chromadb.utils import embedding_functions
import pdfplumber
import os
import uuid
import io
import requests
from typing import Optional

# ─────────────────────────────────────────────
# Configuración
# ─────────────────────────────────────────────
app = FastAPI(title="RAG Hospitalario API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Token de Hugging Face (https://huggingface.co/settings/tokens)
HF_TOKEN = os.environ.get("HF_TOKEN", "")

# Modelo de generación — cambia con la variable de entorno HF_MODEL
# Opciones recomendadas:
#   "Qwen/Qwen2.5-7B-Instruct"            ← recomendado (gratis, excelente en español)
#   "mistralai/Mistral-7B-Instruct-v0.3"   ← alternativa sólida
#   "meta-llama/Llama-3.1-8B-Instruct"     ← requiere aceptar licencia en HF
HF_MODEL = os.environ.get("HF_MODEL", "Qwen/Qwen2.5-7B-Instruct")

CHROMA_PATH = "./chroma_db"
COLLECTION_NAME = "hospital_docs"
CHUNK_SIZE = 800
CHUNK_OVERLAP = 100
TOP_K = 5


# ─────────────────────────────────────────────
# ChromaDB con embeddings locales (sin API key)
# ─────────────────────────────────────────────
ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
collection = chroma_client.get_or_create_collection(
    name=COLLECTION_NAME,
    embedding_function=ef,
    metadata={"hnsw:space": "cosine"},
)


# ─────────────────────────────────────────────
# Modelos Pydantic
# ─────────────────────────────────────────────
class QuestionRequest(BaseModel):
    question: str


# ─────────────────────────────────────────────
# Utilidades: PDF → chunks
# ─────────────────────────────────────────────


def extract_text_from_pdf(file_bytes: bytes) -> str:
    pages = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if text and text.strip():
                pages.append(f"[Página {i + 1}]\n{text.strip()}")
    return "\n\n".join(pages)


def chunk_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP):
    chunks, start = [], 0
    while start < len(text):
        end = start + size
        chunk = text[start:end]
        if end < len(text):
            cut = chunk.rfind("\n")
            if cut < size * 0.6:
                cut = chunk.rfind(" ")
            if cut > 0:
                chunk = chunk[:cut]
                end = start + cut
        chunk = chunk.strip()
        if len(chunk) > 60:
            chunks.append(chunk)
        start = end - overlap
    return chunks


# ─────────────────────────────────────────────
# Generación con Hugging Face Inference API
# ─────────────────────────────────────────────

SYSTEM_PROMPT = """Eres un asistente médico hospitalario especializado y riguroso.
Tu función es responder preguntas de profesionales de la salud basándote ÚNICAMENTE
en los fragmentos de documentos proporcionados en el contexto.

REGLAS:
1. Responde solo con información presente en el contexto.
2. Cita las fuentes usando el formato 【Fuente: nombre_archivo | Sección N】.
3. Si la información no está en los documentos, responde:
   "Esta información no se encuentra en los documentos disponibles."
4. Usa terminología médica apropiada.
5. Nunca inventes información médica.
6. Si hay contradicciones entre documentos, señálalas explícitamente.

Formato: respuesta directa primero, luego detalle con referencias."""


def call_hf_inference(context: str, question: str) -> str:
    if not HF_TOKEN:
        return (
            "⚠ No se encontró HF_TOKEN en el entorno. "
            "Configura la variable de entorno con tu token de Hugging Face: "
            "https://huggingface.co/settings/tokens"
        )

    headers = {
        "Authorization": f"Bearer {HF_TOKEN}",
        "Content-Type": "application/json",
    }

    user_content = (
        f"Contexto de los documentos médicos:\n\n{context}\n\n---\n\n"
        f"Pregunta: {question}\n\n"
        "Responde basándote exclusivamente en el contexto anterior, "
        "citando las fuentes con 【】."
    )

    payload = {
        "model": HF_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_content},
        ],
        "max_tokens": 1024,
        "temperature": 0.3,
    }

    # Endpoint OpenAI-compatible de HF (funciona con Qwen, Mistral, Llama)
    chat_url = "https://api-inference.huggingface.co/v1/chat/completions"

    try:
        r = requests.post(chat_url, headers=headers, json=payload, timeout=90)
        r.raise_for_status()
        data = r.json()
        return data["choices"][0]["message"]["content"].strip()

    except requests.exceptions.HTTPError as e:
        status = e.response.status_code if e.response else "?"
        if status == 503:
            return (
                f"⚠ El modelo {HF_MODEL} está cargando. "
                "Espera unos segundos y vuelve a intentarlo."
            )
        if status == 401:
            return "⚠ Token de Hugging Face inválido. Verifica HF_TOKEN."
        if status == 402:
            return (
                f"⚠ El modelo {HF_MODEL} requiere plan de pago en HF. "
                "Cambia HF_MODEL a 'Qwen/Qwen2.5-7B-Instruct'."
            )
        return f"⚠ Error HTTP {status} al llamar a Hugging Face: {e}"

    except Exception as e:
        return f"⚠ Error al conectar con Hugging Face Inference API: {e}"


# ─────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "docs_in_db": collection.count(),
        "model": HF_MODEL,
        "hf_token_set": bool(HF_TOKEN),
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Solo se aceptan archivos PDF.")

    file_bytes = await file.read()
    if len(file_bytes) > 50 * 1024 * 1024:
        raise HTTPException(413, "El archivo supera 50 MB.")

    try:
        text = extract_text_from_pdf(file_bytes)
    except Exception as e:
        raise HTTPException(422, f"Error al procesar el PDF: {e}")

    if not text.strip():
        raise HTTPException(
            422,
            "No se pudo extraer texto. El PDF puede ser una imagen escaneada sin OCR.",
        )

    chunks = chunk_text(text)
    doc_id = str(uuid.uuid4())[:8]
    filename = file.filename

    ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "doc_id": doc_id,
            "filename": filename,
            "chunk_index": i,
            "total_chunks": len(chunks),
        }
        for i in range(len(chunks))
    ]

    collection.add(documents=chunks, ids=ids, metadatas=metadatas)

    return {
        "success": True,
        "doc_id": doc_id,
        "filename": filename,
        "num_chunks": len(chunks),
        "preview": (chunks[0][:300] + "...") if chunks else "",
    }


@app.post("/ask")
async def ask_question(req: QuestionRequest):
    if collection.count() == 0:
        raise HTTPException(404, "No hay documentos. Carga PDFs primero.")

    results = collection.query(
        query_texts=[req.question],
        n_results=min(TOP_K, collection.count()),
        include=["documents", "metadatas", "distances"],
    )

    docs = results["documents"][0]
    metas = results["metadatas"][0]
    distances = results["distances"][0]

    relevant = [
        (doc, meta, dist)
        for doc, meta, dist in zip(docs, metas, distances)
        if dist < 0.7
    ]

    if not relevant:
        return {
            "answer": "No encontré información relevante en los documentos disponibles.",
            "sources": [],
            "chunks_used": 0,
        }

    context_parts = []
    sources_map = {}

    for doc, meta, dist in relevant:
        fname = meta["filename"]
        chunk_idx = meta["chunk_index"]
        key = f"{fname}|{chunk_idx}"
        sources_map[key] = {
            "filename": fname,
            "chunk_index": chunk_idx,
            "relevance_score": round((1 - dist) * 100, 1),
            "preview": (doc[:200] + "...") if len(doc) > 200 else doc,
        }
        context_parts.append(f"【Fuente: {fname} | Sección {chunk_idx + 1}】\n{doc}")

    context = "\n\n---\n\n".join(context_parts)
    answer = call_hf_inference(context, req.question)

    return {
        "answer": answer,
        "sources": list(sources_map.values()),
        "chunks_used": len(relevant),
        "question": req.question,
        "model_used": HF_MODEL,
    }


@app.get("/documents")
def list_documents():
    if collection.count() == 0:
        return {"documents": [], "total_chunks": 0}

    all_items = collection.get(include=["metadatas", "documents"])
    docs_map = {}

    for meta, doc in zip(all_items["metadatas"], all_items["documents"]):
        key = f"{meta['doc_id']}_{meta['filename']}"
        if key not in docs_map:
            docs_map[key] = {
                "doc_id": meta["doc_id"],
                "filename": meta["filename"],
                "num_chunks": 0,
                "preview": (doc[:300] + "...") if len(doc) > 300 else doc,
            }
        docs_map[key]["num_chunks"] += 1

    return {"documents": list(docs_map.values()), "total_chunks": collection.count()}


@app.delete("/documents/{doc_id}")
def delete_document(doc_id: str):
    all_items = collection.get(include=["metadatas"])
    ids_to_delete = [
        id_
        for id_, meta in zip(all_items["ids"], all_items["metadatas"])
        if meta.get("doc_id") == doc_id
    ]

    if not ids_to_delete:
        raise HTTPException(404, "Documento no encontrado.")

    collection.delete(ids=ids_to_delete)
    return {"success": True, "deleted_chunks": len(ids_to_delete)}


# ─────────────────────────────────────────────
# Servir frontend estático (solo en Docker/producción)
# ─────────────────────────────────────────────
import os

static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
