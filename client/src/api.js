// client/src/api.js
import axios from "axios";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export async function ingestFile(file) {
  const form = new FormData();
  form.append("file", file);
  const resp = await axios.post(`${API_BASE}/api/ingest`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return resp.data;
}

export async function queryRag(query, topK = 5) {
  const resp = await axios.post(`${API_BASE}/api/query`, { query, topK });
  return resp.data;
}
