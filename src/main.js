import './styles/main.css';

import {
  site,
  categories,
  getRecipes,
  getRecipeById,
  resolveRecipe,
  recipeDataIssues,
  getCategoryById,
} from './js/data.js';
import { parseHash, startRouter } from './js/router.js';
import { prefersReducedMotion, pluralize } from './js/format.js';
import { getFavorites, isFavorite, toggleFavorite } from './js/favorites.js';
import {
  SiteHeader,
  initSiteHeader,
  setActiveNav,
  updateFavoritesBadges,
} from './components/site-header.js';
import { SiteFooter } from './components/site-footer.js';
import { HomePage, applyHomeFilters } from './pages/home-page.js';
import { FavoritesPage } from './pages/favorites-page.js';
import { RecipePage, updateRecipeServings } from './pages/recipe-page.js';
import { NotFoundPage } from './pages/not-found-page.js';

const app = document.querySelector('#app');
const recipes = getRecipes();

app.innerHTML = `
  ${SiteHeader({ site })}
  <main class="site-main" id="contenido" tabindex="-1"></main>
  ${SiteFooter({ site })}
`;

const outlet = app.querySelector('#contenido');
initSiteHeader(app);
updateFavoritesBadges();

// Si una fotografía principal no carga (ruta rota, archivo ausente...),
// se sustituye automáticamente por la imagen predeterminada.
document.addEventListener(
  'error',
  (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const fallback = image.dataset.fallbackImage;
    if (!fallback || image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = fallback;
  },
  true,
);

// Rutas que muestran la portada (con desplazamiento opcional a una sección).
const HOME_ROUTES = {
  '/': { active: 'inicio', scrollTo: null },
  '/categorias': { active: 'categorias', scrollTo: 'categorias' },
  '/recetas': { active: 'recetas', scrollTo: 'recetas' },
  '/sobre': { active: 'sobre', scrollTo: 'sobre' },
};

function resolveRoute({ path, query }) {
  if (Object.hasOwn(HOME_ROUTES, path)) {
    const categoryId = query.categoria ?? null;
    const activeCategory = categoryId ? getCategoryById(categoryId) : null;

    return {
      type: 'home',
      path,
      active: HOME_ROUTES[path].active,
      scrollTo: HOME_ROUTES[path].scrollTo,
      categoryId: activeCategory?.id ?? null,
      query: query.q ?? '',
    };
  }

  if (path === '/favoritos') {
    return { type: 'favorites', path, active: 'favoritos' };
  }

  if (path.startsWith('/receta/')) {
    return {
      type: 'recipe',
      path,
      id: decodeURIComponent(path.slice('/receta/'.length)),
      active: null,
    };
  }

  return { type: 'not-found', path, active: null };
}

let previousPath = null;
let cameFromInternal = false;
let currentRoute = null;
let searchQuery = '';

/* --------------------------------------------------------------------------
   Buscador (cabecera de escritorio, buscador móvil y buscador de la sección)
   -------------------------------------------------------------------------- */
function syncSearchInputs(value) {
  document.querySelectorAll('[data-search-input]').forEach((input) => {
    if (input.value !== value) input.value = value;
  });
}

function updateSearchInUrl(value) {
  if (currentRoute?.type !== 'home') return;

  const params = new URLSearchParams();
  if (currentRoute.categoryId) params.set('categoria', currentRoute.categoryId);
  const term = value.trim();
  if (term) params.set('q', term);

  const queryString = params.toString();
  const newHash = `#${currentRoute.path}${queryString ? `?${queryString}` : ''}`;
  if (window.location.hash !== newHash) {
    window.history.replaceState(null, '', newHash);
  }
  currentRoute.query = term;
}

function handleSearchInput(input) {
  searchQuery = input.value;
  syncSearchInputs(searchQuery);

  if (currentRoute?.type === 'home') {
    applyHomeFilters(outlet, { categoryId: currentRoute.categoryId, search: searchQuery });
    updateSearchInUrl(searchQuery);
  }
}

function handleSearchSubmit(form) {
  const input = form.querySelector('[data-search-input]');
  searchQuery = input?.value ?? '';
  syncSearchInputs(searchQuery);

  if (currentRoute?.type === 'home') {
    updateSearchInUrl(searchQuery);
    applyHomeFilters(outlet, { categoryId: currentRoute.categoryId, search: searchQuery });
    scrollToSection('recetas');
    if (searchQuery.trim()) outlet.focus({ preventScroll: true });
    return;
  }

  const term = searchQuery.trim();
  window.location.hash = term ? `#/recetas?q=${encodeURIComponent(term)}` : '#/recetas';
}

document.addEventListener('input', (event) => {
  const input = event.target.closest?.('[data-search-input]');
  if (input) handleSearchInput(input);
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest?.('[data-search-form]');
  if (!form) return;
  event.preventDefault();
  handleSearchSubmit(form);
});

/* --------------------------------------------------------------------------
   Favoritos
   -------------------------------------------------------------------------- */
function syncFavoriteButtons() {
  document.querySelectorAll('[data-favorite-toggle]').forEach((button) => {
    const id = button.dataset.recipeId;
    const active = isFavorite(id);
    const recipe = getRecipeById(id);
    const name = recipe?.title ?? '';

    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute(
      'aria-label',
      `${active ? 'Quitar de favoritos' : 'Añadir a favoritos'}${name ? `: ${name}` : ''}`,
    );

    const label = button.querySelector('[data-favorite-label]');
    if (label) label.textContent = active ? 'Quitar de favoritos' : 'Guardar en favoritos';
  });
}

function handleFavoriteToggle(button) {
  const id = button.dataset.recipeId;
  if (!id || !getRecipeById(id)) return;

  toggleFavorite(id);
  syncFavoriteButtons();
  updateFavoritesBadges();

  // En la página de favoritos, al quitar una receta desaparece de la lista.
  if (currentRoute?.type === 'favorites') {
    renderFavorites({ preserveScroll: true });
  }
}

/* --------------------------------------------------------------------------
   Acciones de la ficha de receta: volver, raciones, imprimir y compartir
   -------------------------------------------------------------------------- */
function showRecipeFeedback(message) {
  const feedback = outlet.querySelector('[data-share-feedback]');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.add('is-visible');
  window.clearTimeout(showRecipeFeedback.timer);
  showRecipeFeedback.timer = window.setTimeout(() => {
    feedback.classList.remove('is-visible');
    feedback.textContent = '';
  }, 4200);
}

function copyTextFallback(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('No se pudo copiar el enlace');
}

async function shareRecipe(button) {
  const recipe = getRecipeById(button.dataset.recipeId);
  if (!recipe) return;

  const baseUrl = window.location.href.split('#')[0];
  const url = `${baseUrl}#/receta/${encodeURIComponent(recipe.slug)}`;
  const shareData = {
    title: `${recipe.title} · ${site.name}`,
    text: recipe.subtitle ?? recipe.description ?? '',
    url,
  };

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      // Si la persona cancela el panel nativo, no hay que avisar de nada.
      if (error?.name === 'AbortError') return;
    }
  }

  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(`${recipe.title} — ${url}`);
    else copyTextFallback(`${recipe.title} — ${url}`);
    showRecipeFeedback('Enlace de la receta copiado al portapapeles.');
  } catch {
    showRecipeFeedback(`Comparte esta receta: ${url}`);
  }
}

