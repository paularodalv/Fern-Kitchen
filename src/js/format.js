const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapa texto antes de insertarlo en una plantilla HTML. */
export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

/** Minúsculas y sin tildes, para búsquedas tolerantes. */
export function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** 4.8 -> "4,8" */
export function formatRating(value = 0) {
  return Number(value).toLocaleString('es-ES', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/** 45 -> "45 min"; 90 -> "1 h 30 min" */
export function formatTime(minutes = 0) {
  const total = Number(minutes);
  if (!Number.isFinite(total) || total <= 0) return '';
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** 1 receta / 3 recetas */
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
