import mongoose from "mongoose";

export const CATEGORIES = ["technology", "business", "sports", "politics", "world"];

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    link: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    source: { type: String, required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Speeds up "latest news" and "latest news in one category"
articleSchema.index({ publishedAt: -1 });
articleSchema.index({ category: 1, publishedAt: -1 });

// Deletes articles automatically 60 days after they were saved
articleSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 24 * 60 * 60 });

const Article = mongoose.model("Article", articleSchema);

export default Article;