document.addEventListener('click', (event) => {
  const backButton = event.target.closest?.('[data-recipe-back]');
  if (backButton) {
    if (cameFromInternal) {
      event.preventDefault();
      window.history.back();
    }
    return;
  }

  const servingsButton = event.target.closest?.('[data-servings-step]');
  if (servingsButton) {
    const article = servingsButton.closest('.recipe');
    if (!article) return;
    const current = Number(article.dataset.servings) || Number(article.dataset.baseServings) || 1;
    updateRecipeServings(article, current + Number(servingsButton.dataset.servingsStep));
    return;
  }

  const printButton = event.target.closest?.('[data-print-recipe]');
  if (printButton) {
    event.preventDefault();
    window.print();
    return;
  }

  const shareButton = event.target.closest?.('[data-share-recipe]');
  if (shareButton) {
    event.preventDefault();
    shareRecipe(shareButton);
    return;
  }

  const favoriteButton = event.target.closest?.('[data-favorite-toggle]');
  if (favoriteButton) {
    event.preventDefault();
    handleFavoriteToggle(favoriteButton);
    return;
  }

  const emptyLink = event.target.closest?.('[data-empty-link]');
  if (emptyLink && currentRoute?.type === 'home' && searchQuery.trim()) {
    event.preventDefault();
    searchQuery = '';
    syncSearchInputs('');
    applyHomeFilters(outlet, { categoryId: currentRoute.categoryId, search: '' });
    updateSearchInUrl('');
  }
});

