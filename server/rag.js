import { readDocs } from "./db.js";

// cosine similarity
function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += (a[i] || 0) * (b[i] || 0);
    na += (a[i] || 0) * (a[i] || 0);
    nb += (b[i] || 0) * (b[i] || 0);
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
}

export function retrieveTopK(queryEmbedding, k = 5) {
  const docs = readDocs();
  const scored = docs.map(d => ({ doc: d, score: cosineSimilarity(queryEmbedding, d.embedding) }));
  scored.sort((a,b)=> b.score - a.score);
  return scored.slice(0, k).map(s => ({ ...s.doc, score: s.score }));
}

export function generateAnswer(query, topDocs) {
  // Offline demo answer: summarise the top documents.
  if (!topDocs || topDocs.length === 0) {
    return "No relevant documents found in the catalog.";
  }
  const titles = topDocs.map((d,i) => `${i+1}. ${d.title} (score: ${d.score.toFixed(3)})`).join("\n");
  return `DEMO ANSWER (no OpenAI key):\nI found these relevant products based on your question:\n\n${titles}\n\nIf you want a natural-language generated answer, add an OpenAI API key and I can enable real LLM responses.`;
}
