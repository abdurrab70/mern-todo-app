import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";
import auth from "./routes/auth.js";
import todos from "./routes/todos.js";
import admin from "./routes/admin.js";
import reports from "./routes/reports.js";
import developerInfo from "./routes/developerInfo.js";
import { requireAuth } from "./middleware/auth.js";
import { stats } from "./controllers/todos.js";
import { errorHandler } from "./middleware/error.js";

const app = express();

// Trust proxy (Render)
if (env.trustProxy > 0) {
  app.set("trust proxy", env.trustProxy);
}

app.disable("x-powered-by");

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  ...env.origin.split(",").map((origin) => origin.trim()),
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  }),
);

app.use(helmet());

// Validate origin for state-changing browser requests
app.use((req, res, next) => {
  const origin = req.get("origin");

  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    origin &&
    !allowedOrigins.includes(origin)
  ) {
    return res.status(403).json({
      message: "Request origin not allowed.",
    });
  }

  next();
});

// Body parsers
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

// API rate limiter
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
//Server run check
app.get("/", (_req, res) => {
  res
    .status(200)
    .send(
      "MERN-To-do-App API is running 🚀 | MongoDB Connected Successfully! 🚀",
    );
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// API routes
app.use("/api/auth", auth);
app.use("/api/todos", todos);
app.use("/api/admin", admin);
app.use("/api/reports", reports);
app.use("/api/developer-info", developerInfo);

app.get("/api/dashboard/stats", requireAuth, stats);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    message: "Not found.",
  });
});

// Global error handler
app.use(errorHandler);

export default app;
