const express = require("express");
const Product = require("../models/product");
const { protect, adminOnly } = require("../middleware/auth");
const productRouter = express.Router();

const FIELDS = ["title", "author", "price", "category", "description", "preview", "cover", "stock", "pages", "publishedYear", "format", "language", "featured"];
const pick = (b) => Object.fromEntries(FIELDS.filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Catalogue : recherche, filtre catégorie, prix, tri, pagination
productRouter.get("/", async (req, res) => {
  const { q, category, min, max, sort = "new", page = 1, limit = 12, featured } = req.query;
  const filter = {};
  if (q) { const r = new RegExp(esc(q), "i"); filter.$or = [{ title: r }, { author: r }, { category: r }]; }
  if (category && category !== "all") filter.category = category;
  if (featured === "true") filter.featured = true;
  if (min || max) filter.price = { ...(min && { $gte: +min }), ...(max && { $lte: +max }) };
  const sorts = { new: { createdAt: -1 }, priceAsc: { price: 1 }, priceDesc: { price: -1 }, popular: { salesCount: -1 }, rating: { ratingAvg: -1 }, title: { title: 1 } };
  const lim = Math.min(48, Math.max(1, +limit || 12));
  const pg = Math.max(1, +page || 1);
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sorts[sort] || sorts.new).skip((pg - 1) * lim).limit(lim),
    Product.countDocuments(filter),
  ]);
  res.send({ products, total, page: pg, pages: Math.ceil(total / lim), msg: "all products" });
});

// Catégories avec compteur
productRouter.get("/categories", async (req, res) => {
  const all = await Product.find({}, "category");
  const map = {};
  all.forEach((p) => (map[p.category] = (map[p.category] || 0) + 1));
  res.send({ categories: Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count) });
});

// Un livre (+ livres similaires)
productRouter.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).send({ msg: "Livre introuvable" });
  const similar = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  res.send({ product, similar, msg: "one product" });
});

// ---- Admin ----
productRouter.post("/add", protect, adminOnly, async (req, res) => {
  const product = await Product.create(pick(req.body));
  res.status(201).send({ product, msg: "Livre ajouté" });
});
productRouter.put("/:id", protect, adminOnly, async (req, res) => {
  const r = await Product.updateOne({ _id: req.params.id }, { $set: pick(req.body) }, { runValidators: true });
  if (!r.matchedCount) return res.status(404).send({ msg: "Livre introuvable" });
  res.send({ product: await Product.findById(req.params.id), msg: "Livre mis à jour" });
});
productRouter.delete("/:id", protect, adminOnly, async (req, res) => {
  await Product.deleteOne({ _id: req.params.id });
  res.send({ msg: "Livre supprimé" });
});

module.exports = productRouter;
