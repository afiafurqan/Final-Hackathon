import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import api from "./routes/api.js";

const app = express();
const origins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(x => x.trim());
app.use(cors({ origin: (origin, cb) => !origin || origins.includes(origin) ? cb(null, true) : cb(new Error("Not allowed by CORS")) }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get("/", (req, res) => res.json({ name: "Sahulat API", status: "ok" }));
app.use("/api", api);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});
export default app;
