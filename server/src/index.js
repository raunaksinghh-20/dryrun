import "dotenv/config";
import express from "express";
import mongoose from "mongoose";

const app = express();

app.get("/api/health", (req, res) => {
  res.json({ ok: true, database: mongoose.connection.readyState === 1 });
});

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
  app.listen(process.env.PORT, (error) => {
    if (error) {
      console.error("Could not start:", error.message);
      process.exit(1);
    }
    console.log("Server running");
  });
} catch (error) {
  console.error("Could not start:", error.message);
  process.exit(1);
}
