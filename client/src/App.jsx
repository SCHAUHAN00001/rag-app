import React, { useState } from "react";
import axios from "axios";
import "./styles.css";

/**
 * Simple RAG client UI.
 * Expects backend endpoints:
 *  - POST /api/ingest  (multipart form file)
 *  - POST /api/query   ({ query, topK })
 *
 * If your backend is at a different origin, adjust API_BASE below.
 */
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export default function App() {
  const [file, setFile] = useState(null);
  const [ingestResult, setIngestResult] = useState(null);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);

  async function ingestFile() {
    if (!file) return alert("Please choose a CSV or JSON file to upload.");
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await axios.post(`${API_BASE}/api/ingest`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setIngestResult(res.data);
      alert(`Ingested ${res.data.count} records`);
    } catch (err) {
      console.error(err);
      alert("Ingest failed: " + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  }

  async function runQuery(e) {
    e?.preventDefault();
    if (!query) return alert("Please enter a query.");
    setLoading(true);
    setAnswer("");
    setDocs([]);
    try {
      const res = await axios.post(`${API_BASE}/api/query`, { query, topK: 5 });
      setAnswer(res.data.answer || "");
      setDocs(res.data.topDocs || []);
    } catch (err) {
      console.error(err);
      alert("Query failed: " + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>RAG — Product Catalog Demo</h1>

      <section className="card">
        <h2>1) Upload product catalog (CSV or JSON)</h2>
        <input
          type="file"
          accept=".csv,.json"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <div style={{ marginTop: 8 }}>
          <button onClick={ingestFile} disabled={loading}>
            {loading ? "Uploading..." : "Upload & Ingest"}
          </button>
        </div>
        {ingestResult && (
          <div style={{ marginTop: 10 }}>
            <strong>Ingest result:</strong> {JSON.stringify(ingestResult)}
          </div>
        )}
      </section>

      <section className="card">
        <h2>2) Ask a question</h2>
        <form onSubmit={runQuery}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Which charger fits Model X?"
          />
          <div style={{ marginTop: 8 }}>
            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Query"}
            </button>
          </div>
        </form>

        {answer && (
          <>
            <h3>Answer</h3>
            <div className="answer">{answer}</div>
          </>
        )}

        {docs.length > 0 && (
          <>
            <h4>Retrieved Contexts</h4>
            <ul>
              {docs.map((d) => (
                <li key={d.id}>
                  <strong>{d.title}</strong> (score: {d.score?.toFixed?.(3) ?? "n/a"})
                  <br />
                  <small>
                    {typeof d.content === "string"
                      ? d.content.slice(0, 300) + (d.content.length > 300 ? "..." : "")
                      : JSON.stringify(d.content).slice(0, 300)}
                  </small>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <footer style={{ marginTop: 18, fontSize: 13, color: "#666" }}>
        Backend: <code>{API_BASE}</code>
      </footer>
    </div>
  );
}
