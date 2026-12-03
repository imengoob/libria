import React from 'react'
import { Link } from 'react-router-dom'
function NotFound() {
  return <div className="container section page-top empty"><h1 className="grad" style={{ fontSize: "6rem" }}>404</h1><h3>Cette page s'est perdue entre deux chapitres</h3><Link to="/" className="btn-gold">Retour à l'accueil</Link></div>
}
export default NotFound
