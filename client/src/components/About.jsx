import React from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiHeart, FiZap, FiShield, FiDatabase, FiServer, FiCode, FiCpu } from 'react-icons/fi'

function About() {
  return (
    <div className="page-top">
      <section className="container section about-hero">
        <span className="eyebrow">À propos</span>
        <h1>La lecture, <span className="grad">sans frontières.</span></h1>
        <p className="lead">Libria est une librairie en ligne 100% numérique. Notre mission : rendre la littérature, le savoir et la technique accessibles à tous, en un clic, sur n'importe quel écran.</p>
      </section>
      <section className="container section">
        <div className="features">
          <div className="feature"><span><FiBookOpen /></span><h5>Un catalogue varié</h5><p className="muted">Romans classiques, aventure, science-fiction, philosophie, jeunesse, informatique…</p></div>
          <div className="feature"><span><FiZap /></span><h5>Instantané</h5><p className="muted">Pas de livraison : ton livre est dans ta bibliothèque dès la commande validée.</p></div>
          <div className="feature"><span><FiHeart /></span><h5>Pensé pour les lecteurs</h5><p className="muted">Avis, favoris, extraits gratuits et liseuse confortable.</p></div>
          <div className="feature"><span><FiShield /></span><h5>Sécurisé</h5><p className="muted">Mots de passe hachés (bcrypt), sessions JWT, rôles client / admin.</p></div>
        </div>
      </section>
      <section className="container section">
        <div className="sec-head"><div><span className="eyebrow">Sous le capot</span><h2>La stack MERN</h2></div></div>
        <div className="features">
          <div className="feature"><span><FiDatabase /></span><h5>MongoDB + Mongoose</h5><p className="muted">5 collections : User, Product, Order, Review, Message, avec relations (populate).</p></div>
          <div className="feature"><span><FiServer /></span><h5>Express + Node</h5><p className="muted">API REST, middlewares d'authentification et de rôle, validation, rate-limit, Helmet.</p></div>
          <div className="feature"><span><FiCode /></span><h5>React + Router</h5><p className="muted">Pages dynamiques, routes protégées, design responsive avec mode sombre / clair.</p></div>
          <div className="feature"><span><FiCpu /></span><h5>Redux Toolkit</h5><p className="muted">État global : utilisateur connecté, panier persistant, catalogue, notifications.</p></div>
        </div>
      </section>
      <section className="container section"><div className="cta"><h2>Prêt à lire ?</h2><p>Découvre le catalogue et commence dès maintenant.</p><Link to="/books" className="btn-gold lg">Voir le catalogue</Link></div></section>
    </div>
  )
}
export default About
