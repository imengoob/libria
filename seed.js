/**
 * Données de démonstration :  npm run seed
 * ⚠️ Efface d'abord users, products, orders, reviews, messages.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/user");
const Product = require("./models/product");
const Order = require("./models/order");
const Review = require("./models/review");
const Message = require("./models/message");

let s = 20261201; // aléatoire reproductible
const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const B = (title, author, category, price, year, pages, description, featured = false) => ({
  title, author, category, price, publishedYear: year, pages, description, featured,
  preview: `${description}\n\nChapitre 1 — Ouverture\n\nCet extrait gratuit te donne un aperçu du style et du rythme de « ${title} ». Installe-toi confortablement, ajuste la taille du texte et le thème de lecture, puis laisse-toi porter. La version complète (PDF + EPUB) est disponible dans ta bibliothèque après l'achat.\n\nChapitre 2 — Premiers pas\n\nLes premières pages posent le décor, présentent les personnages et les idées maîtresses. Chaque chapitre a été découpé pour une lecture confortable sur écran, téléphone ou liseuse.`,
  stock: 40 + Math.floor(rnd() * 120),
});

const BOOKS = [
  B("Les Misérables", "Victor Hugo", "Roman", 19.9, 1862, 1488, "Jean Valjean, ancien forçat, tente de se reconstruire dans une France qui ne pardonne pas. Une fresque immense sur la justice, la misère et la rédemption.", true),
  B("L'Étranger", "Albert Camus", "Roman", 12.5, 1942, 186, "À Alger, Meursault enterre sa mère sans larmes puis commet un acte irréparable sous le soleil. Un récit sec et fascinant sur l'absurde.", true),
  B("Le Petit Prince", "Antoine de Saint-Exupéry", "Jeunesse", 9.9, 1943, 96, "Un aviateur en panne dans le désert rencontre un enfant venu d'une autre planète. Un conte poétique sur l'amitié et l'essentiel.", true),
  B("Madame Bovary", "Gustave Flaubert", "Roman", 11.9, 1857, 460, "Emma rêve d'une vie romanesque, bien loin de la province et de son mariage. Le roman réaliste par excellence.", false),
  B("Le Comte de Monte-Cristo", "Alexandre Dumas", "Aventure", 22.0, 1844, 1500, "Trahi et emprisonné, Edmond Dantès s'évade et prépare une vengeance minutieuse. Le grand roman d'aventures français.", true),
  B("Germinal", "Émile Zola", "Roman", 13.5, 1885, 592, "Dans le Nord, les mineurs se révoltent contre leurs conditions de vie. Un chef-d'œuvre naturaliste puissant.", false),
  B("Candide", "Voltaire", "Philosophie", 7.9, 1759, 144, "Candide traverse le monde en cherchant si « tout est pour le mieux ». Un conte philosophique plein d'ironie.", false),
  B("Les Fleurs du mal", "Charles Baudelaire", "Poésie", 8.9, 1857, 220, "Le recueil qui a bouleversé la poésie moderne : spleen, idéal, beauté et modernité.", false),
  B("Le Rouge et le Noir", "Stendhal", "Roman", 12.9, 1830, 560, "Julien Sorel, jeune ambitieux, tente de s'élever dans la société de la Restauration.", false),
  B("Notre-Dame de Paris", "Victor Hugo", "Roman", 14.5, 1831, 640, "Quasimodo, Esmeralda et Frollo s'affrontent dans le Paris médiéval autour de la célèbre cathédrale.", false),
  B("Vingt mille lieues sous les mers", "Jules Verne", "Science-fiction", 10.9, 1870, 480, "À bord du Nautilus, le capitaine Nemo entraîne ses invités dans les profondeurs des océans.", true),
  B("Voyage au centre de la Terre", "Jules Verne", "Science-fiction", 9.5, 1864, 320, "Un professeur et son neveu descendent dans un volcan islandais pour atteindre le cœur du globe.", false),
  B("Le Tour du monde en 80 jours", "Jules Verne", "Aventure", 8.5, 1872, 300, "Phileas Fogg parie qu'il peut faire le tour de la planète en quatre-vingts jours.", false),
  B("Les Trois Mousquetaires", "Alexandre Dumas", "Aventure", 15.5, 1844, 800, "D'Artagnan monte à Paris pour devenir mousquetaire et se lie avec Athos, Porthos et Aramis.", false),
  B("Arsène Lupin, gentleman-cambrioleur", "Maurice Leblanc", "Policier", 8.9, 1907, 260, "Les premières aventures du célèbre voleur élégant et de ses coups de génie.", false),
  B("Le Fantôme de l'Opéra", "Gaston Leroux", "Policier", 9.9, 1910, 380, "Un mystérieux fantôme hante l'Opéra de Paris et s'éprend d'une jeune cantatrice.", false),
  B("Discours de la méthode", "René Descartes", "Philosophie", 6.9, 1637, 120, "Le texte fondateur de la philosophie moderne : « je pense, donc je suis ».", false),
  B("Le Deuxième Sexe", "Simone de Beauvoir", "Philosophie", 16.9, 1949, 1000, "Une analyse fondatrice de la condition des femmes qui a marqué le féminisme.", false),
  B("Contes de Perrault", "Charles Perrault", "Jeunesse", 6.5, 1697, 110, "Cendrillon, Le Petit Chaperon rouge, La Belle au bois dormant : les contes qui ont traversé les siècles.", false),
  B("Alice au pays des merveilles", "Lewis Carroll", "Jeunesse", 7.5, 1865, 200, "Alice suit un lapin blanc et tombe dans un monde absurde et merveilleux.", false),
  B("Apprendre JavaScript moderne", "Équipe Libria", "Informatique", 24.9, 2025, 420, "Variables, fonctions, asynchronisme, modules : un guide pratique pour maîtriser JavaScript moderne.", true),
  B("Le guide MERN pas à pas", "Équipe Libria", "Informatique", 29.9, 2026, 380, "MongoDB, Express, React et Node : construis une application complète avec authentification et déploiement.", true),
  B("Atomic Habits (édition française)", "James Clear", "Développement personnel", 17.9, 2018, 320, "Une méthode concrète pour construire de bonnes habitudes et en finir avec les mauvaises, par petits pas.", false),
  B("L'Art de la guerre", "Sun Tzu", "Histoire", 5.9, -500, 90, "Le traité de stratégie le plus célèbre au monde, applicable bien au-delà du champ de bataille.", false),
];

const COMMENTS = ["Magnifique, je le relis chaque année.", "Un classique indispensable.", "Très bien écrit, lecture agréable sur liseuse.", "Livraison instantanée, format parfait !", "Un peu long mais captivant.", "Coup de cœur ! Je recommande.", "Excellent rapport qualité/prix.", "Une belle découverte."];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("📦 Connecté à", mongoose.connection.name);
  // supprime l'ancien index texte créé par la première tentative (s'il existe)
  try { await Product.collection.dropIndexes(); } catch (e) { /* rien à supprimer */ }
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({}), Review.deleteMany({}), Message.deleteMany({})]);
  const admin = await User.create({ name: "Administrateur", email: "admin@libria.com", password: "Admin123!", role: "admin" });
  const client = await User.create({ name: "Lecteur Démo", email: "lecteur@libria.com", password: "Client123!" });
  const names = ["Sarra Ben Ali", "Yassine Trabelsi", "Meriem Gharbi", "Omar Jlassi", "Nour Hamdi", "Ines Mejri"];
  const others = [];
  for (const n of names) others.push(await User.create({ name: n, email: n.split(" ")[0].toLowerCase() + "@mail.com", password: "Client123!" }));
  const customers = [client, ...others];

  const books = await Product.insertMany(BOOKS);
  console.log(`📚 ${books.length} livres`);

  const sold = {};
  const now = Date.now();
  for (let i = 0; i < 34; i++) {
    const u = pick(customers);
    const n = 1 + Math.floor(rnd() * 3);
    const chosen = [...new Set(Array.from({ length: n }, () => pick(books)))];
    const o = await Order.create({
      user: u._id, items: chosen.map((b) => ({ product: b._id, title: b.title, price: b.price })),
      total: Math.round(chosen.reduce((t, b) => t + b.price, 0) * 100) / 100,
      status: pick(["payée", "payée", "terminée", "terminée", "en attente", "annulée"]),
      createdAt: new Date(now - Math.floor(rnd() * 150) * 86400000),
    });
    if (o.status !== "annulée") chosen.forEach((b) => (sold[b._id] = (sold[b._id] || 0) + 1));
  }
  await Promise.all(books.map((b) => Product.updateOne({ _id: b._id }, { $inc: { stock: -(sold[b._id] || 0) }, salesCount: sold[b._id] || 0 })));

  let rc = 0;
  for (const b of books) {
    const raters = customers.filter(() => rnd() > 0.55);
    let sum = 0;
    for (const u of raters) { const r = 3 + Math.floor(rnd() * 3); sum += r; await Review.create({ product: b._id, user: u._id, rating: r, comment: pick(COMMENTS) }); rc++; }
    if (raters.length) await Product.updateOne({ _id: b._id }, { ratingAvg: Math.round((sum / raters.length) * 10) / 10, ratingCount: raters.length });
  }
  console.log(`⭐ ${rc} avis`);
  await Message.create({ name: "Karim", email: "karim@mail.com", subject: "Format EPUB", text: "Bonjour, les livres sont-ils compatibles avec Kindle ?" });
  await User.updateOne({ _id: client._id }, { wishlist: [books[0]._id, books[2]._id] });

  console.log("\n✅ Base prête ! Comptes de test :\n   👑 Admin  : admin@libria.com   / Admin123!\n   📖 Client : lecteur@libria.com / Client123!");
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
