import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import connectDb from "./config/db.js";
import logger from "./config/logger.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";
import botRoutes from "./routes/botRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";

dotenv.config();

// Initialize app
const app = express();

// Connect to MongoDB
connectDb();

// --------------------
// Global Middlewares
// --------------------

// Logger
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Body parser
app.use(express.json());

// Cookie parser
app.use(cookieParser());

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || "http://localhost:5173",
      "http://localhost:5174", // Additional port for dev
      "http://localhost:3000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: "Too many requests from this IP, try again later",
});
app.use("/api", limiter);

// --------------------
// Routes
// --------------------
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/bot", botRoutes);
app.use("/api/blog", blogRoutes);
// app.use("/api/calls", callRoutes);

// --------------------
// Global Error Handler
// --------------------
app.use((err, req, res, next) => {
  logger.error("Global Error Handler", {
    error: err.message,
    stack: err.stack,
  });
  res.status(500).json({ success: false, message: "Something went wrong" });
});

// --------------------
// Start Server
// --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
