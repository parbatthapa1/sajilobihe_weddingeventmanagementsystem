import "dotenv/config";
import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "./src/routes/authRoutes.js";
import venueRoutes from "./src/routes/venueRoutes.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";
import termsRoutes from "./src/routes/termsRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import uploadRoutes from "./src/routes/uploadRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";
import vendorRoutes from "./src/routes/vendorRoutes.js";
import weddingExtrasRoutes from "./src/routes/weddingExtrasRoutes.js";

import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// CORS for frontend cookie credentials
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin === CLIENT_URL || !origin) {
    res.header("Access-Control-Allow-Origin", CLIENT_URL);
  }
  res.header("Access-Control-Allow-Credentials", "true");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

// Home Route
app.get("/", (req, res) => {
  res.send("Sajilobihe Wedding Event Management API");
});

// Health & About Routes
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "Sajilobihe",
    description: "Wedding Event & Venue Management System",
    version: "1.0.0",
  });
});

// Domain Routes
app.use("/api/auth", authRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/terms", termsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/extras", weddingExtrasRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start Server
async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server started on ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

start();
