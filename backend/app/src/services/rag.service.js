import fs from "fs";
import { VECTORS_FILE, TOP_K, RAG_MIN_SCORE } from "../config/env.js";
import { embedTexts, generateText } from "./gemini.service.js";
import { cosine } from "../utils/cosine.js";

let store = null;

function getStore() {
  if (store) return store;
  if (!fs.existsSync(VECTORS_FILE)) {
    console.warn("vectors.json not found. Run: npm run embed");
    return [];
  }
  store = JSON.parse(fs.readFileSync(VECTORS_FILE, "utf-8"));
  return store;
}

// Returns an answer string, or null if the question isn't about the university data
export async function answerFromDocs(question) {
  const data = getStore();
  if (!data.length) return null;

  const [qVector] = await embedTexts([question], "RETRIEVAL_QUERY");

  const top = data
    .map((item) => ({
      source: item.source,
      chunk: item.chunk,
      score: cosine(qVector, item.vector),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);

  console.log(`RAG top score: ${top[0].score.toFixed(3)} (${top[0].source})`);
  if (top[0].score < RAG_MIN_SCORE) return null;

  const context = top.map((t, i) => `[${i + 1}] ${t.chunk}`).join("\n\n");

  const prompt = `You are a university assistant chatbot.
Answer ONLY from the context below. If the answer is not in the context, say " sorry I don't have this information, plx visit the offical university website for university information. https://uswat.edu.pk/

Context:
${context}

Question: ${question}
Answer:`;

  return generateText(prompt);
}