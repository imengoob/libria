import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiBookOpen, FiDownload } from 'react-icons/fi'
import api, { dateFr, money } from '../api'
import Cover from './Cover'
import BookCard from './BookCard'
import Reader from './Reader'
import { fetchLibrary } from '../redux/userSlice'

// ───── Ma bibliothèque : livres achetés + liseuse ─────
export function Library() {
  const dispatch = useDispatch();
  const library = useSelector((s) => s.user.library);
  const [book, setBook] = useState(null);
  useEffect(() => { dispatch(fetchLibrary()); }, [dispatch]);
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Mes achats</span><h2>Ma bibliothèque</h2></div><span className="muted">{library.length} livre{library.length > 1 ? "s" : ""}</span></div>
      {library.length === 0 ? <div className="empty"><FiBookOpen size={44} /><h4>Ta bibliothèque est vide</h4><p className="muted">Les livres que tu achètes apparaissent ici, prêts à lire.</p><Link to="/books" className="btn-gold">Trouver un livre</Link></div>
        : <div className="grid-books">{library.map(({ book: b, purchasedAt }) => (
          <div key={b._id} className="book-card static">
            <div className="book-card-cover"><Cover book={b} /></div>
            <div className="book-card-body">
              <h5>{b.title}</h5><p className="muted">{b.author} · acheté le {dateFr(purchasedAt)}</p>
              <button className="btn-gold sm" onClick={() => setBook(b)}><FiBookOpen /> Lire</button>
              <Link to={`/books/${b._id}`} className="btn-soft sm"><FiDownload /> Fiche</Link>
            </div>
          </div>))}</div>}
      <Reader book={book} show={!!book} onHide={() => setBook(null)} owned />
    </div>
  )
}

// ───── Mes commandes ─────
export const STATUS_CLASS = { "en attente": "warn", "payée": "ok", "terminée": "ok", "annulée": "bad" };
export function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get("/order/mine").then((r) => setOrders(r.data.orders)).catch(() => setOrders([])); }, []);
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Historique</span><h2>Mes commandes</h2></div></div>
      {!orders ? <div className="skeleton" style={{ height: 200 }} /> : orders.length === 0 ? <div className="empty"><h4>Aucune commande</h4><Link to="/books" className="btn-gold">Voir le catalogue</Link></div>
        : orders.map((o) => (
          <div key={o._id} className="panel order">
            <div className="row-between"><div><strong>Commande #{o._id.slice(-6).toUpperCase()}</strong><p className="muted mb-0">{dateFr(o.createdAt)} · {o.paymentMethod}</p></div>
              <div className="text-end"><span className={`status ${STATUS_CLASS[o.status]}`}>{o.status}</span><div className="price">{money(o.total)}</div></div></div>
            <ul>{o.items.map((i) => <li key={i._id}><Link to={`/books/${i.product?._id || ""}`}>{i.title}</Link><span>{money(i.price)}</span></li>)}</ul>
          </div>))}
    </div>
  )
}

// ───── Favoris ─────
export function Wishlist() {
  const wl = useSelector((s) => s.user.user?.wishlist);
  const [books, setBooks] = useState(null);
  useEffect(() => { api.get("/user/wishlist").then((r) => setBooks(r.data.books)).catch(() => setBooks([])); }, [wl?.length]);
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">À lire plus tard</span><h2>Mes favoris</h2></div></div>
      {!books ? <div className="skeleton" style={{ height: 200 }} /> : books.length === 0 ? <div className="empty"><h4>Pas encore de favoris</h4><p className="muted">Clique sur le cœur d'un livre pour le retrouver ici.</p><Link to="/books" className="btn-gold">Explorer</Link></div>
        : <div className="grid-books">{books.filter((b) => wl?.includes(b._id)).map((b) => <BookCard key={b._id} book={b} />)}</div>}
    </div>
  )
}
