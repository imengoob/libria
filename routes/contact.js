const express = require("express");
const Message = require("../models/message");
const { protect, adminOnly } = require("../middleware/auth");
const contactRouter = express.Router();

contactRouter.post("/", async (req, res) => {
  const { name, email, subject, text } = req.body;
  if (!name || !email || !text) return res.status(400).send({ msg: "Nom, email et message requis" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).send({ msg: "Email invalide" });
  await Message.create({ name, email, subject, text });
  res.status(201).send({ msg: "Message envoyé, merci !" });
});
contactRouter.get("/", protect, adminOnly, async (req, res) => res.send({ messages: await Message.find().sort({ createdAt: -1 }) }));
contactRouter.put("/:id/read", protect, adminOnly, async (req, res) => {
  await Message.updateOne({ _id: req.params.id }, { read: req.body.read !== false });
  res.send({ msg: "ok" });
});
contactRouter.delete("/:id", protect, adminOnly, async (req, res) => { await Message.deleteOne({ _id: req.params.id }); res.send({ msg: "Message supprimé" }); });

module.exports = contactRouter;
