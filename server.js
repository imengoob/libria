require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const app = express();

const db_connect = require("./connect_db");
db_connect();

app.use(helmet({ crossOriginResourcePolicy: false }));
// Autorise le front (localhost ou 127.0.0.1, port 5173 par défaut de Vite)
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
app.use(cors({ origin: [clientUrl, clientUrl.replace("localhost", "127.0.0.1")] }));
app.use(express.json({ limit: "1mb" }));
// Anti brute-force sur la connexion / inscription
app.use(["/user/login", "/user/register"], rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }));

app.get("/", (req, res) => res.send({ msg: "API Libria opérationnelle 📚" }));
app.use("/user", require("./routes/user"));
app.use("/product", require("./routes/product"));
app.use("/order", require("./routes/order"));
app.use("/review", require("./routes/review"));
app.use("/contact", require("./routes/contact"));

app.use((req, res) => res.status(404).send({ msg: "Route introuvable" }));
// Gestion centrale des erreurs (Express 5 capte aussi les erreurs async)
app.use((err, req, res, next) => {
  if (err.name === "CastError") return res.status(404).send({ msg: "Identifiant invalide" });
  if (err.name === "ValidationError") return res.status(400).send({ msg: Object.values(err.errors).map((e) => e.message).join(", ") });
  if (err.code === 11000) return res.status(409).send({ msg: "Cette valeur existe déjà" });
  console.log(err);
  res.status(500).send({ msg: "Erreur serveur" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur sur http://localhost:${PORT}`));
