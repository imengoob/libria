import React, { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiSearch, FiShoppingCart, FiHeart, FiSun, FiMoon, FiUser, FiLogOut, FiBookOpen, FiPackage, FiShield, FiMenu, FiX } from 'react-icons/fi'
import { logout } from '../redux/userSlice'
import { toggleTheme, notify } from '../redux/uiSlice'

function Navbarr() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.user);
  const count = useSelector((s) => s.cart.items.length);
  const theme = useSelector((s) => s.ui.theme);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", on); return () => window.removeEventListener("scroll", on);
  }, []);

  const search = (e) => { e.preventDefault(); navigate(`/books?q=${encodeURIComponent(q)}`); setOpen(false); };
  const out = () => { dispatch(logout()); dispatch(notify("À bientôt !", "info")); setMenu(false); navigate("/"); };
  const close = () => { setOpen(false); setMenu(false); };

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="container nav-in">
        <Link to="/" className="brand" onClick={close}><span className="brand-mark"><FiBookOpen /></span> Libria</Link>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Accueil</NavLink>
          <NavLink to="/books" onClick={close}>Catalogue</NavLink>
          <NavLink to="/about" onClick={close}>À propos</NavLink>
          <NavLink to="/contact" onClick={close}>Contact</NavLink>
          <form className="nav-search mobile-only" onSubmit={search}><FiSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" /></form>
        </nav>
        <form className="nav-search desktop-only" onSubmit={search}><FiSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Titre, auteur…" /></form>
        <div className="nav-actions">
          <button className="icon-btn" onClick={() => dispatch(toggleTheme())} aria-label="Thème">{theme === "dark" ? <FiSun /> : <FiMoon />}</button>
          <Link to="/cart" className="icon-btn" aria-label="Panier"><FiShoppingCart />{count > 0 && <span className="badge-dot">{count}</span>}</Link>
          {user ? (
            <div className="user-menu">
              <button className="avatar" onClick={() => setMenu(!menu)}>{user.name[0].toUpperCase()}</button>
              {menu && (
                <div className="dropdown" onMouseLeave={() => setMenu(false)}>
                  <div className="dd-head"><strong>{user.name}</strong><small className="muted">{user.email}</small>{user.role === "admin" && <span className="pill">Admin</span>}</div>
                  <Link to="/library" onClick={close}><FiBookOpen /> Ma bibliothèque</Link>
                  <Link to="/orders" onClick={close}><FiPackage /> Mes commandes</Link>
                  <Link to="/wishlist" onClick={close}><FiHeart /> Mes favoris</Link>
                  {user.role === "admin" && <Link to="/admin" onClick={close}><FiShield /> Espace admin</Link>}
                  <button onClick={out}><FiLogOut /> Déconnexion</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-gold sm login-btn"><FiUser /> Connexion</Link>
          )}
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <FiX /> : <FiMenu />}</button>
        </div>
      </div>
    </header>
  )
}
export default Navbarr
