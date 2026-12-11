import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import pool from "./config/db";
import authRoutes from "./routes/authRoutes";
import blogRoutes from "./routes/blogRoutes";
import { MAX_IMAGE_MB } from "./middleware/upload";

dotenv.config();

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set in .env");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

// Central error handler: keep this last, after all routes
app.use(
  (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    if (err.code === "LIMIT_FILE_SIZE")
      return res.status(400).json({ errors: { image: `Image must be ${MAX_IMAGE_MB} MB or smaller` } });
    if (err.message?.includes("Only JPG"))
      return res.status(400).json({ errors: { image: err.message } });
    res.status(500).json({ message: "Something went wrong" });
  }
);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});