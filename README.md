# 📚 Libria — Librairie en ligne de livres numériques (MERN)

Projet basé sur le zip du prof (`MERN-FIGL3`) : même structure (`connect_db.js`, `server.js`, `models/`, `routes/`, `client/src/components`, `client/src/redux`), mais amélioré et complété.

## ✨ Fonctionnalités
**Client** : inscription / connexion (bcrypt + JWT) · catalogue avec recherche, filtre catégorie, prix, tri, pagination · fiche livre avec **liseuse d'extrait gratuit** (taille du texte + thèmes clair/sépia/nuit) · avis et notes ⭐ · favoris ❤️ · panier persistant · commande · **ma bibliothèque** (lecture + téléchargement) · historique des commandes · mode sombre / clair · responsive mobile.
**Admin** : tableau de bord (revenus, graphiques, top ventes, stock faible) · CRUD des livres · gestion des commandes (statuts, annulation = stock rendu) · gestion des utilisateurs (rôles) · boîte de messages de contact.
**Pages** : Accueil, Catalogue, Détail, Panier, Connexion/Inscription, Bibliothèque, Commandes, Favoris, Admin, À propos, Contact, 404.

## 🗄️ Les collections MongoDB (créées automatiquement par Mongoose)
| Collection | Champs principaux | Relations |
|---|---|---|
| `users` | name, email, password (haché), role (client/admin), wishlist | wishlist → products |
| `products` (livres) | title, author, price, category, description, preview, cover, stock, ratingAvg… | — |
| `orders` | user, items[{product, title, price}], total, status | user → users, items.product → products |
| `reviews` | product, user, rating, comment | → products, → users |
| `messages` | name, email, subject, text, read | — |

> Pas besoin de créer les tables à la main : MongoDB crée les collections au premier enregistrement. Le script `seed` les remplit avec 24 livres, des utilisateurs, commandes et avis.

## 🚀 Lancer le projet (5 étapes)
1. **Installer** (Node.js 18+ requis) :
   ```bash
   npm run install:all
   ```
2. **Créer la base MongoDB** → voir la section Atlas ci-dessous, puis copier `.env.example` en `.env` et mettre ton `MONGO_URI` et un `JWT_SECRET`.
   *(Le `.env` fourni dans le zip n'existe pas : crée-le. Il ne doit jamais être partagé/commité.)*
3. **Remplir la base** de démonstration :
   ```bash
   npm run seed
   ```
4. **Démarrer** back + front ensemble :
   ```bash
   npm start
   ```
5. Ouvrir **http://localhost:5173** (API sur http://localhost:5000).

**Comptes de test** : 👑 `admin@libria.com` / `Admin123!` — 📖 `lecteur@libria.com` / `Client123!`

## ☁️ Créer la base MongoDB Atlas (gratuit) et récupérer le mot de passe / l'URI
1. Va sur **https://www.mongodb.com/cloud/atlas** → *Try Free* → crée un compte (Google possible).
2. **Create a deployment** → choisis **M0 (Free)** → région proche (ex. Paris/Frankfurt) → *Create*.
3. **Database Access** (menu gauche) → *Add New Database User* → choisis *Password* : saisis un nom d'utilisateur (ex. `libria`) et un mot de passe (bouton *Autogenerate* possible → **copie-le tout de suite**, il ne sera plus affiché). Rôle : *Read and write to any database*. 
   > Évite `@ : / ?` dans le mot de passe (ou encode-les), sinon la connexion échoue.
4. **Network Access** → *Add IP Address* → *Allow access from anywhere* (`0.0.0.0/0`) → *Confirm*.
5. **Database** → *Connect* sur ton cluster → *Drivers* → copie l'URI :
   `mongodb+srv://libria:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Dans `.env`, colle-la en remplaçant `<db_password>` par ton vrai mot de passe **et en ajoutant le nom de la base `libria`** avant le `?` :
   ```
   MONGO_URI=mongodb+srv://libria:TonMotDePasse@cluster0.xxxxx.mongodb.net/libria?retryWrites=true&w=majority
   ```
7. `npm run seed` → les collections sont créées. Tu peux les voir dans Atlas : *Database → Browse Collections*.

*(Alternative locale : installer MongoDB Community et garder `MONGO_URI=mongodb://127.0.0.1:27017/libria`.)*

## 🔐 Sécurité (à expliquer au prof)
- Mot de passe **haché avec bcrypt** (jamais stocké en clair, jamais renvoyé par l'API).
- **JWT** envoyé dans `Authorization: Bearer …` ; middleware `protect` (connecté) et `adminOnly` (rôle).
- Le rôle est toujours `client` à l'inscription (impossible de s'auto-promouvoir admin).
- Le **prix est relu en base** à la commande (le client ne peut pas le modifier) ; stock géré de façon atomique ; un livre ne s'achète qu'une fois.
- Identifiants Mongo déplacés dans `.env` (l'ancien `connect_db.js` contenait le mot de passe en clair ⚠️ — change-le sur Atlas si tu l'as publié sur GitHub).
- Helmet, CORS restreint, rate-limit sur login/register.

## 🧭 Structure
```
libria/
├─ server.js  connect_db.js  seed.js  .env.example
├─ middleware/auth.js        (protect, adminOnly)
├─ utils/token.js
├─ models/    user · product · order · review · message
├─ routes/    user · product · order · review · contact
└─ client/src/
   ├─ api.js                 (axios + token automatique)
   ├─ redux/                 user · product · cart · ui + store
   └─ components/            Home, Books, BookDetail, Cart, Auth, Account, Admin, About, Contact, Navbarr…
```

## 🎤 Idées de démo pour le compte rendu
Inscription → recherche/filtre → extrait dans la liseuse → panier → commande → bibliothèque → connexion admin → dashboard, ajout d'un livre, changement de statut de commande → montrer les collections dans Atlas (`populate` entre orders / users / products).

## 🛠️ Dépannage
- *« Impossible de charger le catalogue »* : le back n'est pas lancé ou `MONGO_URI` est faux (regarde le terminal).
- *Connexion Atlas refusée* : vérifie Network Access (0.0.0.0/0) et le mot de passe.
- Front sur un autre port ? mets `CLIENT_URL` dans `.env` (CORS).
