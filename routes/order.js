const express = require("express");
const Order = require("../models/order");
const Product = require("../models/product");
const User = require("../models/user");
const { protect, adminOnly } = require("../middleware/auth");
const orderRouter = express.Router();

// Passer commande : { items: ["idLivre1", "idLivre2"] }  (un livre numérique = une licence)
orderRouter.post("/", protect, async (req, res) => {
  const ids = [...new Set((req.body.items || []).map(String))];
  if (!ids.length) return res.status(400).send({ msg: "Panier vide" });
  const books = await Product.find({ _id: { $in: ids } });
  if (books.length !== ids.length) return res.status(400).send({ msg: "Un des livres n'existe plus" });

  // Déjà acheté ?
  const mine = await Order.find({ user: req.user._id, status: { $ne: "annulée" } });
  const owned = new Set(mine.flatMap((o) => o.items.map((i) => String(i.product))));
  const dup = books.find((b) => owned.has(String(b._id)));
  if (dup) return res.status(400).send({ msg: `Tu possèdes déjà « ${dup.title} »` });

  // Stock (le prix est toujours relu en base : on ne fait pas confiance au client)
  const done = [];
  for (const b of books) {
    const upd = await Product.updateOne({ _id: b._id, stock: { $gt: 0 } }, { $inc: { stock: -1, salesCount: 1 } });
    if (!upd.modifiedCount) {
      await Promise.all(done.map((d) => Product.updateOne({ _id: d }, { $inc: { stock: 1, salesCount: -1 } })));
      return res.status(400).send({ msg: `« ${b.title} » n'est plus disponible` });
    }
    done.push(b._id);
  }
  const total = Math.round(books.reduce((s, b) => s + b.price, 0) * 100) / 100;
  const order = await Order.create({
    user: req.user._id, total, status: "payée",
    items: books.map((b) => ({ product: b._id, title: b.title, price: b.price })),
  });
  res.status(201).send({ order, msg: "Commande validée, tes livres sont dans ta bibliothèque !" });
});

// Mes commandes
orderRouter.get("/mine", protect, async (req, res) => {
  res.send({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).populate("items.product", "title author category cover") });
});

// Ma bibliothèque = livres des commandes non annulées
orderRouter.get("/library", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id, status: { $ne: "annulée" } }).sort({ createdAt: -1 }).populate("items.product");
  const seen = new Set(), books = [];
  orders.forEach((o) => o.items.forEach((i) => {
    if (i.product && !seen.has(String(i.product._id))) { seen.add(String(i.product._id)); books.push({ book: i.product, purchasedAt: o.createdAt }); }
  }));
  res.send({ library: books });
});

// ---- Admin ----
orderRouter.get("/", protect, adminOnly, async (req, res) => {
  res.send({ orders: await Order.find().sort({ createdAt: -1 }).populate("user", "name email").populate("items.product", "title") });
});
orderRouter.put("/:id/status", protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!Order.schema.path("status").enumValues.includes(status)) return res.status(400).send({ msg: "Statut invalide" });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).send({ msg: "Commande introuvable" });
  // Annulation : on rend les licences au stock
  if (status === "annulée" && order.status !== "annulée")
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: 1, salesCount: -1 } })));
  if (order.status === "annulée" && status !== "annulée")
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -1, salesCount: 1 } })));
  order.status = status; await order.save();
  res.send({ msg: "Statut mis à jour" });
});

// Statistiques du tableau de bord
orderRouter.get("/stats/all", protect, adminOnly, async (req, res) => {
  const [orders, users, books] = await Promise.all([Order.find({ status: { $ne: "annulée" } }), User.countDocuments(), Product.find()]);
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const months = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")] = 0; }
  orders.forEach((o) => { const d = new Date(o.createdAt); const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); if (k in months) months[k] += o.total; });
  const byCat = {};
  books.forEach((b) => (byCat[b.category] = (byCat[b.category] || 0) + b.salesCount));
  res.send({
    revenue: Math.round(revenue * 100) / 100, orders: orders.length, users, books: books.length,
    monthly: Object.entries(months).map(([month, total]) => ({ month, total: Math.round(total * 100) / 100 })),
    byCategory: Object.entries(byCat).map(([name, sales]) => ({ name, sales })).sort((a, b) => b.sales - a.sales),
    top: [...books].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5).map((b) => ({ _id: b._id, title: b.title, author: b.author, salesCount: b.salesCount })),
    lowStock: books.filter((b) => b.stock < 15).map((b) => ({ _id: b._id, title: b.title, stock: b.stock })),
  });
});

module.exports = orderRouter;
