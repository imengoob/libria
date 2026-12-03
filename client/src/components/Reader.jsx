import React, { useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import { FiDownload } from 'react-icons/fi'

// Liseuse : taille du texte + thème (clair / sépia / sombre)
function Reader({ book, show, onHide, owned }) {
  const [size, setSize] = useState(18);
  const [mode, setMode] = useState("sepia");
  if (!book) return null;

  const download = () => {
    const txt = `${book.title}\n${book.author}\n\n${book.preview}\n`;
    const url = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${book.title}.txt`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable contentClassName="reader-modal">
      <Modal.Header closeButton>
        <Modal.Title>{book.title} <small className="muted">— {owned ? "Lecture" : "Extrait gratuit"}</small></Modal.Title>
      </Modal.Header>
      <div className="reader-bar">
        <button onClick={() => setSize(Math.max(14, size - 2))}>A−</button>
        <button onClick={() => setSize(Math.min(30, size + 2))}>A+</button>
        <span className="sep" />
        {["light", "sepia", "night"].map((m) => <button key={m} className={mode === m ? "act" : ""} onClick={() => setMode(m)}>{m === "light" ? "Clair" : m === "sepia" ? "Sépia" : "Nuit"}</button>)}
        {owned && <button className="dl" onClick={download}><FiDownload /> Télécharger</button>}
      </div>
      <Modal.Body className={`reader-page ${mode}`}>
        <article style={{ fontSize: size }}>
          <h2>{book.title}</h2>
          <p className="by">{book.author}</p>
          {book.preview.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
          {!owned && <p className="locked">🔒 La suite est disponible après achat.</p>}
        </article>
      </Modal.Body>
    </Modal>
  )
}
export default Reader
