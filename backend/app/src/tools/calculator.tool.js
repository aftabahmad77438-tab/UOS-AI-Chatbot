export function extractMath(message) {
  const text = message
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ") // ignore dates
    .replace(/\b(19|20)\d{2}\s*-\s*\d{2,4}\b/g, " ") // ignore year ranges like 2024-25
    .replace(/(\d)\s*[x×]\s*(?=\d)/gi, "$1 * ")
    .replace(/÷/g, "/")
    .replace(/(\d+(?:\.\d+)?)\s*%\s*of\s*/gi, "($1/100)*")
    .replace(/\bplus\b/gi, "+")
    .replace(/\bminus\b/gi, "-")
    .replace(/\b(multiplied by|times)\b/gi, "*")
    .replace(/\bdivided by\b/gi, "/");

  const candidates = text.match(/(?:\.\d|[\d(\-])[\d+\-*/().\s]*/g) || [];
  const math = candidates.find((c) => /\d[\s)]*[+\-*/][\s(\-]*\.?\d/.test(c));

  return math ? math.trim().replace(/\.$/, "") : null;
}

export function calculate(expression) {
  const errorReply = "Sorry, I couldn't calculate that. Try: 5 * 12 + 10";

  const isSafe =
    expression.length <= 100 &&
    /^[\d+\-*/().\s]+$/.test(expression) &&
    !/\*\*|\/\/|\/\*/.test(expression);

  if (!isSafe) return errorReply;

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    if (!Number.isFinite(result)) return "That isn't a valid calculation (did you divide by zero?).";
    return `🧮 ${expression} = ${parseFloat(result.toPrecision(12))}`;
  } catch {
    return errorReply;
  }
}