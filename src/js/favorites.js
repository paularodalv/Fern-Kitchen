// Favoritos guardados en el navegador (localStorage).
// La web sigue siendo 100 % estática: no hay cuentas ni servidor.

const STORAGE_KEY = 'dulce-recetario:favoritos';

function readFavorites() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

let favorites = readFavorites();

export function getFavorites() {
  return [...favorites];
}

export function getFavoriteCount() {
  return favorites.length;
}

export function isFavorite(id) {
  return favorites.includes(id);
}

export function toggleFavorite(id) {
  const active = !favorites.includes(id);
  favorites = active ? [...favorites, id] : favorites.filter((item) => item !== id);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Si el navegador bloquea localStorage, los favoritos duran solo la sesión.
  }

  document.dispatchEvent(
    new CustomEvent('favorites:change', {
      detail: { id, active, favorites: getFavorites() },
    }),
  );

  return active;
}
