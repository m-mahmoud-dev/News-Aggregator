import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Article from "../models/Article.js";
import { fetchAllFeeds } from "../services/rssService.js";

try {
  await connectDB();
  await Article.init(); // wait until the indexes are ready
  await fetchAllFeeds();
  console.log(`Articles in database: ${await Article.countDocuments()}`);
} catch (error) {
  console.error("Could not fetch news:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
