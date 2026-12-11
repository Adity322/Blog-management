import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db";
import blogRoutes from "./routes/blogRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/api/blogs", blogRoutes);
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  if (err.code === "LIMIT_FILE_SIZE")
    return res.status(400).json({ errors: { image: "Image must be 2 MB or smaller" } });
  if (err.message?.includes("Only JPG"))
    return res.status(400).json({ errors: { image: err.message } });
  res.status(500).json({ message: "Something went wrong" });
});
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});