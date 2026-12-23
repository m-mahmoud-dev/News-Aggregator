import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Article from "../models/Article.js";

const sample = {
  title: "My first test article",
  link: "https://example.com/test-article",
  source: "Test Source",
  category: "technology",
};

try {
  await connectDB();
  await Article.init(); // wait until the indexes are ready
  await Article.deleteOne({ link: sample.link }); // clear any earlier test

  const saved = await Article.create(sample);
  console.log("1. Saved:", saved.title, "| id:", saved.id);

  try {
    await Article.create(sample);
    console.log("2. PROBLEM: the duplicate was saved");
  } catch (error) {
    if (error.code !== 11000) throw error;
    console.log("2. Duplicate blocked");
  }

  try {
    await Article.create({ ...sample, link: "https://example.com/other", category: "cooking" });
    console.log("3. PROBLEM: the invalid category was saved");
  } catch (error) {
    if (error.name !== "ValidationError") throw error;
    console.log("3. Invalid category blocked:", error.message);
  }

  await Article.deleteOne({ link: sample.link });
  console.log("4. Test article removed");
} catch (error) {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
