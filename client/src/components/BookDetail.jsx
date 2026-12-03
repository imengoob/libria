import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiShoppingCart, FiHeart, FiBookOpen, FiZap, FiTrash2, FiFileText, FiGlobe, FiCalendar, FiLayers } from 'react-icons/fi'
import api, { errMsg, money, dateFr } from '../api'
import Cover from './Cover'
import Stars from './Stars'
import BookCard from './BookCard'
import Reader from './Reader'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/userSlice'
import { notify } from '../redux/uiSlice'

function BookDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, library } = useSelector((s) => s.user);
  const inCart = useSelector((s) => s.cart.items.some((i) => i._id === id));
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [read, setRead] = useState(false);
  const [form, setForm] = useState({ rating: 5, comment: "" });

  const load = () => {
    api.get(`/product/${id}`).then((r) => setData(r.data)).catch(() => setNotFound(true));
    api.get(`/review/product/${id}`).then((r) => setReviews(r.data.reviews)).catch(() => {});
  };
  useEffect(() => { setData(null); setNotFound(false); load(); window.scrollTo(0, 0); }, [id]); // eslint-disable-line

  if (notFound) return <div className="container section page-top empty"><h3>Livre introuvable</h3><Link to="/books" className="btn-gold">Retour au catalogue</Link></div>;
  if (!data) return <div className="container section page-top"><div className="skeleton" style={{ height: 420 }} /></div>;
  const b = data.product;
  const owned = library.some((l) => l.book._id === b._id);
  const liked = user?.wishlist?.includes(b._id);
  const mine = reviews.find((r) => r.user?._id === user?._id);

  const cartItem = { _id: b._id, title: b.title, author: b.author, price: b.price, category: b.category, cover: b.cover };
  const add = () => { dispatch(addToCart(cartItem)); dispatch(notify(`« ${b.title} » ajouté au panier`)); };
  const buyNow = () => { dispatch(addToCart(cartItem)); navigate("/cart"); };
  const like = async () => {
    if (!user) return dispatch(notify("Connecte-toi pour utiliser les favoris", "info"));
    const r = await dispatch(toggleWishlist(b._id)); if (r.payload?.msg) dispatch(notify(r.payload.msg));
  };
  const send = async (e) => {
    e.preventDefault();
    try { const r = await api.post(`/review/product/${id}`, form); dispatch(notify(r.data.msg)); load(); }
    catch (err) { dispatch(notify(errMsg(err), "error")); }
  };
  const del = async (rid) => { try { await api.delete(`/review/${rid}`); load(); } catch (err) { dispatch(notify(errMsg(err), "error")); } };

  return (
    <div className="container section page-top">
      <div className="crumbs"><Link to="/books">Catalogue</Link> / <Link to={`/books?category=${encodeURIComponent(b.category)}`}>{b.category}</Link> / <span>{b.title}</span></div>
      <div className="detail">
        <div className="detail-cover"><Cover book={b} size="xxl" /></div>
        <div>
          <span className="pill">{b.category}</span>
          <h1 className="detail-title">{b.title}</h1>
          <p className="by">par <strong>{b.author}</strong></p>
          <div className="rate mb-3"><Stars value={b.ratingAvg} size={18} /> <strong>{b.ratingAvg || "—"}</strong> <span className="muted">({b.ratingCount} avis)</span></div>
          <p className="lead-sm">{b.description}</p>
          <div className="meta-grid">
            <div><FiLayers /><span>{b.pages} pages</span></div>
            <div><FiFileText /><span>{b.format}</span></div>
            <div><FiGlobe /><span>{b.language}</span></div>
            <div><FiCalendar /><span>{!b.publishedYear ? "—" : b.publishedYear < 0 ? "Antiquité" : b.publishedYear}</span></div>
          </div>
          <div className="buy-box">
            <div><div className="price big">{money(b.price)}</div><small className={b.stock < 15 ? "warn" : "muted"}>{b.stock < 1 ? "Épuisé" : b.stock < 15 ? `Plus que ${b.stock} licences !` : "Disponible"}</small></div>
            <div className="buy-actions">
              {owned ? <button className="btn-gold lg" onClick={() => setRead(true)}><FiBookOpen /> Lire maintenant</button> : <>
                <button className="btn-gold lg" onClick={buyNow} disabled={b.stock < 1}><FiZap /> Acheter</button>
                <button className="btn-ghost lg" onClick={add} disabled={inCart || b.stock < 1}><FiShoppingCart /> {inCart ? "Dans le panier" : "Panier"}</button>
                <button className="btn-ghost lg" onClick={() => setRead(true)}><FiBookOpen /> Lire un extrait</button></>}
              <button className={`icon-btn lg heart-btn ${liked ? "on" : ""}`} onClick={like} aria-label="Favori"><FiHeart /></button>
            </div>
          </div>
        </div>
      </div>

      <section className="reviews">
        <h3>Avis des lecteurs</h3>
        <div className="reviews-grid">
          <div>
            {reviews.length === 0 && <p className="muted">Aucun avis pour le moment. Sois le premier !</p>}
            {reviews.map((r) => (
              <div key={r._id} className="review">
                <div className="avatar sm">{r.user?.name?.[0] || "?"}</div>
                <div className="grow">
                  <div className="row-between"><strong>{r.user?.name || "Lecteur"}</strong><small className="muted">{dateFr(r.createdAt)}</small></div>
                  <Stars value={r.rating} size={12} />
                  <p>{r.comment}</p>
                </div>
                {(user?._id === r.user?._id || user?.role === "admin") && <button className="icon-btn" onClick={() => del(r._id)}><FiTrash2 /></button>}
              </div>
            ))}
          </div>
          <form className="panel" onSubmit={send}>
            <h5>{mine ? "Modifier mon avis" : "Donner mon avis"}</h5>
            {user ? <>
              <Stars value={form.rating} size={24} onChange={(n) => setForm({ ...form, rating: n })} />
              <textarea className="input mt-3" rows="4" placeholder="Qu'as-tu pensé de ce livre ?" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <button className="btn-gold mt-3">Publier</button></>
              : <p className="muted">Il faut être connecté pour laisser un avis. <Link to="/login" className="link">Se connecter</Link></p>}
          </form>
        </div>
      </section>

      {data.similar.length > 0 && <section className="mt-5"><h3>Dans la même catégorie</h3><div className="grid-books mt-3">{data.similar.map((s) => <BookCard key={s._id} book={s} />)}</div></section>}
      <Reader book={b} show={read} onHide={() => setRead(false)} owned={owned} />
    </div>
  )
}
export default BookDetail
