import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Article from "./models/Article.js";
import articleRoutes from "./routes/articleRoutes.js";
import { fetchAllFeeds } from "./services/rssService.js";

const app = express();
const PORT = process.env.PORT || 5000;
const FETCH_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds
const FRONTEND = path.join(import.meta.dirname, "../frontend/dist");

// Middleware: lets Express read JSON sent in requests
app.use(express.json());

// Test route: reports whether the database is connected
app.get("/api/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? "ok" : "error",
    database: isConnected ? "connected" : "disconnected",
  });
});

// Article routes
app.use("/api/articles", articleRoutes);

// Runs when an API address doesn't exist
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Online, Express also serves the finished React site
if (fs.existsSync(FRONTEND)) {
  app.use(express.static(FRONTEND));

  // React Router handles every other address
  app.get("/{*path}", (req, res) => {
    res.sendFile(path.join(FRONTEND, "index.html"));
  });
}

// Runs when any route throws an error
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server" });
});

// Fetch news at startup, unless we saved some recently
const fetchIfOutdated = async () => {
  const newest = await Article.findOne().sort({ createdAt: -1 });

  if (!newest || Date.now() - newest.createdAt > FETCH_INTERVAL) {
    await fetchAllFeeds();
  }
};

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }

  app.listen(PORT, (error) => {
    if (error) {
      console.error("Could not start server:", error.message);
      process.exit(1);
    }
    console.log(`Server running at http://localhost:${PORT}`);
    fetchIfOutdated().catch(console.error);
    setInterval(fetchAllFeeds, FETCH_INTERVAL);
  });
};

startServer();
