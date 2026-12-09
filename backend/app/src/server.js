import express from "express";
import cors from "cors";
import { PORT } from "./config/env.js";
import chatRoutes from "./routes/chat.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", chatRoutes);
app.get("/", (req, res) => res.send("Backend is running..."));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));