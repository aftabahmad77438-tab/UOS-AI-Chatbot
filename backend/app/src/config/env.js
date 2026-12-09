import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", ".."); // app/

dotenv.config({ path: path.join(ROOT, ".env") });

export const PORT = process.env.PORT || 5000;
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
export const CHAT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const EMBED_MODEL = "gemini-embedding-001";
export const DIMS = 768;

export const DEFAULT_CITY = "Swat";
export const TOP_K = 4;
export const RAG_MIN_SCORE = 0.6; // below this, the question is not treated as a university question

export const DATA_DIR = path.join(ROOT, "src", "data");
export const CHUNKS_DIR = path.join(DATA_DIR, "chunks");
export const VECTORS_FILE = path.join(DATA_DIR, "vectors.json");