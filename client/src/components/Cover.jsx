import React from 'react'

const PALETTES = {
  "Roman": ["#7f1d1d", "#f59e0b"], "Aventure": ["#0f766e", "#fbbf24"], "Jeunesse": ["#be185d", "#fbbf24"],
  "Philosophie": ["#312e81", "#a78bfa"], "Poésie": ["#581c87", "#f472b6"], "Science-fiction": ["#0c4a6e", "#22d3ee"],
  "Policier": ["#1f2937", "#ef4444"], "Informatique": ["#064e3b", "#34d399"], "Développement personnel": ["#9a3412", "#fde68a"],
  "Histoire": ["#78350f", "#d6d3d1"],
};
const FALLBACK = [["#1e3a8a", "#38bdf8"], ["#831843", "#fb7185"], ["#14532d", "#a3e635"], ["#4c1d95", "#e879f9"]];

// Couverture générée automatiquement (ou image si le livre a une URL "cover")
function Cover({ book, size = "md" }) {
  if (!book) return null;
  if (book.cover) return <div className={`cover ${size}`}><img src={book.cover} alt={book.title} loading="lazy" /></div>;
  const [a, b] = PALETTES[book.category] || FALLBACK[(book.title?.length || 0) % FALLBACK.length];
  const angle = 120 + ((book.title?.length || 5) * 17) % 90;
  return (
    <div className={`cover ${size}`} style={{ "--a": a, "--b": b, "--ang": angle + "deg" }}>
      <div className="cover-in">
        <span className="cover-cat">{book.category}</span>
        <h4>{book.title}</h4>
        <span className="cover-auth">{book.author}</span>
      </div>
    </div>
  )
}
export default Cover
