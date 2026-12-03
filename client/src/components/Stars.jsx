import React from 'react'
import { FaStar } from 'react-icons/fa'

// Étoiles : lecture seule, ou cliquables si onChange est fourni
function Stars({ value = 0, onChange, size = 14 }) {
  return (
    <span className="stars" aria-label={`Note ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <FaStar key={n} size={size} className={n <= Math.round(value) ? "on" : "off"}
          style={onChange ? { cursor: "pointer" } : undefined} onClick={onChange ? () => onChange(n) : undefined} />
      ))}
    </span>
  )
}
export default Stars
