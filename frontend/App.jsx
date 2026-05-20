import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:8000";

// ─── Paleta clínica ───────────────────────────────────────────────────────────
const C = {
  navy: "#0B2D6E",
  navyMid: "#1A4A9E",
  navyLight: "#D6E4FF",
  teal: "#0D7A6E",
  tealLight: "#D1F5F1",
  red: "#C0392B",
  redLight: "#FDECEA",
  gray50: "#F7F8FA",
  gray100: "#ECEEF2",
  gray300: "#BCC0CC",
  gray500: "#6B7280",
  gray700: "#374151",
  white: "#FFFFFF",
  amber: "#B45309",
  amberLight: "#FEF3C7",
};

const styles = {
  app: {
    fontFamily: "'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif",
    minHeight: "100vh",
    background: C.gray50,
    color: C.gray700,
    display: "flex",
    flexDirection: "column",
  },

  // Header
  header: {
    background: C.navy,
    color: C.white,
    padding: "0 2rem",
    height: "64px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 2px 8px rgba(11,45,110,0.18)",
    flexShrink: 0,
  },
  headerIcon: { fontSize: "22px" },
  headerTitle: { fontSize: "17px", fontWeight: 600, letterSpacing: "-0.01em" },
  headerSub: { fontSize: "11px", opacity: 0.6, marginLeft: "2px" },
  modelBadge: {
    fontSize: "11px", opacity: 0.75, marginLeft: "8px",
    background: "rgba(255,255,255,0.12)", borderRadius: "4px",
    padding: "2px 7px", fontFamily: "monospace",
  },

  // Layout
  layout: {
    display: "flex",
    flex: 1,
    gap: 0,
    overflow: "hidden",
    height: "calc(100vh - 64px)",
  },

  // Sidebar
  sidebar: {
    width: "300px",
    flexShrink: 0,
    background: C.white,
    borderRight: `1px solid ${C.gray100}`,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  sidebarHeader: {
    padding: "16px 20px 12px",
    borderBottom: `1px solid ${C.gray100}`,
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    color: C.gray500,
    textTransform: "uppercase",
  },
  uploadZone: {
    margin: "16px",
    border: `1.5px dashed ${C.gray300}`,
    borderRadius: "10px",
    padding: "20px 16px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: C.gray50,
  },
  uploadZoneHover: {
    borderColor: C.navyMid,
    background: C.navyLight,
  },
  docList: {
    flex: 1,
    overflowY: "auto",
    padding: "8px 12px 16px",
  },
  docCard: {
    background: C.gray50,
    border: `1px solid ${C.gray100}`,
    borderRadius: "8px",
    padding: "10px 12px",
    marginBottom: "8px",
    position: "relative",
  },
  docName: { fontSize: "13px", fontWeight: 500, color: C.navy, marginBottom: "2px" },
  docMeta: { fontSize: "11px", color: C.gray500 },
  deleteBtn: {
    position: "absolute",
    top: "8px",
    right: "8px",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: C.gray300,
    fontSize: "16px",
    lineHeight: 1,
    padding: "2px 4px",
    borderRadius: "4px",
    transition: "all 0.15s",
  },

  // Chat area
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 32px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  // Mensaje usuario
  userBubble: {
    alignSelf: "flex-end",
    maxWidth: "70%",
    background: C.navy,
    color: C.white,
    borderRadius: "16px 16px 4px 16px",
    padding: "12px 16px",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  // Mensaje asistente
  assistantMsg: {
    alignSelf: "flex-start",
    maxWidth: "85%",
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
  },
  botAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: C.navy,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: C.white,
    fontSize: "16px",
    flexShrink: 0,
    marginTop: "2px",
  },
  assistantBubble: {
    background: C.white,
    border: `1px solid ${C.gray100}`,
    borderRadius: "4px 16px 16px 16px",
    padding: "14px 16px",
    fontSize: "14px",
    lineHeight: 1.7,
    color: C.gray700,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
  },

  // Sources
  sourcesBox: {
    marginTop: "10px",
    background: C.navyLight,
    border: `1px solid ${C.navyMid}20`,
    borderRadius: "8px",
    padding: "10px 12px",
  },
  sourcesTitle: { fontSize: "11px", fontWeight: 600, color: C.navyMid, marginBottom: "6px", letterSpacing: "0.06em", textTransform: "uppercase" },
  sourceItem: {
    fontSize: "12px",
    color: C.navy,
    padding: "4px 0",
    borderBottom: `1px solid ${C.navyMid}15`,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  relevancePill: {
    background: C.navy,
    color: C.white,
    fontSize: "10px",
    padding: "2px 7px",
    borderRadius: "20px",
    fontWeight: 500,
  },

  // Input area
  inputArea: {
    padding: "16px 32px 24px",
    background: C.white,
    borderTop: `1px solid ${C.gray100}`,
    display: "flex",
    gap: "10px",
    alignItems: "flex-end",
  },
  textarea: {
    flex: 1,
    resize: "none",
    border: `1.5px solid ${C.gray300}`,
    borderRadius: "10px",
    padding: "10px 14px",
    fontSize: "14px",
    fontFamily: "inherit",
    color: C.gray700,
    outline: "none",
    lineHeight: 1.5,
    minHeight: "44px",
    maxHeight: "140px",
    overflowY: "auto",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    height: "44px",
    width: "44px",
    background: C.navy,
    border: "none",
    borderRadius: "10px",
    color: C.white,
    cursor: "pointer",
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.2s",
    flexShrink: 0,
  },

  // Empty state
  emptyState: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    color: C.gray500,
    textAlign: "center",
    padding: "40px",
  },
  emptyIcon: { fontSize: "48px", opacity: 0.3 },
  emptyTitle: { fontSize: "16px", fontWeight: 500, color: C.gray700 },
  emptyDesc: { fontSize: "13px", maxWidth: "300px", lineHeight: 1.6 },

  // Toast
  toast: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    padding: "12px 18px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: 500,
    zIndex: 1000,
    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    animation: "slideUp 0.3s ease",
  },

  // Spinner
  spinner: {
    width: "16px",
    height: "16px",
    border: `2px solid ${C.navyLight}`,
    borderTop: `2px solid ${C.navy}`,
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
    display: "inline-block",
  },
};

