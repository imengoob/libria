import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiSearch, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { getproducts, getcategories } from '../redux/productSlice'
import BookCard from './BookCard'

function Books() {
  const dispatch = useDispatch();
  const [sp, setSp] = useSearchParams();
  const { products, total, pages, categories, loading, error } = useSelector((s) => s.product);
  const q = sp.get("q") || "", category = sp.get("category") || "all", sort = sp.get("sort") || "new";
  const min = sp.get("min") || "", max = sp.get("max") || "", page = +(sp.get("page") || 1);
  const [text, setText] = useState(q);

  useEffect(() => { dispatch(getcategories()); }, [dispatch]);
  useEffect(() => { setText(q); }, [q]);
  useEffect(() => {
    dispatch(getproducts({ q, category, sort, min, max, page, limit: 12 }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [q, category, sort, min, max, page, dispatch]);

  const set = (patch) => {
    const n = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v === "all" || v == null ? n.delete(k) : n.set(k, v)));
    if (!("page" in patch)) n.delete("page");
    setSp(n);
  };
  const hasFilter = q || category !== "all" || min || max;

  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Catalogue</span><h2>Tous les livres</h2></div><span className="muted">{total} résultat{total > 1 ? "s" : ""}</span></div>
      <div className="catalog">
        <aside className="filters">
          <form className="field-icon" onSubmit={(e) => { e.preventDefault(); set({ q: text }); }}>
            <FiSearch /><input className="input" placeholder="Titre, auteur…" value={text} onChange={(e) => setText(e.target.value)} />
          </form>
          <h6>Catégories</h6>
          <button className={`cat-btn ${category === "all" ? "act" : ""}`} onClick={() => set({ category: "all" })}>Toutes</button>
          {categories.map((c) => <button key={c.name} className={`cat-btn ${category === c.name ? "act" : ""}`} onClick={() => set({ category: c.name })}>{c.name}<small>{c.count}</small></button>)}
          <h6>Prix (€)</h6>
          <div className="price-range">
            <input className="input" type="number" min="0" placeholder="Min" defaultValue={min} key={"a" + min} onBlur={(e) => set({ min: e.target.value })} />
            <input className="input" type="number" min="0" placeholder="Max" defaultValue={max} key={"b" + max} onBlur={(e) => set({ max: e.target.value })} />
          </div>
          {hasFilter && <button className="btn-soft sm mt-3" onClick={() => setSp({})}><FiX /> Réinitialiser</button>}
        </aside>

        <div>
          <div className="toolbar">
            <div className="chips">{q && <span className="chip act">« {q} » <FiX onClick={() => set({ q: "" })} /></span>}{category !== "all" && <span className="chip act">{category} <FiX onClick={() => set({ category: "all" })} /></span>}</div>
            <select className="input select" value={sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="new">Nouveautés</option><option value="popular">Meilleures ventes</option><option value="rating">Mieux notés</option>
              <option value="priceAsc">Prix croissant</option><option value="priceDesc">Prix décroissant</option><option value="title">Titre A→Z</option>
            </select>
          </div>
          {error && <div className="empty">⚠️ {error}</div>}
          {loading ? <div className="grid-books">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton card-sk" />)}</div>
            : products.length === 0 && !error ? <div className="empty"><h4>Aucun livre trouvé</h4><p className="muted">Essaie d'autres mots-clés ou retire des filtres.</p></div>
            : <div className="grid-books">{products.map((b) => <BookCard key={b._id} book={b} />)}</div>}
          {pages > 1 && (
            <div className="pager">
              <button className="icon-btn" disabled={page <= 1} onClick={() => set({ page: page - 1 })}><FiChevronLeft /></button>
              {Array.from({ length: pages }).map((_, i) => <button key={i} className={`pg ${page === i + 1 ? "act" : ""}`} onClick={() => set({ page: i + 1 })}>{i + 1}</button>)}
              <button className="icon-btn" disabled={page >= pages} onClick={() => set({ page: page + 1 })}><FiChevronRight /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default Books
