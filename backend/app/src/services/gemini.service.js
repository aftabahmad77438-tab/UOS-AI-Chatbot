import { GoogleGenAI } from "@google/genai";
import { GEMINI_API_KEY, CHAT_MODEL, EMBED_MODEL, DIMS } from "../config/env.js";

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export async function embedTexts(texts, taskType) {
  const res = await ai.models.embedContent({
    model: EMBED_MODEL,
    contents: texts,
    config: { taskType, outputDimensionality: DIMS },
  });
  return res.embeddings.map((e) => e.values);
}

export async function generateText(contents, systemInstruction) {
  const response = await ai.models.generateContent({
    model: CHAT_MODEL,
    contents,
    ...(systemInstruction && { config: { systemInstruction } }),
  });
  return response.text || "Sorry, I don't have an answer for that.";
}

export function askGemini(message) {
  return generateText(
    message,
    "You are a friendly assistant. Reply briefly in plain text, without markdown, in the user's language."
  );
}