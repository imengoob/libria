import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiTrash2, FiLock, FiArrowRight, FiShoppingCart } from 'react-icons/fi'
import api, { errMsg, money } from '../api'
import Cover from './Cover'
import { removeFromCart, clearCart } from '../redux/cartSlice'
import { fetchLibrary } from '../redux/userSlice'
import { notify } from '../redux/uiSlice'

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);
  const { user } = useSelector((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [pay, setPay] = useState("Carte bancaire");
  const total = items.reduce((s, i) => s + i.price, 0);

  const checkout = async () => {
    if (!user) { dispatch(notify("Connecte-toi pour valider ta commande", "info")); return navigate("/login", { state: { from: "/cart" } }); }
    setBusy(true);
    try {
      const r = await api.post("/order", { items: items.map((i) => i._id) });
      dispatch(clearCart()); dispatch(fetchLibrary()); dispatch(notify(r.data.msg));
      navigate("/library");
    } catch (e) { dispatch(notify(errMsg(e), "error")); }
    setBusy(false);
  };

  if (!items.length) return (
    <div className="container section page-top empty"><FiShoppingCart size={48} /><h3>Ton panier est vide</h3><p className="muted">Découvre notre catalogue et ajoute tes premiers livres.</p><Link to="/books" className="btn-gold">Explorer le catalogue</Link></div>
  );
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Étape 1/1</span><h2>Mon panier</h2></div><button className="btn-soft sm" onClick={() => dispatch(clearCart())}>Vider</button></div>
      <div className="cart">
        <div>
          {items.map((i) => (
            <div key={i._id} className="cart-item">
              <Link to={`/books/${i._id}`}><Cover book={i} size="sm" /></Link>
              <div className="grow"><Link to={`/books/${i._id}`}><h5>{i.title}</h5></Link><p className="muted">{i.author} · {i.category}</p></div>
              <strong className="price">{money(i.price)}</strong>
              <button className="icon-btn" onClick={() => dispatch(removeFromCart(i._id))} aria-label="Retirer"><FiTrash2 /></button>
            </div>
          ))}
        </div>
        <aside className="panel summary">
          <h5>Récapitulatif</h5>
          <div className="row-between"><span className="muted">{items.length} livre{items.length > 1 ? "s" : ""}</span><span>{money(total)}</span></div>
          <div className="row-between"><span className="muted">Livraison</span><span className="ok">Instantanée</span></div>
          <hr />
          <div className="row-between total"><span>Total</span><strong>{money(total)}</strong></div>
          <label className="mt-3 muted">Moyen de paiement (simulation)</label>
          <select className="input" value={pay} onChange={(e) => setPay(e.target.value)}><option>Carte bancaire</option><option>PayPal</option><option>Flouci / D17</option></select>
          <button className="btn-gold lg w-100 mt-3" onClick={checkout} disabled={busy}>{busy ? "Validation…" : <>Payer {money(total)} <FiArrowRight /></>}</button>
          <p className="muted sm-text mt-2"><FiLock /> Paiement simulé : aucun argent n'est prélevé.</p>
        </aside>
      </div>
    </div>
  )
}
export default Cart