/* --------------------------------------------------------------------------
   Render
   -------------------------------------------------------------------------- */
function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function renderFavorites({ preserveScroll = false } = {}) {
  const scrollY = window.scrollY;
  const favoriteRecipes = getFavorites()
    .map((id) => getRecipeById(id))
    .filter(Boolean);

  outlet.innerHTML = FavoritesPage({
    recipes: favoriteRecipes,
    categories,
    totalRecipes: recipes.length,
  });
  document.title = `Favoritos · ${site.name}`;
  setActiveNav('favoritos');
  updateFavoritesBadges();

  window.requestAnimationFrame(() => {
    if (preserveScroll) window.scrollTo({ top: scrollY, left: 0 });
    else window.scrollTo({ top: 0, left: 0 });
    outlet.focus({ preventScroll: true });
  });
}

function render(route) {
  currentRoute = route;
  const { path } = route;

  if (route.type === 'home') {
    searchQuery = route.query ?? '';

    outlet.innerHTML = HomePage({
      site,
      recipes,
      categories,
      categoryId: route.categoryId,
    });

    syncSearchInputs(searchQuery);
    applyHomeFilters(outlet, { categoryId: route.categoryId, search: searchQuery });

    document.title =
      route.categoryId && route.scrollTo === 'recetas'
        ? `${getCategoryById(route.categoryId)?.name ?? 'Recetas'} · ${site.name}`
        : `${site.name} · ${site.tagline}`;
    setActiveNav(route.active);
    updateFavoritesBadges();

    const shouldScrollTop = path === '/' && previousPath !== '/';

    window.requestAnimationFrame(() => {
      if (route.scrollTo) scrollToSection(route.scrollTo);
      else if (shouldScrollTop || previousPath === null) window.scrollTo({ top: 0, left: 0 });
      outlet.focus({ preventScroll: true });
    });
  } else if (route.type === 'favorites') {
    searchQuery = '';
    syncSearchInputs('');
    renderFavorites();
  } else if (route.type === 'recipe') {
    searchQuery = '';
    syncSearchInputs('');
    const recipe = resolveRecipe(route.id);
    cameFromInternal = previousPath !== null;

    if (!recipe) {
      renderNotFound({ missingRecipe: true });
    } else {
      outlet.innerHTML = RecipePage({
        recipe,
        category: getCategoryById(recipe.category),
      });
      const article = outlet.querySelector('.recipe');
      if (article) updateRecipeServings(article, Number(article.dataset.baseServings));
      document.title = `${recipe.title} · ${site.name}`;
      setActiveNav(null);
      window.scrollTo({ top: 0, left: 0 });
      outlet.focus({ preventScroll: true });
    }
  } else {
    searchQuery = '';
    syncSearchInputs('');
    renderNotFound({ missingRecipe: false });
  }

  previousPath = path;
}

function renderNotFound({ missingRecipe }) {
  outlet.innerHTML = NotFoundPage({ missingRecipe });
  document.title = `${missingRecipe ? 'Receta no encontrada' : 'Página no encontrada'} · ${site.name}`;
  setActiveNav(null);
  window.scrollTo({ top: 0, left: 0 });
  outlet.focus({ preventScroll: true });
}

startRouter((location) => {
  render(resolveRoute(location));
});

// En desarrollo, utilidad para inspeccionar los datos desde la consola.
if (import.meta.env.DEV) {
  window.__recetario = {
    site,
    categories,
    recipes,
    recipeDataIssues,
    parseHash,
    pluralize,
  };
}
