import fs from "fs";
import path from "path";
import { CHUNKS_DIR } from "../config/env.js";

export function loadChunks() {
  const out = [];

  for (const file of fs.readdirSync(CHUNKS_DIR)) {
    const ext = path.extname(file).toLowerCase();
    const raw = fs.readFileSync(path.join(CHUNKS_DIR, file), "utf-8");
    let pieces = [];

    if (ext === ".json") {
      const data = JSON.parse(raw);
      const arr = Array.isArray(data) ? data : Object.values(data);
      pieces = arr.map((item) =>
        typeof item === "string"
          ? item
          : item.text ||
            item.content ||
            item.chunk ||
            (item.question && item.answer
              ? `Q: ${item.question}\nA: ${item.answer}`
              : JSON.stringify(item))
      );
    } else if (ext === ".txt" || ext === ".md") {
      pieces = raw.split(/\n\s*---+\s*\n|\n\s*\n/);
    } else continue;

    pieces
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .forEach((text, i) => out.push({ source: `${file}#${i + 1}`, text }));
  }

  return out;
}