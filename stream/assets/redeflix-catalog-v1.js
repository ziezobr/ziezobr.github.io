/*!
 * redeflix-catalog-v1.js — "ZiezoRedeFlixCatalog"
 * ---------------------------------------------------------------------------
 * Dependency-free progressive enhancer that reskins the ZIEZO Stream SPA with
 * the RedeFlix catalog layout. Load it as a classic deferred script AFTER the
 * app module (it needs #root to be rendered, but it waits for the catalog on
 * its own and never blocks the app).
 *
 * It NEVER owns React-managed nodes: it only appends small, marked leaves
 * (badge / subline / "Ver todos" button) and inserts its own containers as
 * siblings of React-managed content. Everything is idempotent and guarded by
 * data attributes, so re-renders are healed on the next MutationObserver pass.
 *
 * DOM CONTRACT (hooks for redeflix-theme-v1.css)
 *   body.rf-mode                         added once catalog cards/sections exist
 *   body[data-rf-view]                   home|movies|series|search|list|live|downloads|browse|loading|other
 *   body > header#rf-topbar.rf-topbar    topbar (.rf-topbar-inner.rf-container, .rf-brand,
 *                                        .rf-nav > .rf-nav-link[data-rf-nav].active[aria-current],
 *                                        .rf-actions > .rf-btn.rf-btn-ghost.rf-btn-login / .rf-btn.rf-btn-primary.rf-btn-plan)
 *   body > div#rf-subbar.rf-subbar       .rf-tabs > .rf-tab[data-rf-tab].active[aria-pressed],
 *                                        form.rf-search > .rf-search-input + .rf-search-btn
 *   main > section#rf-dashboard.rf-dashboard   (only while view === home)
 *       .rf-pagehead > .rf-pagehead-title / .rf-pagehead-subtitle / .rf-pagehead-meta
 *       .rf-stats > article.rf-stat[data-rf-stat=movies|series|doramas|total]
 *           > .rf-stat-icon.rf-stat-icon--red|--blue|--amber|--green
 *           > .rf-stat-info > .rf-stat-value + .rf-stat-label
 *   section.rf-section[data-rf-section=<slug>]   Ziezo rails (.section)
 *       .section-head.rf-section-head > button.rf-more[data-rf-more][data-rf-target=movies|series|search]
 *       .rail.rf-rail
 *   article.title-card[data-rf-card=filme|serie|anime|dorama]
 *       .cover-wrap > span.rf-badge.rf-badge--<kind>[.rf-badge--serie][.card-badge-type]
 *       .card-copy  > div.rf-subline > span.rf-subline-left ("HD") + span.rf-subline-right ("VOD"|"Episódios")
 *   [data-rf-legacy="1"]                 Ziezo's original .glass-header + .glass-mobile-dock
 *
 * API: window.ZiezoRedeFlixCatalog.destroy()  (idempotent; removes everything it added)
 *      window.ZiezoRedeFlixCatalog.refresh()  (forces one re-sync; retries the stats fetch)
 *
 * Injected <style id="rf-catalog-safety-style"> (last in <head>): modal z-index
 * above the fixed chrome + a @media-only fallback that wraps the injected
 * topbar/subbar on narrow viewports using the theme's --rf-topbar-h /
 * --rf-subbar-h tokens. Desktop layout stays 100% owned by redeflix-theme-v1.css.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';

  var existing = window.ZiezoRedeFlixCatalog;
  if (existing && typeof existing.destroy === 'function' && !existing.destroyed) return;

  var VERSION = '1.0.0';
  var BODY_CLASS = 'rf-mode';
  var STYLE_ID = 'rf-catalog-safety-style';
  var BOOT_GRACE_MS = 6000;      // if the catalog never renders, enhance the shell anyway
  var SYNC_DEBOUNCE_MS = 120;    // coalesce bursts of mutations
  var STATS_DELAY_MS = 450;      // let the host app finish its own first paint

  /* ------------------------------------------------------------------ icons */

  var ICON_PATHS = {
    bolt: '<path d="M13 2 4.5 13.5H10L9 22l8.5-11.5H12L13 2Z" fill="currentColor" stroke="none"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    tv: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z"/>',
    gauge: '<path d="M4 19a9 9 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="14" r="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    heart: '<path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };

  function iconHtml(name, size) {
    var s = size || 16;
    return '<svg class="rf-icon rf-icon-' + name + '" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICON_PATHS[name] || '') + '</svg>';
  }

  /* -------------------------------------------------------------- static defs */

  var NAV_ITEMS = [
    { id: 'catalog', label: 'Catálogo', icon: 'film' },
    { id: 'movies', label: 'Filmes', icon: 'film' },
    { id: 'series', label: 'Séries', icon: 'tv' },
    { id: 'anime', label: 'Animes', icon: 'spark' },
    { id: 'dorama', label: 'Doramas', icon: 'heart' },
    { id: 'live', label: 'TV ao vivo', icon: 'tv' },
    { id: 'list', label: 'Minha Lista', icon: 'heart' }
  ];

  var TAB_ITEMS = [
    { id: 'home', label: 'Dashboard', icon: 'gauge' },
    { id: 'movies', label: 'Filmes', icon: 'film' },
    { id: 'series', label: 'Séries', icon: 'tv' },
    { id: 'anime', label: 'Animes', icon: 'spark' },
    { id: 'dorama', label: 'Doramas', icon: 'heart' }
  ];

  var STAT_DEFS = [
    { key: 'movies', icon: 'film', tone: 'red', label: 'Filmes disponíveis' },
    { key: 'series', icon: 'tv', tone: 'blue', label: 'Séries & Animes' },
    { key: 'doramas', icon: 'layers', tone: 'amber', label: 'Doramas' },
    { key: 'total', icon: 'play', tone: 'green', label: 'Títulos no catálogo' }
  ];

  // Labels of Ziezo's own navigation buttons (.glass-top-links / .glass-mobile-dock).
  var NAV_TESTS = {
    home: function (t) { return t === 'inicio'; },
    movies: function (t) { return t === 'filmes'; },
    series: function (t) { return t === 'series'; },
    live: function (t) { return t === 'ao vivo' || t === 'tv ao vivo'; },
    list: function (t) { return t === 'minha lista' || t === 'lista'; }
  };

  /* ----------------------------------------------------------------- state */

  var state = {
    destroyed: false,
    active: false,
    observer: null,
    bootTimer: 0,
    syncTimer: 0,
    statsTimer: 0,
    fetchCtrl: null,
    bootAt: Date.now(),
    counts: { source: 'pending', loading: false, movie: 0, tv: 0, anime: 0, dorama: 0, total: 0, updatedAt: '', retries: 0 },
    domCounts: { movie: 0, tv: 0, anime: 0, dorama: 0, total: 0 }
  };

  var refs = {
    topbar: null, subbar: null, dashboard: null, nav: null, account: null, support: null,
    searchForm: null, searchInput: null, navLinks: {}, tabs: {}, stats: {}
  };

  /* ---------------------------------------------------------------- helpers */

  function norm(v) {
    return String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function make(tag, cls, attrs) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] != null) el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }

  function fmt(n) {
    var v = Number(n) || 0;
    try { return v.toLocaleString('pt-BR'); } catch (e) { return String(v); }
  }

  function inChrome(node) {
    return !!(node && node.closest && node.closest('[data-rf-chrome],[data-rf-own]'));
  }

  function removeAll(selector) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
  }

  function setVisible(el, on) {
    if (!el) return;
    var want = on ? '' : 'none';
    if (el.style.display !== want) el.style.display = want;
  }

  function setClass(el, cls, on) {
    if (!el || !el.classList) return;
    if (on) { if (!el.classList.contains(cls)) el.classList.add(cls); }
    else if (el.classList.contains(cls)) el.classList.remove(cls);
  }

  function scrollTop() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }
    catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
  }

  /* ----------------------------------------------------------- DOM probes */

  function getMain() {
    // The real content region (main#main inside #root > .cinema); the dashboard banner is
    // inserted as its first child so it shares the page width/padding of Ziezo's sections.
    return document.getElementById('main') || document.querySelector('#root main, main');
  }

  function isTvMode() {
    var root = document.documentElement;
    var body = document.body;
    if (root && root.classList && root.classList.contains('tv-mode')) return true;
    if (body && body.classList && body.classList.contains('tv-mode')) return true;
    return !!document.querySelector('#root .tv-header, .cinema.tv-mode, .premium-stream.tv-mode');
  }

  function hasShell() {
    return !!document.querySelector('#root .glass-header, #root .tv-header, #root .cinema, #root main#main, main#main');
  }

  function hasCatalog() {
    return !!document.querySelector('#root .section, #root .title-card, #root .catalog-grid, #root .browse-page, #root .provider-catalog');
  }

  // Which Ziezo view is on screen? Mirrors the app's own state machine by DOM.
  function detectView() {
    var main = getMain();
    if (!main) return null;
    if (main.querySelector('.glass-page-heading')) return 'home';
    if (main.querySelector('section.browse-page.live-tv, .live-tv, .live-player')) return 'live';
    if (main.querySelector('section.browse-page.apk-page, .apk-page')) return 'downloads';
    var browse = main.querySelector('section.browse-page');
    if (browse) {
      if (browse.querySelector('.search-field')) return 'search';
      var h1 = browse.querySelector('h1');
      if (!h1) return 'loading';
      var t = norm(h1.textContent).trim();
      if (t.indexOf('series') !== -1) return 'series';
      if (t.indexOf('filmes') !== -1) return 'movies';
      if (t.indexOf('minha lista') !== -1) return 'list';
      if (t.indexOf('vamos assistir') !== -1) return 'search';
      if (t.indexOf('android') !== -1) return 'downloads';
      if (t.indexOf('ao vivo') !== -1) return 'live';
      return 'browse';
    }
    return 'loading';
  }

  // Ziezo's own search input inside the "search" view.
  function ziezoSearchInput() {
    var el = document.querySelector('#root .search-field input, #root .search-field textarea');
    return el && !inChrome(el) ? el : null;
  }

  // Any Ziezo button that opens the search view (.glass-search and the hero CTA).
  function searchTrigger() {
    var nodes = document.querySelectorAll('#root .glass-search, #root button[aria-label="Buscar filmes e séries"], #root .glass-explore-button');
    for (var i = 0; i < nodes.length; i++) {
      if (!inChrome(nodes[i])) return nodes[i];
    }
    return null;
  }

  // Ziezo's category <select> rendered by the provider catalog on browse views.
  function getCategorySelect() {
    var el = document.querySelector('#root select[aria-label="Categoria do catálogo"]');
    return el && !inChrome(el) ? el : null;
  }

  function findNavButton(name) {
    var test = NAV_TESTS[name];
    if (!test) return null;
    if (name === 'home') {
      var brand = document.querySelector('#root .glass-header .glass-brand, #root .glass-brand');
      if (brand && !inChrome(brand)) return brand;
    }
    var nodes = document.querySelectorAll('#root .glass-top-links button, #root .glass-mobile-dock button, #root .tv-header nav button');
    for (var i = 0; i < nodes.length; i++) {
      var b = nodes[i];
      if (inChrome(b) || b.disabled) continue;
      var label = norm(b.getAttribute('aria-label') || b.textContent || '').trim();
      if (test(label)) return b;
    }
    return null;
  }

  function clickNav(name) {
    var b = findNavButton(name);
    if (!b) return false;
    try { b.click(); } catch (e) { return false; }
    return true;
  }

  /* -------------------------------------------- React-safe value setters */

  var nativeInputSetter = null;
  var nativeSelectSetter = null;
  try { nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; } catch (e) {}
  try { nativeSelectSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set; } catch (e) {}

  // React tracks the value on the node, so go through the native setter + input event.
  function setReactInput(input, value) {
    if (!input) return;
    var v = value == null ? '' : String(value);
    try {
      if (nativeInputSetter) nativeInputSetter.call(input, v); else input.value = v;
    } catch (e) { input.value = v; }
    try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e2) {}
  }

  function setReactSelect(select, value) {
    if (!select) return;
    try {
      if (nativeSelectSetter) nativeSelectSetter.call(select, value); else select.value = value;
    } catch (e) { select.value = value; }
    try { select.dispatchEvent(new Event('change', { bubbles: true })); } catch (e2) {}
  }

  function setCategory(sel, cat) {
    if (!sel) return false;
    var has = false;
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === cat) { has = true; break; }
    }
    if (!has) return false;
    if (sel.value !== cat) setReactSelect(sel, cat);
    return true;
  }

  // Applies a category on the browse view. Clears an active text query first so
  // the tab behaves like navigation ("all animes") instead of a search filter.
  function applyCategory(cat) {
    var sel = getCategorySelect();
    if (!sel) return false;
    var prev = sel.value;
    if (!setCategory(sel, cat)) return false;
    if (prev !== cat) {
      var zi = ziezoSearchInput();
      if (zi && zi.value) setReactInput(zi, '');
    }
    return true;
  }

  function openSearchView(done) {
    var current = ziezoSearchInput();
    if (current) { done(current); return; }
    var trigger = searchTrigger();
    if (!trigger) return;
    try { trigger.click(); } catch (e) { return; }
    var tries = 0;
    (function wait() {
      if (state.destroyed || !state.active) return;
      var input = ziezoSearchInput();
      if (input) { done(input); return; }
      if (++tries > 32) return;
      setTimeout(wait, 60);
    })();
  }

  function whenCategorySelect(limitMs, cb) {
    var started = Date.now();
    (function wait() {
      if (state.destroyed || !state.active) return;
      var sel = getCategorySelect();
      if (sel) { cb(sel); return; }
      if (Date.now() - started > limitMs) return;
      setTimeout(wait, 70);
    })();
  }

  /* --------------------------------------------------------- navigation */

  function goHome() {
    if (detectView() !== 'home') { clickNav('home'); scheduleSync(200); }
    scrollTop();
  }

  function scrollToCatalog() {
    var main = getMain();
    if (!main) { scrollTop(); return; }
    var target = main.querySelector('.rf-section[data-rf-section], [data-rf-section]');
    if (!target || !target.scrollIntoView) { scrollTop(); return; }
    var offset = 0;
    var bars = [refs.topbar, refs.subbar];
    for (var i = 0; i < bars.length; i++) {
      if (bars[i] && bars[i].getBoundingClientRect) {
        var r = bars[i].getBoundingClientRect();
        if (r.height && r.bottom > offset) offset = r.bottom;
      }
    }
    var y = Math.max(0, target.getBoundingClientRect().top + (window.pageYOffset || 0) - offset - 12);
    try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); }
    catch (e) { try { window.scrollTo(0, y); } catch (e2) {} }
  }

  function goSearch(query) {
    var q = query == null ? '' : String(query);
    openSearchView(function (input) {
      if (!input) return;
      setReactInput(input, q);
      scrollTop();
      scheduleSync(120);
    });
  }

  // cat: 'all' | 'movie' | 'tv' | 'anime' | 'dorama'
  function goCategory(cat) {
    if (cat === 'all') { goSearch(''); return; }
    if (applyCategory(cat)) { scrollTop(); scheduleSync(80); return; }
    if (cat === 'movie' || cat === 'tv') {
      if (clickNav(cat === 'movie' ? 'movies' : 'series')) {
        scrollTop();
        scheduleSync(200);
        whenCategorySelect(1600, function (s) { if (s.value !== cat) setCategory(s, cat); });
        return;
      }
    }
    // Animes / Doramas (or a missing nav button): open the full catalog, then pick the category.
    if (!searchTrigger()) return;
    openSearchView(function (input) {
      var prev = input.value || '';
      if (prev) setReactInput(input, '');
      whenCategorySelect(2200, function (s) {
        if (!setCategory(s, cat) && prev) setReactInput(input, prev);
        scheduleSync(60);
      });
      scrollTop();
      scheduleSync(80);
    });
  }

  function onNav(id) {
    if (id === 'home') { goHome(); return; }
    if (id === 'catalog') {
      if (detectView() === 'home') scrollToCatalog();
      else { clickNav('home'); scrollTop(); scheduleSync(200); }
      return;
    }
    if (id === 'movies') { goCategory('movie'); return; }
    if (id === 'series') { goCategory('tv'); return; }
    if (id === 'anime') { goCategory('anime'); return; }
    if (id === 'dorama') { goCategory('dorama'); return; }
    if (id === 'live' || id === 'list') {
      if (clickNav(id)) { scrollTop(); scheduleSync(200); }
    }
  }

  function onTab(id) {
    if (id === 'home') { goHome(); return; }
    if (id === 'movies') { goCategory('movie'); return; }
    if (id === 'series') { goCategory('tv'); return; }
    if (id === 'anime') { goCategory('anime'); return; }
    if (id === 'dorama') { goCategory('dorama'); return; }
  }

  function onAccount() {
    var nodes = document.querySelectorAll('#root .glass-header .glass-login, #root .glass-login, #root .glass-profile');
    for (var i = 0; i < nodes.length; i++) {
      if (!inChrome(nodes[i])) { try { nodes[i].click(); } catch (e) {} return; }
    }
  }

  function onSupport() {
    var act = document.querySelector('.zo-pix-action');
    if (act && !inChrome(act)) { try { act.click(); } catch (e) {} return; }
    // Once the banner was seen, apoio-pix-v6.js only keeps a header shortcut (♡ Apoiar)
    // that re-creates the banner, opens the Pix panel and scrolls to it.
    var shortcut = document.querySelector('.zo-pix-shortcut');
    if (shortcut && !inChrome(shortcut)) { try { shortcut.click(); } catch (e2) {} return; }
    var pix = document.querySelector('.zo-pix');
    if (pix && pix.scrollIntoView) {
      try { pix.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e3) {}
    }
  }

  function onSearchSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var input = refs.searchInput;
    var q = input ? String(input.value || '').trim() : '';
    if (input && document.activeElement === input) { try { input.blur(); } catch (err) {} }
    goSearch(q);
  }

  function onMoreClick(e) {
    if (e && e.preventDefault) e.preventDefault();
    var target = (this && this.getAttribute ? this.getAttribute('data-rf-target') : '') || 'search';
    if (target === 'movies' || target === 'series') {
      var cat = target === 'movies' ? 'movie' : 'tv';
      if (applyCategory(cat)) { scrollTop(); scheduleSync(80); return; }
      if (clickNav(target)) { scrollTop(); scheduleSync(200); return; }
      var sec = this.closest ? this.closest('[data-rf-section]') : null;
      var next = sec ? sec.querySelector('.rail-arrows button[aria-label^="Avançar"]') : null;
      if (next) { try { next.click(); } catch (err) {} }
      return;
    }
    goSearch('');
  }

  /* ------------------------------------------------------- chrome builders */

  function buildTopbar() {
    var header = make('header', 'rf-topbar topbar', { id: 'rf-topbar', 'data-rf-chrome': 'topbar', role: 'banner' });
    var inner = make('div', 'rf-topbar-inner rf-container topbar-inner');

    var brand = make('button', 'rf-brand rf-logo', { type: 'button', 'data-rf-nav': 'home', 'aria-label': 'ZIEZO Stream — ir para o início' });
    brand.innerHTML = iconHtml('bolt', 22) + '<span class="rf-brand-text">ZIEZO<span class="rf-brand-sub">stream</span></span>';
    brand.addEventListener('click', function () { onNav('home'); });

    var nav = make('nav', 'rf-nav nav-links', { 'aria-label': 'Navegação principal do catálogo' });
    refs.navLinks = {};
    for (var i = 0; i < NAV_ITEMS.length; i++) {
      (function (item) {
        var b = make('button', 'rf-nav-link', { type: 'button', 'data-rf-nav': item.id });
        b.innerHTML = iconHtml(item.icon, 15) + '<span class="rf-nav-label">' + item.label + '</span>';
        b.addEventListener('click', function () { onNav(item.id); });
        nav.appendChild(b);
        refs.navLinks[item.id] = b;
      })(NAV_ITEMS[i]);
    }

    var actions = make('div', 'rf-actions topbar-actions');
    var account = make('button', 'rf-btn rf-btn-ghost rf-btn-login btn-login', { type: 'button', 'data-rf-action': 'account', 'aria-label': 'Entrar na sua conta Ziezo' });
    account.innerHTML = iconHtml('user', 16) + '<span class="rf-btn-label">Entrar</span>';
    account.addEventListener('click', onAccount);
    var support = make('button', 'rf-btn rf-btn-primary rf-btn-plan btn-plan', { type: 'button', 'data-rf-action': 'support', 'aria-label': 'Apoiar o ZIEZO Stream via Pix' });
    support.innerHTML = iconHtml('heart', 16) + '<span class="rf-btn-label">Apoiar</span>';
    support.addEventListener('click', onSupport);
    actions.appendChild(account);
    actions.appendChild(support);

    inner.appendChild(brand);
    inner.appendChild(nav);
    inner.appendChild(actions);
    header.appendChild(inner);

    refs.topbar = header;
    refs.nav = nav;
    refs.account = account;
    refs.support = support;
    return header;
  }

  function buildSubbar() {
    var bar = make('div', 'rf-subbar catalog-subbar', { id: 'rf-subbar', 'data-rf-chrome': 'subbar' });
    var inner = make('div', 'rf-subbar-inner rf-container subbar-layout');

    var tabs = make('div', 'rf-tabs category-tabs', { role: 'group', 'aria-label': 'Categorias do catálogo' });
    refs.tabs = {};
    for (var i = 0; i < TAB_ITEMS.length; i++) {
      (function (item) {
        var b = make('button', 'rf-tab cat-tab', { type: 'button', 'data-rf-tab': item.id, 'aria-pressed': 'false' });
        b.innerHTML = iconHtml(item.icon, 15) + '<span class="rf-tab-label">' + item.label + '</span>';
        b.addEventListener('click', function () { onTab(item.id); });
        tabs.appendChild(b);
        refs.tabs[item.id] = b;
      })(TAB_ITEMS[i]);
    }

    var form = make('form', 'rf-search search-form', { role: 'search', 'aria-label': 'Buscar no catálogo', 'data-rf-search-form': '1' });
    var ico = make('span', 'rf-search-icon', { 'aria-hidden': 'true' });
    ico.innerHTML = iconHtml('search', 16);
    var input = make('input', 'rf-search-input', {
      type: 'search', name: 'q', placeholder: 'Buscar filmes, séries, animes...',
      'aria-label': 'Buscar filmes, séries, animes e doramas no catálogo',
      autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search'
    });
    var submit = make('button', 'rf-search-btn', { type: 'submit' });
    submit.textContent = 'Buscar';
    form.appendChild(ico);
    form.appendChild(input);
    form.appendChild(submit);
    form.addEventListener('submit', onSearchSubmit);

    inner.appendChild(tabs);
    inner.appendChild(form);
    bar.appendChild(inner);

    refs.subbar = bar;
    refs.searchForm = form;
    refs.searchInput = input;
    return bar;
  }

  function buildDashboard() {
    var dash = make('section', 'rf-dashboard', { id: 'rf-dashboard', 'data-rf-own': 'dashboard', 'aria-label': 'Dashboard do catálogo' });

    var head = make('div', 'rf-pagehead page-header-box');
    var headMain = make('div', 'rf-pagehead-main');
    var title = make('h2', 'rf-pagehead-title page-header-title');
    title.innerHTML = iconHtml('gauge', 24) + '<span>Dashboard do Catálogo</span>';
    var sub = make('p', 'rf-pagehead-subtitle page-header-subtitle');
    sub.textContent = 'Visão geral do acervo de filmes, séries, animes e doramas do ZIEZO Stream';
    headMain.appendChild(title);
    headMain.appendChild(sub);
    var meta = make('p', 'rf-pagehead-meta page-header-meta');
    meta.textContent = 'Atualizado automaticamente • Cache otimizado';
    head.appendChild(headMain);
    head.appendChild(meta);

    var stats = make('div', 'rf-stats stats-row', { role: 'list', 'aria-label': 'Números do catálogo' });
    refs.stats = {};
    for (var i = 0; i < STAT_DEFS.length; i++) {
      (function (def) {
        var card = make('article', 'rf-stat stat-card', { role: 'listitem', 'data-rf-stat': def.key });
        var iconBox = make('span', 'rf-stat-icon rf-stat-icon--' + def.tone + ' stat-icon ' + def.tone, { 'aria-hidden': 'true' });
        iconBox.innerHTML = iconHtml(def.icon, 20);
        var info = make('div', 'rf-stat-info stat-info');
        var value = make('span', 'rf-stat-value stat-number', { 'data-rf-stat-value': def.key });
        value.textContent = '—';
        var label = make('span', 'rf-stat-label stat-label');
        label.textContent = def.label;
        info.appendChild(value);
        info.appendChild(label);
        card.appendChild(iconBox);
        card.appendChild(info);
        stats.appendChild(card);
        refs.stats[def.key] = { card: card, value: value, label: label };
      })(STAT_DEFS[i]);
    }

    dash.appendChild(head);
    dash.appendChild(stats);
    refs.dashboard = dash;
    return dash;
  }

  // Only rule injected from JS: Ziezo's modals must always sit above our chrome.
  // (Everything else is owned by redeflix-theme-v1.css.)
  // Injected last in <head>, so it wins ties against the theme stylesheet:
  //  1) modal overlay above the fixed chrome;
  //  2) a self-contained narrow-viewport fallback for the injected chrome
  //     (single desktop row -> wrapped rows), built on the theme's own tokens.
  //     Everything is scoped to @media ranges, so desktop is untouched.
  var SAFETY_CSS = [
    // .cinema has isolation:isolate (own stacking context), so the shade's own z-index cannot
    // climb over the fixed chrome; raise the whole context while a modal is open.
    '#root .premium-stream:has(.modal-shade){z-index:100000}',
    // The app sets an inline min-height (~viewport) on the modal; release it so the player card hugs content.
    '#root .premium-stream .modal.player-modal{min-height:0!important}',
    '#root .premium-stream .modal:not(.player-modal){min-height:0!important}',
    'body.rf-mode .modal-shade{z-index:100000!important}',
    '@media (max-width:1279px){',
    'body.rf-mode #rf-topbar .rf-topbar-inner{gap:12px}',
    'body.rf-mode #rf-topbar .rf-nav{gap:2px;padding:4px}',
    'body.rf-mode #rf-topbar .rf-nav-link{padding:0 9px;gap:5px;font-size:12.5px}',
    'body.rf-mode #rf-topbar .rf-btn{padding:0 11px;gap:6px;font-size:12.5px}',
    'body.rf-mode #rf-topbar .rf-actions{gap:6px}',
    '}',
    '@media (max-width:1100px){',
    'body.rf-mode{--rf-topbar-h:100px}',
    'body.rf-mode #rf-topbar .rf-topbar-inner{display:flex;flex-wrap:wrap;align-content:center;align-items:center;gap:6px 10px}',
    'body.rf-mode #rf-topbar .rf-brand{order:1}',
    'body.rf-mode #rf-topbar .rf-actions{order:2;margin-left:auto}',
    'body.rf-mode #rf-topbar .rf-nav{order:3;flex:1 1 100%;justify-content:flex-start;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
    'body.rf-mode #rf-topbar .rf-nav::-webkit-scrollbar{display:none}',
    '}',
    '@media (max-width:760px){',
    'body.rf-mode{--rf-subbar-h:92px}',
    'body.rf-mode #rf-subbar .rf-subbar-inner{flex-wrap:wrap;align-content:center;gap:8px 10px}',
    'body.rf-mode #rf-subbar .rf-tabs{order:1;flex:1 1 100%}',
    'body.rf-mode #rf-subbar .rf-search{order:2;flex:1 1 100%;max-width:none}',
    '}',
    '@media (max-width:480px){',
    'body.rf-mode{--rf-topbar-h:96px}',
    'body.rf-mode #rf-topbar .rf-btn{min-height:36px;padding:0 10px;font-size:12px;gap:5px}',
    'body.rf-mode #rf-topbar .rf-brand-text{font-size:18px}',
    'body.rf-mode #rf-topbar .rf-brand .rf-icon{width:21px;height:21px}',
    'body.rf-mode #rf-topbar .rf-nav{padding:3px}',
    'body.rf-mode #rf-topbar .rf-nav-link{min-height:32px}',
    '}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.setAttribute('data-rf-own', 'style');
    s.textContent = SAFETY_CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function unmountChrome() {
    var nodes = [refs.topbar, refs.subbar, refs.dashboard];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] && nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
    refs.topbar = refs.subbar = refs.dashboard = refs.nav = refs.account = refs.support = null;
    refs.searchForm = refs.searchInput = null;
    refs.navLinks = {};
    refs.tabs = {};
    refs.stats = {};
  }

  function mountChrome() {
    removeAll('[data-rf-chrome]');
    var top = buildTopbar();
    var sub = buildSubbar();
    buildDashboard();
    var body = document.body;
    body.insertBefore(top, body.firstChild || null);
    body.insertBefore(sub, top.nextSibling || null);
    ensureStyle();
  }

  /* ---------------------------------------------------- card decoration */

  function classifyCard(card) {
    var p = card.querySelector('.card-copy p');
    var meta = norm(p ? p.textContent : '');
    var kind = 'filme';
    if (meta.indexOf('anime') !== -1) kind = 'anime';
    else if (meta.indexOf('dorama') !== -1) kind = 'dorama';
    else if (meta.indexOf('serie') !== -1 || meta.indexOf('episodio') !== -1) kind = 'serie';
    else if (meta.indexOf('filme') !== -1) kind = 'filme';
    else {
      var tag = card.querySelector('.card-tag');
      if (tag && norm(tag.textContent).indexOf('cinema') !== -1) kind = 'filme';
    }
    var label = kind === 'filme' ? 'FILME' : kind === 'serie' ? 'SÉRIE' : kind === 'anime' ? 'ANIME' : 'DORAMA';
    return { kind: kind, label: label, right: kind === 'filme' ? 'VOD' : 'Episódios' };
  }

  function badgeClass(kind) {
    var cls = 'rf-badge card-badge-type rf-badge--' + kind;
    if (kind === 'anime' || kind === 'dorama') cls += ' rf-badge--serie';
    return cls;
  }

  function decorateCards() {
    var cards = document.querySelectorAll('#root .title-card');
    var dom = { movie: 0, tv: 0, anime: 0, dorama: 0, total: 0 };
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (inChrome(card)) continue;
      var info = classifyCard(card);
      dom.total++;
      if (info.kind === 'filme') dom.movie++;
      else if (info.kind === 'anime') dom.anime++;
      else if (info.kind === 'dorama') dom.dorama++;
      else dom.tv++;

      if (card.getAttribute('data-rf-card') !== info.kind) card.setAttribute('data-rf-card', info.kind);

      // Badge lives inside the poster wrapper (top-left corner via CSS).
      var wrap = card.querySelector(':scope > .cover-wrap') || card.querySelector('.cover-wrap');
      if (wrap) {
        var badge = null;
        var kids = wrap.children;
        for (var b = 0; b < kids.length; b++) { if (kids[b].classList && kids[b].classList.contains('rf-badge')) { badge = kids[b]; break; } }
        if (!badge) {
          badge = make('span', badgeClass(info.kind), { 'data-rf-badge': '1', 'aria-hidden': 'true' });
          badge.textContent = info.label;
          wrap.appendChild(badge);
        } else if (badge.getAttribute('data-rf-kind') !== info.kind) {
          badge.className = badgeClass(info.kind);
          badge.textContent = info.label;
        }
        if (badge.getAttribute('data-rf-kind') !== info.kind) badge.setAttribute('data-rf-kind', info.kind);
      }

      // RedeFlix subline ("HD" left / "VOD" or "Episódios" right) below the title meta.
      var copy = card.querySelector(':scope > .card-copy') || card.querySelector('.card-copy');
      if (copy) {
        var sub = null;
        var ckids = copy.children;
        for (var c = 0; c < ckids.length; c++) { if (ckids[c].classList && ckids[c].classList.contains('rf-subline')) { sub = ckids[c]; break; } }
        if (!sub) {
          sub = make('div', 'rf-subline card-subline', { 'data-rf-subline': '1' });
          var left = make('span', 'rf-subline-left card-year');
          left.textContent = 'HD';
          var right = make('span', 'rf-subline-right');
          right.textContent = info.right;
          sub.appendChild(left);
          sub.appendChild(right);
          copy.appendChild(sub);
        } else {
          var r = sub.querySelector('.rf-subline-right');
          if (r && r.textContent !== info.right) r.textContent = info.right;
        }
      }
    }
    state.domCounts = dom;
  }

  /* ------------------------------------------------ section decoration */

  function slugify(text) {
    return norm(text).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'rail';
  }

  function decorateSections() {
    var sections = document.querySelectorAll('#root section.section');
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      if (inChrome(sec)) continue;

      // Only carousels with a direct .rail child become RedeFlix sections.
      var rail = null;
      var skids = sec.children;
      for (var k = 0; k < skids.length; k++) {
        if (skids[k].classList && skids[k].classList.contains('rail')) { rail = skids[k]; break; }
      }
      if (!rail) continue;

      var head = null;
      for (var h = 0; h < skids.length; h++) {
        if (skids[h].classList && skids[h].classList.contains('section-head')) { head = skids[h]; break; }
      }
      var h2 = head ? head.querySelector('h2') : sec.querySelector('.section-head h2');
      var title = h2 ? String(h2.textContent || '').trim() : '';
      var slug = slugify(title);

      if (sec.getAttribute('data-rf-section') !== slug) sec.setAttribute('data-rf-section', slug);
      setClass(sec, 'rf-section', true);
      setClass(rail, 'rf-rail', true);
      if (head) setClass(head, 'rf-section-head', true);
      if (!head) continue;

      var cards = rail.querySelectorAll('.title-card');
      var total = cards.length;
      var more = null;
      var hkids = head.children;
      for (var m = 0; m < hkids.length; m++) {
        if (hkids[m].classList && hkids[m].classList.contains('rf-more')) { more = hkids[m]; break; }
      }
      if (!total) {
        if (more && more.parentNode) more.parentNode.removeChild(more);
        continue;
      }

      var filme = 0, serie = 0;
      for (var c = 0; c < total; c++) {
        var kind = cards[c].getAttribute('data-rf-card') || classifyCard(cards[c]).kind;
        if (kind === 'filme') filme++; else serie++;
      }
      var ntitle = norm(title);
      var target = 'search';
      if (ntitle.indexOf('filme') !== -1 && ntitle.indexOf('serie') === -1) target = 'movies';
      else if (ntitle.indexOf('serie') !== -1 && ntitle.indexOf('filme') === -1) target = 'series';
      else if (filme === total) target = 'movies';
      else if (serie === total) target = 'series';

      var label = target === 'movies' ? 'Ver todos os filmes' : target === 'series' ? 'Ver todas as séries' : 'Ver todos';
      var text = label + ' (' + fmt(total) + ')';
      var aria = label + ' — ' + (title || 'catálogo');

      if (!more) {
        more = make('button', 'rf-more section-link-more', { type: 'button', 'data-rf-more': '1' });
        var textEl = make('span', 'rf-more-text');
        var arrow = make('span', 'rf-more-arrow', { 'aria-hidden': 'true' });
        arrow.textContent = '→';
        more.appendChild(textEl);
        more.appendChild(arrow);
        more.addEventListener('click', onMoreClick);
        head.appendChild(more);
      }
      var tEl = more.querySelector('.rf-more-text');
      if (tEl && tEl.textContent !== text) tEl.textContent = text;
      if (more.getAttribute('data-rf-target') !== target) more.setAttribute('data-rf-target', target);
      if (more.getAttribute('aria-label') !== aria) more.setAttribute('aria-label', aria);
    }
  }

  /* ------------------------------------------------------- legacy markers */

  function markLegacy() {
    var nodes = document.querySelectorAll('#root .glass-header, #root .glass-mobile-dock');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.getAttribute('data-rf-legacy') !== '1') n.setAttribute('data-rf-legacy', '1');
      setClass(n, 'rf-legacy', true);
    }
  }

  /* -------------------------------------------------------- chrome sync */

  function syncChrome(view) {
    var hasSelect = !!getCategorySelect();
    var hasSearch = !!searchTrigger() || !!ziezoSearchInput();
    var avail = {
      home: !!findNavButton('home'),
      movies: !!findNavButton('movies') || hasSelect,
      series: !!findNavButton('series') || hasSelect,
      live: !!findNavButton('live'),
      list: !!findNavButton('list'),
      anime: hasSelect || hasSearch,
      dorama: hasSelect || hasSearch
    };
    avail.catalog = avail.home;

    var i;
    if (refs.nav) setVisible(refs.nav, !!(avail.catalog || avail.movies || avail.series || avail.live || avail.list));
    for (i = 0; i < NAV_ITEMS.length; i++) setVisible(refs.navLinks[NAV_ITEMS[i].id], !!avail[NAV_ITEMS[i].id]);

    // Account button mirrors Ziezo's Entrar / profile control.
    var login = document.querySelector('#root .glass-header .glass-login, #root .glass-login');
    var profile = document.querySelector('#root .glass-header .glass-profile, #root .glass-profile');
    if (login && inChrome(login)) login = null;
    if (profile && inChrome(profile)) profile = null;
    var account = login || profile;
    setVisible(refs.account, !!account);
    if (account && refs.account) {
      var isLogin = !!login;
      var labelEl = refs.account.querySelector('.rf-btn-label');
      var text = isLogin ? 'Entrar' : 'Minha conta';
      if (labelEl && labelEl.textContent !== text) labelEl.textContent = text;
      var aria = isLogin ? 'Entrar na sua conta Ziezo' : 'Abrir o meu perfil Ziezo';
      if (refs.account.getAttribute('aria-label') !== aria) refs.account.setAttribute('aria-label', aria);
    }

    // Primary button mirrors Ziezo's PIX support action.
    var pix = document.querySelector('.zo-pix-action, .zo-pix, .zo-pix-shortcut');
    setVisible(refs.support, !!pix);

    // Subbar: catalog chrome — hidden on TV ao vivo / APK pages.
    if (refs.subbar) setVisible(refs.subbar, !(view === 'live' || view === 'downloads'));
    for (i = 0; i < TAB_ITEMS.length; i++) {
      var tid = TAB_ITEMS[i].id;
      setVisible(refs.tabs[tid], !!(tid === 'home' ? avail.home : avail[tid]));
    }
    if (refs.searchForm) setVisible(refs.searchForm, hasSearch);

    // Active states (topbar links + category pills).
    var activeNav = null, activeTab = null;
    if (view === 'home') { activeNav = 'catalog'; activeTab = 'home'; }
    else if (view === 'live') activeNav = 'live';
    else if (view === 'list') activeNav = 'list';
    else {
      var sel = getCategorySelect();
      var cv = sel ? sel.value : '';
      if (cv === 'movie') { activeTab = 'movies'; activeNav = 'movies'; }
      else if (cv === 'tv') { activeTab = 'series'; activeNav = 'series'; }
      else if (cv === 'anime') { activeTab = 'anime'; activeNav = 'anime'; }
      else if (cv === 'dorama') { activeTab = 'dorama'; activeNav = 'dorama'; }
      else if (!sel) {
        if (view === 'movies') { activeTab = 'movies'; activeNav = 'movies'; }
        else if (view === 'series') { activeTab = 'series'; activeNav = 'series'; }
      }
    }
    for (i = 0; i < NAV_ITEMS.length; i++) {
      var nid = NAV_ITEMS[i].id;
      var btn = refs.navLinks[nid];
      if (!btn) continue;
      var nOn = nid === activeNav;
      setClass(btn, 'active', nOn);
      setClass(btn, 'is-active', nOn);
      if (nOn) { if (btn.getAttribute('aria-current') !== 'page') btn.setAttribute('aria-current', 'page'); }
      else if (btn.hasAttribute('aria-current')) btn.removeAttribute('aria-current');
    }
    for (i = 0; i < TAB_ITEMS.length; i++) {
      var id = TAB_ITEMS[i].id;
      var tab = refs.tabs[id];
      if (!tab) continue;
      var tOn = id === activeTab;
      setClass(tab, 'active', tOn);
      setClass(tab, 'is-active', tOn);
      var pressed = tOn ? 'true' : 'false';
      if (tab.getAttribute('aria-pressed') !== pressed) tab.setAttribute('aria-pressed', pressed);
    }

    // Keep our search box in sync with Ziezo's own search field.
    if (refs.searchInput) {
      var zi = ziezoSearchInput();
      if (zi && document.activeElement !== refs.searchInput && refs.searchInput.value !== zi.value) {
        refs.searchInput.value = zi.value || '';
      }
    }
  }

  function syncDashboard(view) {
    var dash = refs.dashboard;
    if (!dash) return;
    var main = getMain();
    if (view === 'home' && main) {
      if (dash.parentNode !== main || main.firstElementChild !== dash) {
        main.insertBefore(dash, main.firstElementChild || null);
      }
    } else if (dash.parentNode) {
      dash.parentNode.removeChild(dash);
    }
  }

  function setStat(key, value, label, tip) {
    var ref = refs.stats[key];
    if (!ref) return;
    if (ref.value.textContent !== value) ref.value.textContent = value;
    if (ref.label.textContent !== label) ref.label.textContent = label;
    if (tip) { if (ref.card.getAttribute('title') !== tip) ref.card.setAttribute('title', tip); }
  }

  function syncStats() {
    if (!refs.stats || !refs.stats.movies) return;
    var c = state.counts;
    if (c.source === 'catalog') {
      var when = '';
      if (c.updatedAt) {
        var d = new Date(c.updatedAt);
        if (!isNaN(d.getTime())) { try { when = ' · atualizado em ' + d.toLocaleDateString('pt-BR'); } catch (e) {} }
      }
      setStat('movies', fmt(c.movie), 'Filmes disponíveis', 'Catálogo EmbedMovies' + when);
      setStat('series', fmt(c.tv + c.anime), 'Séries & Animes', fmt(c.tv) + ' séries + ' + fmt(c.anime) + ' animes');
      setStat('doramas', fmt(c.dorama), 'Doramas', 'Catálogo EmbedMovies' + when);
      setStat('total', fmt(c.total), 'Títulos no catálogo', 'Catálogo EmbedMovies' + when);
      return;
    }
    // Honest fallback while (or if) the catalog JSON is not available: count what is rendered.
    var d2 = state.domCounts || { movie: 0, tv: 0, anime: 0, dorama: 0, total: 0 };
    setStat('movies', d2.total ? fmt(d2.movie) : '—', 'Filmes em destaque', 'Contagem dos filmes exibidos na página');
    setStat('series', d2.total ? fmt(d2.tv + d2.anime) : '—', 'Séries & Animes em destaque', 'Contagem das séries exibidas na página');
    setStat('doramas', d2.dorama > 0 ? fmt(d2.dorama) : '—', 'Doramas em destaque', 'Contagem dos doramas exibidos na página');
    setStat('total', d2.total ? fmt(d2.total) : '—', 'Títulos exibidos', 'Contagem dos títulos exibidos na página');
  }

  /* ----------------------------------------------------- catalog numbers */

  function catalogUrls() {
    var out = [];
    function add(u) { if (u && out.indexOf(u) === -1) out.push(u); }
    try { add(new URL('catalog/embedmovies.json', new URL('.', location.href)).href); } catch (e) {}
    try {
      var scripts = document.querySelectorAll('script[src]');
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].src || '';
        if (src.indexOf('redeflix-catalog') !== -1) { add(new URL('../catalog/embedmovies.json', src).href); break; }
      }
    } catch (e2) {}
    return out;
  }

  function fetchJson(url, ms) {
    return new Promise(function (resolve, reject) {
      if (typeof window.fetch !== 'function') { reject(new Error('fetch unavailable')); return; }
      var ctrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
      state.fetchCtrl = ctrl;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        reject(new Error('timeout'));
      }, ms);
      var opts = { credentials: 'same-origin' };
      if (ctrl) opts.signal = ctrl.signal;
      var settle = function (fn, v) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        state.fetchCtrl = null;
        fn(v);
      };
      try {
        window.fetch(url, opts).then(function (res) {
          if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
          return res.json();
        }).then(function (data) { settle(resolve, data); }, function (err) { settle(reject, err); });
      } catch (err) { settle(reject, err); }
    });
  }

  // items[row] = [id, type, title, year, rating, poster, backdrop, overview, categories, aliases]
  function computeCounts(data) {
    var out = { movie: 0, tv: 0, anime: 0, dorama: 0, other: 0, total: 0, updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '' };
    var items = data.items;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || typeof it.length !== 'number') continue;
      var type = it[1];
      var cats = Array.isArray(it[8]) ? it[8] : [];
      out.total++;
      if (type === 'movie') out.movie++;
      else if (cats.indexOf('anime') !== -1 || type === 'anime') out.anime++;
      else if (cats.indexOf('dorama') !== -1 || type === 'dorama') out.dorama++;
      else if (type === 'tv') out.tv++;
      else out.other++;
    }
    return out;
  }

  function loadStats() {
    if (state.destroyed || state.counts.source === 'catalog' || state.counts.loading) return;
    var urls = catalogUrls();
    if (!urls.length) return;
    var idx = 0;
    state.counts.loading = true;
    function finish(counts) {
      state.counts.loading = false;
      if (state.destroyed) return;
      if (counts && counts.total > 0) {
        state.counts.source = 'catalog';
        state.counts.movie = counts.movie;
        state.counts.tv = counts.tv;
        state.counts.anime = counts.anime;
        state.counts.dorama = counts.dorama;
        state.counts.total = counts.total;
        state.counts.updatedAt = counts.updatedAt || '';
      } else if (state.counts.retries < 1) {
        // One quiet automatic retry; after that the DOM fallback stays until refresh().
        state.counts.retries++;
        if (state.statsTimer) { clearTimeout(state.statsTimer); }
        state.statsTimer = setTimeout(function () {
          state.statsTimer = 0;
          if (state.destroyed || !state.active) return;
          loadStats();
        }, 6000);
      }
      scheduleSync(0);
    }
    function attempt() {
      if (state.destroyed || !state.active) { state.counts.loading = false; return; }
      if (idx >= urls.length) { finish(null); return; }
      var url = urls[idx++];
      fetchJson(url, 20000).then(function (data) {
        if (!data || !Array.isArray(data.items)) { attempt(); return; }
        finish(computeCounts(data));
      }, function () { attempt(); });
    }
    attempt();
  }

  function scheduleStatsFetch() {
    if (state.statsTimer || state.counts.source === 'catalog' || state.counts.loading) return;
    state.statsTimer = setTimeout(function () {
      state.statsTimer = 0;
      if (state.destroyed || !state.active) return;
      loadStats();
    }, STATS_DELAY_MS);
  }

  /* ------------------------------------------------------------- lifecycle */

  function sync() {
    if (!state.active || state.destroyed) return;
    if (isTvMode()) { teardown(true); return; }
    var body = document.body;
    if (!body) return;
    if (!body.classList.contains(BODY_CLASS)) body.classList.add(BODY_CLASS);

    var view = detectView();
    decorateCards();
    decorateSections();
    markLegacy();
    syncChrome(view);
    syncDashboard(view);
    syncStats();

    var v = view || 'other';
    if (body.getAttribute('data-rf-view') !== v) body.setAttribute('data-rf-view', v);

    // Drop the mutation records produced by our own writes above (no self-loop).
    if (state.observer) { try { state.observer.takeRecords(); } catch (e) {} }
  }

  function scheduleSync(delay) {
    if (state.destroyed || !state.active || state.syncTimer) return;
    state.syncTimer = setTimeout(function () {
      state.syncTimer = 0;
      try { sync(); } catch (e) { /* never break the host app */ }
    }, typeof delay === 'number' ? delay : SYNC_DEBOUNCE_MS);
  }

  function onMutations(records) {
    if (state.destroyed) return;
    if (!state.active) { tryBoot(); return; }
    for (var i = 0; i < records.length; i++) {
      var t = records[i].target;
      if (t && t.nodeType === 3) t = t.parentElement;
      if (t && t.nodeType === 1 && t.closest && t.closest('[data-rf-chrome],[data-rf-own]')) continue;
      scheduleSync();
      return;
    }
  }

  function start() {
    if (state.active || state.destroyed) return;
    state.active = true;
    mountChrome();
    if (document.body && !document.body.classList.contains(BODY_CLASS)) document.body.classList.add(BODY_CLASS);
    sync();
    scheduleStatsFetch();
  }

  function tryBoot() {
    if (state.destroyed || state.active) return;
    if (isTvMode()) return;
    if (!document.body || !hasShell()) return;
    if (!hasCatalog() && Date.now() - state.bootAt < BOOT_GRACE_MS) return;
    start();
  }

  // Removes every trace of the enhancement. keepObserver=true is used to pause
  // in TV mode (the observer keeps watching so we can resume when it turns off).
  function teardown(keepObserver) {
    state.active = false;
    if (state.syncTimer) { clearTimeout(state.syncTimer); state.syncTimer = 0; }
    if (state.statsTimer) { clearTimeout(state.statsTimer); state.statsTimer = 0; }
    if (state.fetchCtrl) { try { state.fetchCtrl.abort(); } catch (e) {} state.fetchCtrl = null; }
    if (state.counts.loading) state.counts.loading = false;

    removeAll('[data-rf-badge]');
    removeAll('[data-rf-subline]');
    removeAll('[data-rf-more]');
    unmountChrome();
    removeAll('[data-rf-own]');
    var style = document.getElementById(STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);

    var decorated = document.querySelectorAll('.rf-section, .rf-rail, .rf-section-head, [data-rf-section]');
    for (var i = 0; i < decorated.length; i++) {
      var d = decorated[i];
      d.classList.remove('rf-section', 'rf-rail', 'rf-section-head');
      d.removeAttribute('data-rf-section');
    }
    var cards = document.querySelectorAll('[data-rf-card]');
    for (var c = 0; c < cards.length; c++) cards[c].removeAttribute('data-rf-card');
    var legacy = document.querySelectorAll('[data-rf-legacy], .rf-legacy');
    for (var l = 0; l < legacy.length; l++) {
      legacy[l].removeAttribute('data-rf-legacy');
      legacy[l].classList.remove('rf-legacy');
    }
    if (document.body) {
      document.body.classList.remove(BODY_CLASS);
      document.body.removeAttribute('data-rf-view');
    }
    if (document.documentElement) document.documentElement.classList.remove(BODY_CLASS);

    if (!keepObserver && state.observer) {
      try { state.observer.disconnect(); } catch (e) {}
      state.observer = null;
    }
    if (state.bootTimer) { clearInterval(state.bootTimer); state.bootTimer = 0; }
  }

  function boot() {
    if (state.destroyed || state.observer) return;
    if (!document.body) { document.addEventListener('DOMContentLoaded', boot, { once: true }); return; }
    try {
      state.observer = new MutationObserver(onMutations);
      state.observer.observe(document.body, { childList: true, subtree: true });
    } catch (e) { state.observer = null; }
    state.bootTimer = setInterval(function () {
      if (state.destroyed || state.active) {
        clearInterval(state.bootTimer);
        state.bootTimer = 0;
        return;
      }
      tryBoot();
    }, 250);
    window.addEventListener('load', tryBoot);
    tryBoot();
  }

  function destroy() {
    if (state.destroyed) return;
    state.destroyed = true;
    teardown(false);
    try { window.removeEventListener('load', tryBoot); } catch (e) {}
    api.destroyed = true;
  }

  var api = {
    version: VERSION,
    destroyed: false,
    destroy: destroy,
    refresh: function () {
      if (state.destroyed) return;
      if (state.statsTimer) { clearTimeout(state.statsTimer); state.statsTimer = 0; }
      if (state.counts.source !== 'catalog' && !state.counts.loading) state.counts.retries = 0;
      scheduleSync(0);
      if (state.active) scheduleStatsFetch();
    }
  };
  Object.defineProperty(api, 'active', { get: function () { return state.active; }, enumerable: true });

  window.ZiezoRedeFlixCatalog = api;
  boot();
})();
