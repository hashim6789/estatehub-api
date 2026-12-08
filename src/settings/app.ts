
import express, { type Application } from "express";
import { corsConfig } from "../configs";

const app: Application = express();

// Global middlewares
app.use(corsConfig);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Real Estate API is running!",
  });
});

export default app;
