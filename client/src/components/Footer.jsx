import React from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen } from 'react-icons/fi'

function Footer() {
  return (
    <footer className="footer">
      <div className="container foot-grid">
        <div>
          <div className="brand"><span className="brand-mark"><FiBookOpen /></span> Libria</div>
          <p className="muted mt-2">La librairie numérique qui met des milliers d'histoires dans ta poche. Achète, télécharge, lis.</p>
        </div>
        <div><h6>Explorer</h6><Link to="/books">Catalogue</Link><Link to="/books?sort=popular">Meilleures ventes</Link><Link to="/books?sort=rating">Mieux notés</Link></div>
        <div><h6>Mon compte</h6><Link to="/library">Ma bibliothèque</Link><Link to="/orders">Commandes</Link><Link to="/wishlist">Favoris</Link></div>
        <div><h6>Libria</h6><Link to="/about">À propos</Link><Link to="/contact">Contact</Link></div>
      </div>
      <div className="container foot-bottom muted">© {new Date().getFullYear()} Libria — Projet MERN (MongoDB, Express, React, Node)</div>
    </footer>
  )
}
export default Footer
