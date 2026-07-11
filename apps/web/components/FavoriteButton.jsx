"use client";

import { useEffect, useState } from "react";
import { getStoredFavorites, toggleFavorite } from "../lib/favorites";

export default function FavoriteButton({ slug, className = "" }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(getStoredFavorites().includes(slug));
    sync();
    window.addEventListener("dpt-favorites-change", sync);
    return () => window.removeEventListener("dpt-favorites-change", sync);
  }, [slug]);

  return (
    <button
      type="button"
      className={`favorite-button ${active ? "is-active" : ""} ${className}`}
      aria-label={active ? "Убрать из избранного" : "В избранное"}
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(slug);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 20.2S4.4 15.5 4.4 10a4.3 4.3 0 0 1 7.6-2.8A4.3 4.3 0 0 1 19.6 10c0 5.5-7.6 10.2-7.6 10.2z"
          fill={undefined}
        />
      </svg>
    </button>
  );
}
