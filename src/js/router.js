/**
 * Enrutado por hash (#/ruta?param=valor).
 * No necesita configuración especial en el servidor y funciona en
 * cualquier alojamiento estático, incluido GitHub Pages.
 */
export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');

  let path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  if (path.length > 1) path = path.replace(/\/+$/, '');

  const params = new URLSearchParams(queryPart);

  return {
    path,
    params,
    query: Object.fromEntries(params.entries()),
  };
}

/** Ejecuta `onChange` en cada cambio de ruta (incluida la carga inicial). */
export function startRouter(onChange) {
  const handleChange = () => onChange(parseHash());
  window.addEventListener('hashchange', handleChange);
  handleChange();
  return () => window.removeEventListener('hashchange', handleChange);
}
