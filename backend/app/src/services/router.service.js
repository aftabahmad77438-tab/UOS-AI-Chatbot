import { DEFAULT_CITY } from "../config/env.js";
import { getWeather, extractCity } from "../tools/weather.tool.js";
import { extractMath, calculate } from "../tools/calculator.tool.js";
import { answerFromDocs } from "./rag.service.js";
import { askGemini } from "./gemini.service.js";

const WEATHER_WORDS = /\b(weather|temperature|forecast|rain|raining|mausam|mosam)\b/i;

// Order: weather -> calculator -> university data (RAG) -> normal Gemini
export async function getReply(message) {
  if (WEATHER_WORDS.test(message)) {
    return getWeather(extractCity(message) || DEFAULT_CITY);
  }

  const math = extractMath(message);
  if (math) return calculate(math);

  try {
    const docAnswer = await answerFromDocs(message);
    if (docAnswer) return docAnswer;
  } catch (error) {
    console.error("RAG error:", error.message);
  }

  return askGemini(message);
}