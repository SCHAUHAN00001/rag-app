import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import { parseCSV, ingestRecords } from "./ingest.js";
import { retrieveTopK, generateAnswer } from "./rag.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const upload = multer({ storage: multer.memoryStorage() });

// health check
app.get("/api/health", (req, res) => res.json({ ok: true }));

// ingest CSV or JSON
app.post("/api/ingest", upload.single("file"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ error: "File required (CSV or JSON)" });

    const buffer = req.file.buffer;
    const text = buffer.toString("utf8").trim();

    let rows;
    if (text.startsWith("[") || text.startsWith("{")) {
      const parsed = JSON.parse(text);
      rows = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      rows = parseCSV(buffer);
    }

    const count = await ingestRecords(rows);
    res.json({ success: true, count });
  } catch (err) {
    console.error("Ingest error:", err);
    res.status(500).json({ error: err.message });
  }
});

// query RAG
app.post("/api/query", (req, res) => {
  try {
    const { query, topK } = req.body;
    if (!query) return res.status(400).json({ error: "query required" });

    const docs = retrieveTopK(query, topK || 5);
    const answer = generateAnswer(query, docs);

    res.json({ answer, topDocs: docs });
  } catch (err) {
    console.error("Query error:", err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () =>
  console.log(`✅ RAG server running at http://localhost:${PORT}`)
);
