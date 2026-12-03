import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiZap, FiSmartphone, FiShield, FiBookOpen, FiDownload, FiStar } from 'react-icons/fi'
import api from '../api'
import Cover from './Cover'
import BookCard from './BookCard'

const useBooks = (params) => {
  const [books, setBooks] = useState(null);
  useEffect(() => { api.get("/product", { params }).then((r) => setBooks(r.data.products)).catch(() => setBooks([])); }, [JSON.stringify(params)]); // eslint-disable-line
  return books;
};
const Skeletons = ({ n = 4 }) => <div className="grid-books">{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton card-sk" />)}</div>;

function Home() {
  const featured = useBooks({ featured: "true", limit: 8 });
  const popular = useBooks({ sort: "popular", limit: 4 });
  const fresh = useBooks({ sort: "new", limit: 4 });
  const [cats, setCats] = useState([]);
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/product/categories").then((r) => setCats(r.data.categories)).catch(() => {}); }, []);
  useEffect(() => { api.get("/product", { params: { limit: 1 } }).then((r) => setStats(r.data.total)).catch(() => {}); }, []);
  const hero = featured?.slice(0, 3) || [];

  return (
    <div>
      {/* ───── HERO ───── */}
      <section className="hero">
        <div className="aurora a1" /><div className="aurora a2" />
        <div className="container hero-in">
          <div className="hero-text">
            <span className="pill glow"><FiZap /> Livraison instantanée · 100% numérique</span>
            <h1>Des milliers d'histoires,<br /><span className="grad">dans ta poche.</span></h1>
            <p className="lead">Achète un livre, télécharge-le en un clic et lis-le sur ton téléphone, ta tablette ou ta liseuse. Classiques, aventure, science-fiction, informatique…</p>
            <div className="hero-cta">
              <Link to="/books" className="btn-gold lg">Explorer le catalogue <FiArrowRight /></Link>
              <Link to="/register" className="btn-ghost lg">Créer un compte gratuit</Link>
            </div>
            <div className="hero-stats">
              <div><strong>{stats ?? "—"}+</strong><span>livres</span></div>
              <div><strong>4.5<FiStar size={16} /></strong><span>note moyenne</span></div>
              <div><strong>0 s</strong><span>livraison</span></div>
            </div>
          </div>
          <div className="hero-books" aria-hidden="true">
            {hero.map((b, i) => <Link to={`/books/${b._id}`} key={b._id} className={`float f${i}`}><Cover book={b} size="xl" /></Link>)}
          </div>
        </div>
      </section>

      {/* ───── CATEGORIES ───── */}
      <section className="container section">
        <div className="chips">
          {cats.map((c) => <Link key={c.name} to={`/books?category=${encodeURIComponent(c.name)}`} className="chip">{c.name} <small>{c.count}</small></Link>)}
        </div>
      </section>

      {/* ───── A LA UNE ───── */}
      <section className="container section">
        <div className="sec-head"><div><span className="eyebrow">Sélection</span><h2>À la une</h2></div><Link to="/books" className="link-arrow">Tout voir <FiArrowRight /></Link></div>
        {featured ? <div className="grid-books">{featured.map((b) => <BookCard key={b._id} book={b} />)}</div> : <Skeletons n={8} />}
      </section>

      {/* ───── POURQUOI ───── */}
      <section className="container section">
        <div className="features">
          <div className="feature"><span><FiDownload /></span><h5>Téléchargement immédiat</h5><p className="muted">Ton livre arrive dans ta bibliothèque dès la commande validée.</p></div>
          <div className="feature"><span><FiBookOpen /></span><h5>Liseuse intégrée</h5><p className="muted">Lis un extrait gratuit en ligne : taille du texte et thème réglables.</p></div>
          <div className="feature"><span><FiSmartphone /></span><h5>Sur tous tes écrans</h5><p className="muted">PDF + EPUB compatibles téléphone, tablette, liseuse et ordinateur.</p></div>
          <div className="feature"><span><FiShield /></span><h5>Paiement sécurisé</h5><p className="muted">Compte protégé (JWT + bcrypt) et achats enregistrés à vie.</p></div>
        </div>
      </section>

      {/* ───── MEILLEURES VENTES ───── */}
      <section className="container section">
        <div className="sec-head"><div><span className="eyebrow">Tendance</span><h2>Meilleures ventes</h2></div><Link to="/books?sort=popular" className="link-arrow">Voir plus <FiArrowRight /></Link></div>
        {popular ? <div className="grid-books">{popular.map((b) => <BookCard key={b._id} book={b} />)}</div> : <Skeletons />}
      </section>

      {/* ───── NOUVEAUTES ───── */}
      <section className="container section">
        <div className="sec-head"><div><span className="eyebrow">Fraîchement ajoutés</span><h2>Nouveautés</h2></div><Link to="/books?sort=new" className="link-arrow">Voir plus <FiArrowRight /></Link></div>
        {fresh ? <div className="grid-books">{fresh.map((b) => <BookCard key={b._id} book={b} />)}</div> : <Skeletons />}
      </section>

      {/* ───── CTA ───── */}
      <section className="container section">
        <div className="cta">
          <h2>Ta prochaine lecture t'attend.</h2>
          <p>Crée ton compte, ajoute des favoris et construis ta bibliothèque numérique.</p>
          <Link to="/register" className="btn-gold lg">Commencer maintenant <FiArrowRight /></Link>
        </div>
      </section>
    </div>
  )
}
export default Home
