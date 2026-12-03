const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Vérifie le token JWT (header  Authorization: Bearer <token>)
const protect = async (req, res, next) => {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return res.status(401).send({ msg: "Connexion requise" });
  try {
    const { id } = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).send({ msg: "Utilisateur introuvable" });
    req.user = user;
    next();
  } catch {
    res.status(401).send({ msg: "Session expirée, reconnecte-toi" });
  }
};
// Réservé aux administrateurs (à utiliser APRÈS protect)
const adminOnly = (req, res, next) =>
  req.user?.role === "admin" ? next() : res.status(403).send({ msg: "Accès réservé aux administrateurs" });

module.exports = { protect, adminOnly };
