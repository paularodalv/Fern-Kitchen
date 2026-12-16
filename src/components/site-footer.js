import { icon, doodle } from '../js/icons.js';
import { escapeHtml } from '../js/format.js';

export function SiteFooter({ site }) {
  const year = new Date().getFullYear();

  return `
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <div class="site-footer__brand">
          <a class="brand brand--footer" href="#/" aria-label="${escapeHtml(site.name)} — Inicio">
            <span class="brand__mark">${icon('cupcake')}</span>
            <span class="brand__text">
              <span class="brand__name">${escapeHtml(site.name)}</span>
              <span class="brand__tagline">${escapeHtml(site.tagline)}</span>
            </span>
          </a>
          <p class="site-footer__message">${escapeHtml(site.footer.message)}</p>
        </div>

        <nav class="site-footer__nav" aria-label="Navegación del pie de página">
          <a href="#/">Inicio</a>
          <a href="#/recetas">Recetas</a>
          <a href="#/categorias">Categorías</a>
          <a href="#/sobre">El recetario</a>
        </nav>
      </div>

      <div class="container site-footer__bottom">
        <p>© ${year} ${escapeHtml(site.name)}. ${escapeHtml(site.footer.note)}</p>
        <span class="site-footer__doodle" aria-hidden="true">${doodle('squiggle')}</span>
      </div>
    </footer>
  `;
}
