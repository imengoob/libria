import React from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiHeart, FiShoppingCart, FiBookOpen } from 'react-icons/fi'
import Cover from './Cover'
import Stars from './Stars'
import { money } from '../api'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/userSlice'
import { notify } from '../redux/uiSlice'

function BookCard({ book }) {
  const dispatch = useDispatch();
  const { user, library } = useSelector((s) => s.user);
  const inCart = useSelector((s) => s.cart.items.some((i) => i._id === book._id));
  const owned = library.some((l) => l.book._id === book._id);
  const liked = user?.wishlist?.includes(book._id);

  const like = async (e) => {
    e.preventDefault();
    if (!user) return dispatch(notify("Connecte-toi pour utiliser les favoris", "info"));
    const r = await dispatch(toggleWishlist(book._id));
    if (r.payload?.msg) dispatch(notify(r.payload.msg));
  };
  const add = (e) => {
    e.preventDefault();
    dispatch(addToCart({ _id: book._id, title: book.title, author: book.author, price: book.price, category: book.category, cover: book.cover }));
    dispatch(notify(`« ${book.title} » ajouté au panier`));
  };

  return (
    <Link to={`/books/${book._id}`} className="book-card">
      <div className="book-card-cover">
        <Cover book={book} />
        {owned && <span className="ribbon">Possédé</span>}
        <button className={`heart ${liked ? "on" : ""}`} onClick={like} aria-label="Favori"><FiHeart /></button>
      </div>
      <div className="book-card-body">
        <h5>{book.title}</h5>
        <p className="muted">{book.author}</p>
        <div className="row-between">
          <span className="rate"><Stars value={book.ratingAvg} size={12} /> <small className="muted">({book.ratingCount})</small></span>
          <strong className="price">{money(book.price)}</strong>
        </div>
        {owned
          ? <span className="btn-soft sm"><FiBookOpen /> Dans ma bibliothèque</span>
          : <button className="btn-gold sm" onClick={add} disabled={inCart || book.stock < 1}>
              <FiShoppingCart /> {book.stock < 1 ? "Épuisé" : inCart ? "Dans le panier" : "Ajouter"}
            </button>}
      </div>
    </Link>
  )
}
export default BookCard
