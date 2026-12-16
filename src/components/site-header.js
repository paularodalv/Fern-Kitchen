import { icon } from '../js/icons.js';
import { escapeHtml } from '../js/format.js';
import { getFavoriteCount } from '../js/favorites.js';

export const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio', href: '#/' },
  { id: 'categorias', label: 'Categorías', href: '#/categorias' },
  { id: 'recetas', label: 'Todas las recetas', href: '#/recetas' },
  { id: 'favoritos', label: 'Favoritos', href: '#/favoritos', badge: true },
  { id: 'sobre', label: 'Sobre mí', href: '#/sobre' },
];

function SearchForm({ id, variant = '', placeholder = 'Buscar recetas…' }) {
  return `
    <form class="header-search ${variant}" role="search" data-search-form>
      <label class="visually-hidden" for="${id}">Buscar recetas por nombre o ingrediente</label>
      <span class="header-search__icon">${icon('search')}</span>
      <input
        class="header-search__input"
        id="${id}"
        type="search"
        name="q"
        placeholder="${escapeHtml(placeholder)}"
        autocomplete="off"
        data-search-input
      />
    </form>
  `;
}

export function SiteHeader({ site }) {
  const favoriteCount = getFavoriteCount();

  return `
    <header class="site-header" data-site-header>
      <div class="container site-header__inner">
        <a class="brand" href="#/" aria-label="${escapeHtml(site.name)} — Inicio">
          <span class="brand__mark">${icon('cupcake')}</span>
          <span class="brand__text">
            <span class="brand__name">${escapeHtml(site.name)}</span>
            <span class="brand__tagline">${escapeHtml(site.tagline)}</span>
          </span>
        </a>

        <nav class="site-nav" id="primary-nav" aria-label="Navegación principal">
          <div class="site-nav__search">
            ${SearchForm({ id: 'search-mobile', variant: 'header-search--mobile' })}
          </div>
          <ul class="site-nav__list">
            ${NAV_ITEMS.map(
              (item) => `
                <li>
                  <a class="site-nav__link" href="${item.href}" data-nav="${item.id}">
                    <span>${item.label}</span>
                    ${
                      item.badge
                        ? `<span class="site-nav__badge" data-favorites-count aria-label="recetas favoritas" ${favoriteCount === 0 ? 'hidden' : ''}>${favoriteCount}</span>`
                        : ''
                    }
                  </a>
                </li>`,
            ).join('')}
          </ul>
          <p class="site-nav__note">${icon('heart')} <span>Recetas caseras para cocinar con calma</span></p>
        </nav>

        <div class="site-header__tools">
          <div class="site-header__search">
            ${SearchForm({ id: 'search-desktop' })}
          </div>

          <button
            class="nav-toggle"
            type="button"
            data-nav-toggle
            aria-expanded="false"
            aria-controls="primary-nav"
            aria-label="Abrir menú"
          >
            <span data-nav-toggle-icon>${icon('menu')}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

/** Activa el enlace de navegación que corresponde a la ruta visible. */
export function setActiveNav(activeId) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const isActive = link.dataset.nav === activeId;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

/** Sincroniza el contador de favoritos de la cabecera. */
export function updateFavoritesBadges() {
  const count = getFavoriteCount();
  document.querySelectorAll('[data-favorites-count]').forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
}

/** Prepara el menú móvil (abrir/cerrar, Escape, clic fuera y al navegar). */
export function initSiteHeader(root) {
  const header = root.querySelector('[data-site-header]');
  if (!header) return;

  const toggle = header.querySelector('[data-nav-toggle]');
  const toggleIcon = header.querySelector('[data-nav-toggle-icon]');
  const nav = header.querySelector('#primary-nav');

  const setOpen = (open) => {
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggleIcon.innerHTML = icon(open ? 'close' : 'menu');
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('nav-open'));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!header.classList.contains('nav-open')) return;
    // composedPath() en lugar de header.contains(event.target): al abrir/cerrar
    // se sustituye el icono del botón y el target original puede quedar fuera del DOM.
    if (!event.composedPath().includes(header)) setOpen(false);
  });

  // Al enviar el buscador (Escritorio o móvil) se cierra el panel móvil.
  header.addEventListener('submit', () => setOpen(false));

  window.addEventListener('hashchange', () => setOpen(false));
}
