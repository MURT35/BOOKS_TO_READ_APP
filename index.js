import express from "express";
import cors from "cors";
import helmet from "helmet";
import db from "./utils/db.js";
import authRoutes from "./routes/auth.js";
import booksRoutes from "./routes/books.js";
import userRoutes from "./routes/user.js";
import readingRoutes from "./routes/reading.js";
import { errorHandler } from "./middleware/errorHandler.js";

const PORT = Number(process.env.PORT) || 3000;

try {
  const client = await db.connect();
  console.log("Connected to the database");
  client.release();
} catch (error) {
  console.error("Error connecting to the database", error);
  process.exit(1);
}

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", async (req, res, next) => {
  try {
    await db.query("SELECT 1");
    return res.status(200).json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reading", readingRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}...`);
});
