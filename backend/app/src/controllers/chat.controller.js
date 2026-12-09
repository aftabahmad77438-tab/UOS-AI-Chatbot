import { getReply } from "../services/router.service.js";

export async function chat(req, res) {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) {
    return res.status(400).json({ reply: "Please type a message." });
  }
  if (message.length > 2000) {
    return res.status(400).json({ reply: "That message is too long." });
  }

  try {
    res.json({ reply: await getReply(message) });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ reply: "Sorry, something went wrong on the server." });
  }
}