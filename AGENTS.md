# AGENTS.md — RAG Hospitalario

Project: Medical RAG (Retrieval-Augmented Generation) system.
Backend: FastAPI (Python 3.11+) + ChromaDB + Hugging Face Inference API.
Frontend: React 18 + Vite 6 (plain JSX, no TypeScript).

## Build / Run / Test Commands

### Backend (Python)
```bash
# Activate venv first
source backend/.venv/Scripts/activate      # Git Bash
backend\.venv\Scripts\activate              # CMD

# Install deps
pip install -r backend/requirements.txt

# Run dev server (with hot reload)
# From backend/ dir:
uvicorn main:app --reload --host 0.0.0.0 --port 8000
# Or from root:
python backend/main.py

# No test framework is configured — no pytest, no test files exist.
# No linter/formatter configured (no ruff, black, flake8).
```

### Frontend (React/Vite)
```bash
cd frontend
npm install        # install deps
npm run dev        # dev server (Vite :5173)
npm run build      # production build → frontend/dist/
npm run preview    # preview production build

# No test framework is configured — no vitest, jest, or test files.
# No linter/formatter configured (no eslint, prettier).
```

### Environment Variables
- `HF_TOKEN` (required): Hugging Face API token
- `HF_MODEL` (optional, default: `Qwen/Qwen2.5-7B-Instruct`)

## Code Style Guidelines

### Backend (Python) — `backend/main.py`
All backend logic lives in a single file. Follow these patterns:

- **Imports**: stdlib first (`os`, `uuid`, `io`), then third-party (`fastapi`, `chromadb`, `pdfplumber`, `requests`), then `typing`. Each import on its own line.
- **Constants**: `UPPER_SNAKE_CASE` at module top (e.g. `CHUNK_SIZE = 800`, `TOP_K = 5`).
- **Pydantic models**: Simple `BaseModel` subclasses for request/response types.
- **Functions**: `snake_case` with full type hints on params and return values. Use `async def` for I/O-bound endpoints (upload, ask), sync def for simple queries.
- **Error handling**: Raise `HTTPException` with explicit status codes (`400`, `404`, `413`, `422`). External API calls go in try/except with specific status handling. Never let unhandled exceptions propagate.
- **Docstrings**: Module-level triple-quoted docstring describing architecture. No function-level docstrings unless needed.
- **Comments**: Section separators using `# ─── ... ───` for readability.
- **ChromaDB**: Use `SentenceTransformerEmbeddingFunction` (local), `PersistentClient`, `cosine` space.
- **LLM calls**: OpenAI-compatible HF endpoint, temperature 0.3, max_tokens 1024. Detailed `SYSTEM_PROMPT` with medical safety rules.

### Frontend (JSX/React) — `frontend/`
- **Imports**: Named imports from React only (`useState`, `useRef`, `useEffect`). No default React import (Vite auto-JSX runtime). No external UI libraries.
- **Component style**: Functional components with hooks. Single default export per file. Small helper components in same file (e.g. `Toast`, `Spinner`, `AnswerText`).
- **State**: Local `useState` only (no Redux/Zustand). `useRef` for DOM refs. `useEffect` for init/auto-scroll.
- **Naming**: `camelCase` for variables/functions, `PascalCase` for components. Constants at module top.
- **Styling**: Inline `styles` object with `C` color palette object. Navn teal/red/gray clinical theme. No CSS modules, styled-components, or Tailwind.
- **API calls**: Raw `fetch()` with `API_URL` constant. try/catch with `showToast` helper. No axios.
- **Error handling**: Try/catch in async functions with user-facing toast messages. Empty states handled declaratively.
- **JSX**: Declarative rendering with `&&` and ternaries. No separate render methods.

### General
- **No TypeScript** — all files are `.py` or `.jsx`/`.js`.
- **No tests** exist. If adding tests, use `pytest` (backend) or `vitest` (frontend) — check existing patterns first.
- **No linter** is configured. Maintain consistent style manually.
- **Font**: IBM Plex Sans (loaded via Google Fonts `@import` in a `<style>` tag).

## Architecture Notes
- Backend runs on `:8000`, frontend on `:5173` (Vite proxy to `localhost:8000`).
- ChromaDB persists to disk at `backend/chroma_db/` — no re-indexing on restart.
- PDF extraction via `pdfplumber` (digital text only). For scanned PDFs, implement `pytesseract`.
- CORS wide open (`allow_origins=["*"]`) — tighten for production.
- Duplicate `frontend/src/main.jsx` exists (unused entry point).

## See Also
- `AGENT.md` — Spanish-language agent guide with system overview
- `README.md` — full project documentation
- `issues/white-screen-issue.md` — known bug with duplicate entry points
