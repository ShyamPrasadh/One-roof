/**
 * Entry point. Loads the data, wires the browser events once, and paints the first screen.
 *
 *   index.html  ->  main.js  ->  core/store (data)  ->  router.js (render)  ->  views / components
 */
import './actions.js';
import { LOGO_HTML, icon } from './assets.js';
import { matchLanguageLayout } from './components/language-parity.js';
import { closeSheet } from './components/sheet.js';
import { toast } from './components/toast.js';
import { renderApp, rerender } from './router.js';
import { startEventDispatch } from './core/events.js';
import { state, ui } from './core/state.js';
import { initStore, onDataReloaded, onStoreError } from './core/store.js';
import { $ } from './core/util.js';
import { syncServiceTabs } from './views/services.js';

onStoreError((message) => toast(message));
onDataReloaded(() => rerender());

async function boot() {
  await initStore();

  startEventDispatch();

  // Static chrome that never re-renders
  $('#lg').innerHTML = LOGO_HTML;
  $('#is').innerHTML = icon('search', 18);
  $('#app').addEventListener('scroll', syncServiceTabs, { passive: true });

  // Navigation: the hash is the route
  let lastRoute = location.hash.slice(1) || 'home';
  addEventListener('hashchange', () => {
    ui.rateDraft = null;
    // the search box is shared by both tabs: switching tab starts it fresh
    const route = location.hash.slice(1) || 'home';
    if ((route == 'services') != (lastRoute == 'services') && ui.search) {
      ui.search = '';
      $('#q').value = '';
    }
    lastRoute = route;
    if ($('#md').classList.contains('show')) closeSheet();
    ui.entering = 1;
    renderApp();
    $('#app').scrollTop = 0;
  });

  // Tamil layout must be re-fitted when the width changes or web fonts finish loading
  const refitTamil = () => {
    if (state.lang == 'ta') rerender();
  };
  addEventListener('resize', () => {
    if (innerWidth == ui.viewportWidth) return;
    ui.viewportWidth = innerWidth;
    clearTimeout(matchLanguageLayout.t);
    matchLanguageLayout.t = setTimeout(refitTamil, 180);
  });
  if (document.fonts) {
    document.fonts.ready.then(refitTamil);
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', () => {
        clearTimeout(matchLanguageLayout.f);
        matchLanguageLayout.f = setTimeout(refitTamil, 60);
      });
    }
  }

  // Offline support / installable app (only on the real site)
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && /vercel\.app$|oneroof/.test(location.hostname)) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  } catch (e) {}

  renderApp();
}

boot();