// ─── Componentes auxiliares ────────────────────────────────────────────────────

function Toast({ msg, type }) {
  if (!msg) return null;
  const bg = type === "error" ? C.redLight : type === "warn" ? C.amberLight : C.tealLight;
  const color = type === "error" ? C.red : type === "warn" ? C.amber : C.teal;
  const icon = type === "error" ? "⚠" : type === "warn" ? "ℹ" : "✓";
  return (
    <div style={{ ...styles.toast, background: bg, color }}>
      <span>{icon}</span> {msg}
    </div>
  );
}

function Spinner() {
  return <div style={styles.spinner} />;
}

function AnswerText({ text }) {
  // Resaltar referencias 【...】
  const parts = text.split(/(【[^】]+】)/g);
  return (
    <span>
      {parts.map((p, i) =>
        p.startsWith("【") ? (
          <mark
            key={i}
            style={{
              background: C.navyLight,
              color: C.navy,
              borderRadius: "4px",
              padding: "0 4px",
              fontSize: "12px",
              fontWeight: 500,
              fontStyle: "normal",
            }}
          >
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </span>
  );
}

// ─── App principal ─────────────────────────────────────────────────────────────

export default function HospitalRAG() {
  const [docs, setDocs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [activeModel, setActiveModel] = useState("");

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3500);
  }

  async function fetchDocs() {
    try {
      const [rDocs, rHealth] = await Promise.all([
        fetch(`${API_URL}/documents`),
        fetch(`${API_URL}/health`),
      ]);
      const d = await rDocs.json();
      const h = await rHealth.json();
      setDocs(d.documents || []);
      if (h.model) setActiveModel(h.model.split("/").pop());
    } catch {
      // servidor no disponible aún
    }
  }

  async function handleUpload(files) {
    const pdfs = Array.from(files).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (pdfs.length === 0) {
      showToast("Solo se aceptan archivos PDF.", "warn");
      return;
    }

    setUploading(true);
    let ok = 0;
    for (const file of pdfs) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const r = await fetch(`${API_URL}/upload`, { method: "POST", body: fd });
        if (!r.ok) {
          const e = await r.json();
          showToast(e.detail || "Error al subir el archivo.", "error");
          continue;
        }
        ok++;
      } catch {
        showToast("No se pudo conectar con el servidor.", "error");
      }
    }

    setUploading(false);
    if (ok > 0) {
      showToast(`${ok} documento${ok > 1 ? "s" : ""} indexado${ok > 1 ? "s" : ""} correctamente.`);
      await fetchDocs();
    }
  }

  async function handleDelete(docId, filename) {
    try {
      await fetch(`${API_URL}/documents/${docId}`, { method: "DELETE" });
      showToast(`"${filename}" eliminado.`, "warn");
      await fetchDocs();
    } catch {
      showToast("Error al eliminar el documento.", "error");
    }
  }

  async function handleAsk() {
    if (!question.trim() || loading) return;
    const q = question.trim();
    setQuestion("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setLoading(true);

    try {
      const r = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      if (!r.ok) {
        const e = await r.json();
        setMessages((m) => [...m, { role: "error", text: e.detail || "Error en la consulta." }]);
        setLoading(false);
        return;
      }

      const data = await r.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.answer,
          sources: data.sources || [],
          chunksUsed: data.chunks_used,
          modelUsed: data.model_used || "",
        },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "error", text: "No se pudo conectar con el servidor." }]);
    }

    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #c1c5d0; border-radius: 8px; }
        textarea:focus { border-color: ${C.navy} !important; }
      `}</style>

      <div style={styles.app}>
        {/* Header */}
        <header style={styles.header}>
          <span style={styles.headerIcon}>🏥</span>
          <div>
            <div style={styles.headerTitle}>RAG Hospitalario</div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={styles.headerSub}>Sistema de consulta médica · HF</span>
              {activeModel && <span style={styles.modelBadge}>{activeModel}</span>}
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{
              background: docs.length > 0 ? C.tealLight : C.gray100,
              color: docs.length > 0 ? C.teal : C.gray500,
              fontSize: "12px",
              fontWeight: 500,
              padding: "4px 10px",
              borderRadius: "20px",
            }}>
              {docs.length} doc{docs.length !== 1 ? "s" : ""} indexado{docs.length !== 1 ? "s" : ""}
            </span>
          </div>
        </header>

        <div style={styles.layout}>
          {/* Sidebar */}
          <aside style={styles.sidebar}>
            <div style={styles.sidebarHeader}>Base de conocimiento</div>

            {/* Upload zone */}
            <div
              style={{ ...styles.uploadZone, ...(dragOver ? styles.uploadZoneHover : {}) }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleUpload(e.dataTransfer.files);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                multiple
                style={{ display: "none" }}
                onChange={(e) => handleUpload(e.target.files)}
              />
              {uploading ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <Spinner />
                  <span style={{ fontSize: "12px", color: C.gray500 }}>Indexando PDF...</span>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>📄</div>
                  <div style={{ fontSize: "13px", fontWeight: 500, color: C.navy }}>
                    Cargar PDFs médicos
                  </div>
                  <div style={{ fontSize: "11px", color: C.gray500, marginTop: "4px" }}>
                    Arrastra o haz clic · Máx 50 MB
                  </div>
                </>
              )}
            </div>

            {/* Document list */}
            <div style={styles.docList}>
              {docs.length === 0 ? (
                <div style={{ textAlign: "center", color: C.gray500, fontSize: "12px", paddingTop: "12px" }}>
                  No hay documentos indexados
                </div>
              ) : (
                docs.map((doc) => (
                  <div key={doc.doc_id} style={styles.docCard}>
                    <button
                      style={styles.deleteBtn}
                      title="Eliminar"
                      onClick={() => handleDelete(doc.doc_id, doc.filename)}
                    >×</button>
                    <div style={styles.docName} title={doc.filename}>
                      {doc.filename.length > 28 ? doc.filename.slice(0, 25) + "..." : doc.filename}
                    </div>
                    <div style={styles.docMeta}>{doc.num_chunks} secciones indexadas</div>
                  </div>
                ))
              )}
            </div>

            {/* Disclaimer */}
            <div style={{
              margin: "0 12px 12px",
              background: C.amberLight,
              border: `1px solid ${C.amber}30`,
              borderRadius: "8px",
              padding: "8px 10px",
              fontSize: "11px",
              color: C.amber,
              lineHeight: 1.5,
            }}>
              ⚠ Uso exclusivo para profesionales de la salud. No reemplaza el criterio médico clínico.
            </div>
          </aside>

          {/* Chat area */}
          <main style={styles.chatArea}>
            <div style={styles.messages}>
              {messages.length === 0 ? (
                <div style={styles.emptyState}>
                  <div style={styles.emptyIcon}>🔬</div>
                  <div style={styles.emptyTitle}>Consulta la base de conocimiento</div>
                  <div style={styles.emptyDesc}>
                    Carga documentos PDF en el panel izquierdo y realiza preguntas clínicas. El sistema citará las fuentes de cada respuesta.
                  </div>
                  {docs.length === 0 && (
                    <div style={{
                      marginTop: "16px",
                      background: C.navyLight,
                      color: C.navy,
                      borderRadius: "8px",
                      padding: "10px 16px",
                      fontSize: "13px",
                      fontWeight: 500,
                    }}>
                      ← Comienza cargando un PDF médico
                    </div>
                  )}
                </div>
              ) : (
                messages.map((msg, i) => {
                  if (msg.role === "user") {
                    return (
                      <div key={i} style={styles.userBubble}>{msg.text}</div>
                    );
                  }
                  if (msg.role === "error") {
                    return (
                      <div key={i} style={{
                        alignSelf: "flex-start",
                        background: C.redLight,
                        color: C.red,
                        border: `1px solid ${C.red}20`,
                        borderRadius: "10px",
                        padding: "12px 16px",
                        fontSize: "13px",
                        maxWidth: "70%",
                      }}>
                        ⚠ {msg.text}
                      </div>
                    );
                  }
                  return (
                    <div key={i} style={styles.assistantMsg}>
                      <div style={styles.botAvatar}>🩺</div>
                      <div>
                        <div style={styles.assistantBubble}>
                          <AnswerText text={msg.text} />
                        </div>
                        {msg.sources && msg.sources.length > 0 && (
                          <div style={styles.sourcesBox}>
                            <div style={styles.sourcesTitle}>Fuentes consultadas</div>
                            {msg.sources.map((s, si) => (
                              <div key={si} style={{
                                ...styles.sourceItem,
                                borderBottom: si < msg.sources.length - 1
                                  ? `1px solid ${C.navyMid}15`
                                  : "none",
                              }}>
                                <span>
                                  📄 <strong>{s.filename}</strong>
                                  <span style={{ color: C.gray500 }}> · sección {s.chunk_index + 1}</span>
                                </span>
                                <span style={styles.relevancePill}>
                                  {s.relevance_score}%
                                </span>
                              </div>
                            ))}
                            {msg.modelUsed && (
                              <div style={{ marginTop: "8px", fontSize: "10px", color: C.gray500, fontFamily: "monospace" }}>
                                🤖 {msg.modelUsed}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {loading && (
                <div style={styles.assistantMsg}>
                  <div style={styles.botAvatar}>🩺</div>
                  <div style={{ ...styles.assistantBubble, display: "flex", gap: "8px", alignItems: "center" }}>
                    <Spinner />
                    <span style={{ color: C.gray500, fontSize: "13px" }}>Consultando documentos...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={styles.inputArea}>
              <textarea
                ref={textareaRef}
                style={styles.textarea}
                placeholder={
                  docs.length === 0
                    ? "Carga un PDF primero para poder hacer consultas..."
                    : "Escribe tu consulta clínica aquí... (Enter para enviar)"
                }
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading || docs.length === 0}
                rows={1}
              />
              <button
                style={{
                  ...styles.sendBtn,
                  background: loading || !question.trim() || docs.length === 0 ? C.gray300 : C.navy,
                  cursor: loading || !question.trim() || docs.length === 0 ? "not-allowed" : "pointer",
                }}
                onClick={handleAsk}
                disabled={loading || !question.trim() || docs.length === 0}
                title="Enviar consulta"
              >
                ➤
              </button>
            </div>
          </main>
        </div>
      </div>

      <Toast msg={toast.msg} type={toast.type} />
    </>
  );
}
