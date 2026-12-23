import mongoose from "mongoose";
import Article, { CATEGORIES } from "../models/Article.js";

// Make special characters like ? or ( safe to use in a search pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/articles?category=sports&search=football&page=1&limit=12
export const getArticles = async (req, res) => {
  const { category } = req.query;
  const search = String(req.query.search || "").trim().slice(0, 100);
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);

  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: "Unknown category" });
  }

  const filter = {};

  if (category) {
    filter.category = category;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const [articles, total] = await Promise.all([
    Article.find(filter)
      .sort({ publishedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Article.countDocuments(filter),
  ]);

  res.json({ articles, page, totalPages: Math.ceil(total / limit), total });
};

// GET /api/articles/:id
export const getArticleById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }

  const article = await Article.findById(id);

  if (!article) {
    return res.status(404).json({ message: "Article not found" });
  }

  res.json(article);
};
