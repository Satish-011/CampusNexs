import express from "express";
import { connectDB } from "./src/config/db.js";

const app = express();

app.use(express.json());

await connectDB();

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});