import fs from "fs";
import { VECTORS_FILE } from "../config/env.js";
import { loadChunks } from "../utils/loadChunks.js";
import { embedTexts } from "../services/gemini.service.js";

async function main() {
  const chunks = loadChunks();
  console.log(`Loaded ${chunks.length} chunks`);

  const BATCH = 20;
  const all = [];

  for (let i = 0; i < chunks.length; i += BATCH) {
    const batch = chunks.slice(i, i + BATCH);
    const vectors = await embedTexts(batch.map((c) => c.text), "RETRIEVAL_DOCUMENT");
    batch.forEach((c, j) => all.push({ source: c.source, chunk: c.text, vector: vectors[j] }));
    console.log(`Embedded ${all.length}/${chunks.length}`);
    await new Promise((r) => setTimeout(r, 1000));
  }

  fs.writeFileSync(VECTORS_FILE, JSON.stringify(all));
  console.log(`Saved ${all.length} vectors to ${VECTORS_FILE}`);
}

main().catch((err) => {
  console.error("Embedding failed:", err.message);
  process.exit(1);
});