const express = require("express");
const Review = require("../models/review");
const Product = require("../models/product");
const { protect } = require("../middleware/auth");
const reviewRouter = express.Router();

const recompute = async (productId) => {
  const all = await Review.find({ product: productId });
  const count = all.length;
  const avg = count ? all.reduce((s, r) => s + r.rating, 0) / count : 0;
  await Product.updateOne({ _id: productId }, { ratingAvg: Math.round(avg * 10) / 10, ratingCount: count });
};

reviewRouter.get("/product/:id", async (req, res) => {
  res.send({ reviews: await Review.find({ product: req.params.id }).sort({ createdAt: -1 }).populate("user", "name") });
});

// Ajouter / modifier SON avis
reviewRouter.post("/product/:id", protect, async (req, res) => {
  const rating = Number(req.body.rating);
  if (!(rating >= 1 && rating <= 5)) return res.status(400).send({ msg: "Note entre 1 et 5" });
  if (!(await Product.exists({ _id: req.params.id }))) return res.status(404).send({ msg: "Livre introuvable" });
  let review = await Review.findOne({ product: req.params.id, user: req.user._id });
  if (review) { review.rating = rating; review.comment = req.body.comment || ""; }
  else review = new Review({ product: req.params.id, user: req.user._id, rating, comment: req.body.comment || "" });
  await review.save();
  await recompute(req.params.id);
  res.status(201).send({ msg: "Merci pour ton avis !" });
});

reviewRouter.delete("/:id", protect, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).send({ msg: "Avis introuvable" });
  if (String(review.user) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).send({ msg: "Interdit" });
  await Review.deleteOne({ _id: review._id });
  await recompute(review.product);
  res.send({ msg: "Avis supprimé" });
});

module.exports = reviewRouter;
