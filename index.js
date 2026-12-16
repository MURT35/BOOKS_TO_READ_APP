import express from "express";
import helmet from "helmet";
import db from './utils/db.js'
import authRoutes from './routes/auth.js';
import booksRoutes from './routes/books.js';
import userRoutes from './routes/user.js';


//Database connection
  try {
    const client=await db.connect()
    console.log("Connected to the database");
    client.release()
  } catch (error) {
    console.error("Error connecting to the database", error);
  }
const PORT = process.env.PORT;
const app = express();
app.use(helmet());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/users", userRoutes);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}...`);
});
 