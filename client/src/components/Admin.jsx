import React, { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import Modal from 'react-bootstrap/Modal'
import { FiBarChart2, FiBook, FiPackage, FiUsers, FiMessageSquare, FiPlus, FiEdit2, FiTrash2, FiAlertTriangle } from 'react-icons/fi'
import api, { errMsg, money, dateFr } from '../api'
import { notify } from '../redux/uiSlice'
import { STATUS_CLASS } from './Account'

const TABS = [["dash", "Tableau de bord", FiBarChart2], ["books", "Livres", FiBook], ["orders", "Commandes", FiPackage], ["users", "Utilisateurs", FiUsers], ["msgs", "Messages", FiMessageSquare]];
const EMPTY = { title: "", author: "", price: "", category: "Roman", description: "", preview: "", cover: "", stock: 100, pages: 200, publishedYear: 2024, format: "PDF + EPUB", language: "Français", featured: false };

// petit hook : charge une route admin + fonction reload
function useLoad(url, key) {
  const [data, setData] = useState(null);
  const load = useCallback(() => api.get(url).then((r) => setData(key ? r.data[key] : r.data)).catch(() => setData(key ? [] : {})), [url, key]);
  useEffect(() => { load(); }, [load]);
  return [data, load];
}

function Dashboard() {
  const [s] = useLoad("/order/stats/all");
  if (!s || !s.monthly) return <div className="skeleton" style={{ height: 300 }} />;
  const maxM = Math.max(1, ...s.monthly.map((m) => m.total));
  const maxC = Math.max(1, ...s.byCategory.map((c) => c.sales));
  return (
    <>
      <div className="stat-grid">
        <div className="stat"><span>Revenus</span><strong>{money(s.revenue)}</strong></div>
        <div className="stat"><span>Commandes</span><strong>{s.orders}</strong></div>
        <div className="stat"><span>Utilisateurs</span><strong>{s.users}</strong></div>
        <div className="stat"><span>Livres</span><strong>{s.books}</strong></div>
      </div>
      <div className="admin-two">
        <div className="panel"><h5>Revenus des 6 derniers mois</h5>
          <div className="bars">{s.monthly.map((m) => <div key={m.month} className="bar-col"><small>{m.total ? Math.round(m.total) : ""}</small><div className="bar" style={{ height: `${(m.total / maxM) * 100}%` }} /><span>{m.month.slice(5)}/{m.month.slice(2, 4)}</span></div>)}</div></div>
        <div className="panel"><h5>Ventes par catégorie</h5>
          {s.byCategory.slice(0, 7).map((c) => <div key={c.name} className="hbar"><span>{c.name}</span><div><i style={{ width: `${(c.sales / maxC) * 100}%` }} /></div><b>{c.sales}</b></div>)}</div>
      </div>
      <div className="admin-two">
        <div className="panel"><h5>Top 5 des ventes</h5>{s.top.map((b, i) => <div key={b._id} className="row-between top-row"><span><b>{i + 1}.</b> {b.title} <small className="muted">{b.author}</small></span><strong>{b.salesCount}</strong></div>)}</div>
        <div className="panel"><h5><FiAlertTriangle /> Stock faible</h5>{s.lowStock.length === 0 ? <p className="muted">Tout va bien ✅</p> : s.lowStock.map((b) => <div key={b._id} className="row-between top-row"><span>{b.title}</span><span className="status bad">{b.stock}</span></div>)}</div>
      </div>
    </>
  )
}

function Books() {
  const dispatch = useDispatch();
  const [res, load] = useLoad("/product?limit=48&sort=title");
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const books = (res?.products || []).filter((b) => (b.title + b.author).toLowerCase().includes(q.toLowerCase()));
  const save = async (e) => {
    e.preventDefault();
    const body = { ...edit, price: +edit.price, stock: +edit.stock, pages: +edit.pages, publishedYear: +edit.publishedYear };
    try {
      if (edit._id) await api.put(`/product/${edit._id}`, body); else await api.post("/product/add", body);
      dispatch(notify(edit._id ? "Livre mis à jour" : "Livre ajouté")); setEdit(null); load();
    } catch (err) { dispatch(notify(errMsg(err), "error")); }
  };
  const del = async (b) => {
    if (!window.confirm(`Supprimer « ${b.title} » ?`)) return;
    try { await api.delete(`/product/${b._id}`); dispatch(notify("Livre supprimé")); load(); } catch (err) { dispatch(notify(errMsg(err), "error")); }
  };
  const F = (k, label, type = "text", extra = {}) => <div className="mb-2"><label className="muted sm-text">{label}</label><input className="input" type={type} value={edit[k] ?? ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} {...extra} /></div>;
  return (
    <>
      <div className="toolbar"><input className="input" style={{ maxWidth: 280 }} placeholder="Filtrer…" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn-gold sm" onClick={() => setEdit({ ...EMPTY })}><FiPlus /> Ajouter un livre</button></div>
      <div className="table-wrap"><table className="tbl"><thead><tr><th>Titre</th><th>Auteur</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Ventes</th><th /></tr></thead>
        <tbody>{books.map((b) => <tr key={b._id}><td><b>{b.title}</b>{b.featured && <span className="pill ms-2">★</span>}</td><td>{b.author}</td><td>{b.category}</td><td>{money(b.price)}</td><td>{b.stock}</td><td>{b.salesCount}</td>
          <td className="acts"><button className="icon-btn" onClick={() => setEdit({ ...b })}><FiEdit2 /></button><button className="icon-btn danger" onClick={() => del(b)}><FiTrash2 /></button></td></tr>)}</tbody></table></div>
      <Modal show={!!edit} onHide={() => setEdit(null)} centered size="lg" scrollable>
        {edit && <form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>{edit._id ? "Modifier le livre" : "Nouveau livre"}</Modal.Title></Modal.Header>
          <Modal.Body>
            <div className="two">{F("title", "Titre", "text", { required: true })}{F("author", "Auteur", "text", { required: true })}</div>
            <div className="two3">{F("price", "Prix (€)", "number", { required: true, min: 0, step: "0.01" })}{F("category", "Catégorie", "text", { required: true })}{F("stock", "Stock (licences)", "number", { min: 0 })}</div>
            <div className="two3">{F("pages", "Pages", "number")}{F("publishedYear", "Année", "number")}{F("format", "Format")}</div>
            {F("cover", "URL de l'image de couverture (optionnel : sinon couverture générée)")}
            <label className="muted sm-text">Description</label><textarea className="input mb-2" rows="3" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <label className="muted sm-text">Extrait gratuit</label><textarea className="input mb-2" rows="4" value={edit.preview} onChange={(e) => setEdit({ ...edit, preview: e.target.value })} />
            <label className="check"><input type="checkbox" checked={!!edit.featured} onChange={(e) => setEdit({ ...edit, featured: e.target.checked })} /> Mettre à la une</label>
          </Modal.Body>
          <Modal.Footer><button type="button" className="btn-soft" onClick={() => setEdit(null)}>Annuler</button><button className="btn-gold">Enregistrer</button></Modal.Footer>
        </form>}
      </Modal>
    </>
  )
}

function Orders() {
  const dispatch = useDispatch();
  const [orders, load] = useLoad("/order", "orders");
  const setStatus = async (id, status) => {
    try { await api.put(`/order/${id}/status`, { status }); dispatch(notify("Statut mis à jour")); load(); } catch (e) { dispatch(notify(errMsg(e), "error")); }
  };
  if (!orders) return <div className="skeleton" style={{ height: 200 }} />;
  return <div className="table-wrap"><table className="tbl"><thead><tr><th>N°</th><th>Client</th><th>Livres</th><th>Total</th><th>Date</th><th>Statut</th></tr></thead>
    <tbody>{orders.map((o) => <tr key={o._id}><td>#{o._id.slice(-6).toUpperCase()}</td><td>{o.user?.name || "—"}<br /><small className="muted">{o.user?.email}</small></td><td>{o.items.map((i) => i.title).join(", ")}</td><td>{money(o.total)}</td><td>{dateFr(o.createdAt)}</td>
      <td><select className={`input select status-sel ${STATUS_CLASS[o.status]}`} value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>{["en attente", "payée", "terminée", "annulée"].map((s) => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
}

function Users() {
  const dispatch = useDispatch();
  const [users, load] = useLoad("/user", "users");
  const act = async (fn, ok) => { try { await fn(); dispatch(notify(ok)); load(); } catch (e) { dispatch(notify(errMsg(e), "error")); } };
  if (!users) return <div className="skeleton" style={{ height: 200 }} />;
  return <div className="table-wrap"><table className="tbl"><thead><tr><th>Nom</th><th>Email</th><th>Inscrit le</th><th>Rôle</th><th /></tr></thead>
    <tbody>{users.map((u) => <tr key={u._id}><td><b>{u.name}</b></td><td>{u.email}</td><td>{dateFr(u.createdAt)}</td>
      <td><select className="input select" value={u.role} onChange={(e) => act(() => api.put(`/user/${u._id}/role`, { role: e.target.value }), "Rôle mis à jour")}><option value="client">client</option><option value="admin">admin</option></select></td>
      <td className="acts"><button className="icon-btn danger" onClick={() => window.confirm(`Supprimer ${u.name} ?`) && act(() => api.delete(`/user/${u._id}`), "Utilisateur supprimé")}><FiTrash2 /></button></td></tr>)}</tbody></table></div>
}

function Messages() {
  const dispatch = useDispatch();
  const [msgs, load] = useLoad("/contact", "messages");
  const act = async (fn) => { try { await fn(); load(); } catch (e) { dispatch(notify(errMsg(e), "error")); } };
  if (!msgs) return <div className="skeleton" style={{ height: 200 }} />;
  if (!msgs.length) return <div className="empty"><h4>Aucun message</h4></div>;
  return msgs.map((m) => <div key={m._id} className={`panel msg ${m.read ? "" : "unread"}`}>
    <div className="row-between"><div><strong>{m.subject || "(sans sujet)"}</strong> <small className="muted">— {m.name} · {m.email} · {dateFr(m.createdAt)}</small></div>
      <div className="acts"><button className="btn-soft sm" onClick={() => act(() => api.put(`/contact/${m._id}/read`, { read: !m.read }))}>{m.read ? "Marquer non lu" : "Marquer lu"}</button><button className="icon-btn danger" onClick={() => act(() => api.delete(`/contact/${m._id}`))}><FiTrash2 /></button></div></div>
    <p className="mb-0 mt-2">{m.text}</p></div>);
}

function Admin() {
  const [tab, setTab] = useState("dash");
  const View = { dash: Dashboard, books: Books, orders: Orders, users: Users, msgs: Messages }[tab];
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Administration</span><h2>Espace admin</h2></div></div>
      <div className="admin-tabs">{TABS.map(([k, label, Icon]) => <button key={k} className={tab === k ? "act" : ""} onClick={() => setTab(k)}><Icon /> {label}</button>)}</div>
      <View />
    </div>
  )
}
export default Admin
