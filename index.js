import express from "express";
import helmet from "helmet";
import {Pool} from "pg";


//Database connection
const PORT = process.env.PORT;
const DB_HOST = process.env.DB_HOST;
const DB_PORT = process.env.DB_PORT;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;
const db= new Pool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,})

  try {
    const client=await db.connect()
    console.log("Connected to the database");
    client.release()
  } catch (error) {
    console.error("Error connecting to the database", error);
  }



const app = express();
app.use(helmet());
app.use(express.json());

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}...`);
});
