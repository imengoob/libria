const express = require("express");
const User = require("../models/user");
const { protect, adminOnly } = require("../middleware/auth");
const { signToken, publicUser } = require("../utils/token");
const userRouter = express.Router();
const emailOk = (e = "") => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

// Inscription
userRouter.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || name.trim().length < 2) return res.status(400).send({ msg: "Le nom doit contenir au moins 2 caractères" });
  if (!emailOk(email)) return res.status(400).send({ msg: "Email invalide" });
  if (!password || password.length < 6) return res.status(400).send({ msg: "Mot de passe : 6 caractères minimum" });
  if (await User.findOne({ email: email.toLowerCase().trim() })) return res.status(409).send({ msg: "Cet email est déjà utilisé" });
  // Le rôle est TOUJOURS "client" à l'inscription (on ignore req.body.role)
  const user = await User.create({ name, email, password, role: "client" });
  res.status(201).send({ user: publicUser(user), token: signToken(user), msg: "Compte créé avec succès" });
});

// Connexion
userRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).send({ msg: "Email et mot de passe requis" });
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!user || !(await user.matchPassword(password))) return res.status(401).send({ msg: "Email ou mot de passe incorrect" });
  res.send({ user: publicUser(user), token: signToken(user), msg: "Connexion réussie" });
});

// Profil connecté
userRouter.get("/me", protect, (req, res) => res.send({ user: publicUser(req.user) }));

// Modifier son profil (nom / mot de passe)
userRouter.put("/me", protect, async (req, res) => {
  const { name, password } = req.body;
  if (name) req.user.name = name;
  if (password) {
    if (password.length < 6) return res.status(400).send({ msg: "Mot de passe : 6 caractères minimum" });
    req.user.password = password;
  }
  await req.user.save();
  res.send({ user: publicUser(req.user), msg: "Profil mis à jour" });
});

// Favoris : ajouter / retirer
userRouter.post("/wishlist/:id", protect, async (req, res) => {
  const id = String(req.params.id);
  const has = req.user.wishlist.map(String).includes(id);
  if (has) req.user.wishlist = req.user.wishlist.filter((w) => String(w) !== id);
  else req.user.wishlist.push(id);
  await req.user.save();
  res.send({ wishlist: req.user.wishlist.map(String), msg: has ? "Retiré des favoris" : "Ajouté aux favoris" });
});
userRouter.get("/wishlist", protect, async (req, res) => {
  const u = await User.findById(req.user._id).populate("wishlist");
  res.send({ books: u.wishlist });
});

// ---- Admin ----
userRouter.get("/", protect, adminOnly, async (req, res) => {
  res.send({ users: await User.find().sort({ createdAt: -1 }), msg: "all users" });
});
userRouter.put("/:id/role", protect, adminOnly, async (req, res) => {
  const { role } = req.body;
  if (!["client", "admin"].includes(role)) return res.status(400).send({ msg: "Rôle invalide" });
  if (String(req.params.id) === String(req.user._id)) return res.status(400).send({ msg: "Tu ne peux pas changer ton propre rôle" });
  const r = await User.updateOne({ _id: req.params.id }, { role });
  if (!r.matchedCount) return res.status(404).send({ msg: "Utilisateur introuvable" });
  res.send({ msg: "Rôle mis à jour" });
});
userRouter.delete("/:id", protect, adminOnly, async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) return res.status(400).send({ msg: "Tu ne peux pas te supprimer" });
  await User.deleteOne({ _id: req.params.id });
  res.send({ msg: "Utilisateur supprimé" });
});

module.exports = userRouter;
