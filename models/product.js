const mongoose = require("mongoose");
const { Schema } = mongoose;

// Product = un livre numérique
const productSchema = new Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  preview: { type: String, default: "" },          // extrait lisible gratuitement
  cover: { type: String, default: "" },            // URL d'image (sinon couverture générée)
  stock: { type: Number, default: 100, min: 0 },   // licences disponibles
  pages: { type: Number, default: 200 },
  publishedYear: Number,
  format: { type: String, default: "PDF + EPUB" },
  language: { type: String, default: "Français" },
  featured: { type: Boolean, default: false },
  salesCount: { type: Number, default: 0 },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);