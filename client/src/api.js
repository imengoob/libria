import axios from "axios";

// URL de l'API : modifiable dans client/.env  (VITE_API_URL=http://localhost:5000)
export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const api = axios.create({ baseURL: API });

// Ajoute automatiquement le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (e) => e?.response?.data?.msg || "Erreur réseau : le serveur est-il lancé ?";
export const money = (n) => (Number(n) || 0).toFixed(2).replace(".", ",") + " €";
export const dateFr = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
export default api;
