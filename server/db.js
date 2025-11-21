import fs from "fs";
import path from "path";

const DATA_DIR = path.resolve("./data");
const DATA_FILE = path.join(DATA_DIR, "docs.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");

export function readDocs() {
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("Error reading docs.json:", err);
    return [];
  }
}

export function writeDocs(docs) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(docs, null, 2));
}

export function clearDocs() {
  writeDocs([]);
}
