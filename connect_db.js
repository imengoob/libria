const mongoose = require("mongoose");

// L'URI vient du fichier .env (plus de mot de passe écrit dans le code !)
const db_connect = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log("❌ MONGO_URI manquant. Crée le fichier .env (voir .env.example).");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("📦 Base de données connectée :", mongoose.connection.name);
  } catch (error) {
    console.log("❌ Connexion MongoDB impossible :", error.message);
    process.exit(1);
  }
};
module.exports = db_connect;
