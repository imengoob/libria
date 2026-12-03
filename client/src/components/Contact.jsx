import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiMail, FiMapPin, FiClock } from 'react-icons/fi'
import api, { errMsg } from '../api'
import { notify } from '../redux/uiSlice'

const FAQ = [
  ["Comment je reçois mon livre ?", "Dès que ta commande est validée, le livre apparaît dans « Ma bibliothèque ». Tu peux le lire en ligne ou le télécharger."],
  ["Puis-je lire un extrait avant d'acheter ?", "Oui, chaque fiche livre propose un extrait gratuit dans notre liseuse."],
  ["Puis-je acheter deux fois le même livre ?", "Non : un livre numérique acheté est à toi pour toujours."],
];

function Contact() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.user.user);
  const [f, setF] = useState({ name: user?.name || "", email: user?.email || "", subject: "", text: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const r = await api.post("/contact", f); dispatch(notify(r.data.msg)); setF({ ...f, subject: "", text: "" }); }
    catch (err) { dispatch(notify(errMsg(err), "error")); }
    setBusy(false);
  };
  return (
    <div className="container section page-top">
      <div className="sec-head"><div><span className="eyebrow">Contact</span><h2>Parle-nous</h2></div></div>
      <div className="contact">
        <form className="panel" onSubmit={submit}>
          <div className="two"><input className="input" placeholder="Nom" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
            <input className="input" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
          <input className="input mt-3" placeholder="Sujet" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} />
          <textarea className="input mt-3" rows="6" placeholder="Ton message…" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} required />
          <button className="btn-gold lg mt-3" disabled={busy}>{busy ? "Envoi…" : "Envoyer le message"}</button>
        </form>
        <div>
          <div className="panel info"><p><FiMail /> contact@libria.com</p><p><FiMapPin /> Tunis, Tunisie</p><p><FiClock /> Lun – Ven · 9h – 18h</p></div>
          <h5 className="mt-4">Questions fréquentes</h5>
          {FAQ.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p className="muted">{a}</p></details>)}
        </div>
      </div>
    </div>
  )
}
export default Contact
