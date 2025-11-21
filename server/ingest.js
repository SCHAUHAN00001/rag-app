// ingest.js
import { parse } from "csv-parse/sync";
import { v4 as uuidv4 } from "uuid";
import { readDocs, writeDocs } from "./db.js";

/**
 * CSV/JSON ingestion and pseudo-embedding generator.
 * Uses csv-parse's public ESM sync export.
 */

export function parseCSV(buffer) {
  const text = buffer.toString("utf8");
  const records = parse(text, { columns: true, skip_empty_lines: true });
  return records;
}

function pseudoEmbedding(text, dim = 256) {
  // Deterministic-ish embedding based on char codes (fast, no network).
  const emb = new Array(dim).fill(0);
  for (let i = 0; i < text.length; i++) {
    emb[i % dim] = (emb[i % dim] + text.charCodeAt(i)) % 1000 / 1000;
  }
  return emb;
}

export async function ingestRecords(records) {
  const existing = readDocs();
  for (const rec of records) {
    const title = rec.title || rec.name || rec.product || "untitled";
    const content = rec.description || rec.content || JSON.stringify(rec);
    const metadata = rec;
    const id = uuidv4();
    const embedding = pseudoEmbedding(title + "\n" + content);
    existing.push({ id, title, content, metadata, embedding });
  }
  writeDocs(existing);
  return records.length;
}
