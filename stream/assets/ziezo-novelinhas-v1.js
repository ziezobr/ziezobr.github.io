/* ZIEZO Stream — Novelinhas curtas (RedeFlix reels)
 * Adds a "Novelinhas" tab to the RedeFlix topbar and renders a dedicated view
 * (grid + filters + vertical episode player in a modal) from a static snapshot
 * of https://redeflixapi.autos/api/reels.php.
 */
(function () {
  'use strict';
  if (window.ZiezoNovelinhas && window.ZiezoNovelinhas.version) return;

  var VERSION = '1.0.0';
  var PAGE_ID = 'rf-reels-page';
  var MODAL_ID = 'rf-reels-modal';
  var STYLE_ID = 'rf-reels-style';
  var EMBED_BASE = 'https://redeflixapi.autos/reel/';
  var PAGE_SIZE = 48;

  var scriptSrc = '';
  try { scriptSrc = (document.currentScript && document.currentScript.src) || ''; } catch (e) {}
  var DATA_URLS = [];
  try { if (scriptSrc) DATA_URLS.push(new URL('../catalog/redeflix-reels-v1.json', scriptSrc).href); } catch (e2) {}
  DATA_URLS.push('/stream/catalog/redeflix-reels-v1.json');

  var state = {
    open: false,
    loading: false,
    error: false,
    data: null,
    items: [],
    byId: {},
    genres: [],
    audioCounts: { dub: 0, leg: 0 },
    q: '',
    audio: 'all',
    genre: 'all',
    page: 1,
    modal: null
  };
  var ui = { page: null, grid: null, count: null, more: null, moreBtn: null, empty: null, q: null, genreSel: null, pills: null, modal: null };

  /* ------------------------------------------------------------- helpers */

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(v) {
    return String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function scrollTop() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
  }
  function audioLabel(a) { return a === 'dub' ? 'DUBLADO' : 'LEGENDADO'; }
  function epsLabel(n) { n = Number(n) || 0; return n === 1 ? '1 episódio' : n + ' episódios'; }

  var ICON_SEARCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  var ICON_CARET = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var ICON_REEL = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="m11 9.2 3.4 2.3L11 13.8Z" fill="currentColor" stroke="none"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  /* ----------------------------------------------------------------- CSS */

  var CSS = [
    'body.rf-reels-open{background:var(--rf-bg,#08090d)}',
    'body.rf-reels-open #root{display:none!important}',
    'body.rf-reels-modal-open{overflow:hidden!important}',
    '#rf-reels-page{position:relative;z-index:1;display:block;width:min(var(--rf-container,1180px),calc(100% - 2 * var(--rf-gutter,clamp(16px,4vw,48px))));margin-inline:auto;padding:calc(var(--rf-topbar-h,68px) + 26px + env(safe-area-inset-top,0px)) 0 56px;color:var(--rf-text,#f2f4f8);font-family:inherit;box-sizing:border-box}',
    '#rf-reels-page *{box-sizing:border-box}',
    '.rr-head{margin:0 0 16px}',
    '.rr-eyebrow{margin:0 0 6px;color:var(--rf-red,#dabe83);font-size:11px;font-weight:800;letter-spacing:.12em;line-height:1.3;text-transform:uppercase}',
    '.rr-head h1{display:flex;align-items:center;gap:11px;margin:4px 0 10px;color:var(--rf-text,#fff);font-size:clamp(24px,2.4vw,30px);font-weight:800;letter-spacing:-.02em;line-height:1.15}',
    '.rr-head h1 svg{flex:0 0 auto;color:var(--rf-red,#dabe83)}',
    '.rr-intro{margin:0 0 6px;max-width:720px;color:var(--rf-muted,#a8afbd);font-size:14px;line-height:1.5}',
    '.rr-count{margin:0;color:var(--rf-muted-2,#707889);font-size:12.5px}',
    '.rr-count b{color:var(--rf-muted,#a8afbd);font-weight:700}',
    '.rr-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 18px}',
    '.rr-search{position:relative;flex:1 1 240px;min-width:180px;max-width:420px;display:block}',
    '.rr-search > svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--rf-muted-2,#707889);pointer-events:none}',
    '.rr-search input{width:100%;height:42px;padding:0 14px 0 38px;border-radius:999px;border:1px solid var(--rf-border,rgba(255,255,255,.1));background:var(--rf-surface-2,#171b24);color:#fff;font:inherit;font-size:14px;outline:none;-webkit-appearance:none;appearance:none}',
    '.rr-search input::placeholder{color:var(--rf-muted-2,#707889)}',
    '.rr-search input:focus{border-color:rgba(218,190,131,.6);box-shadow:0 0 0 3px rgba(218,190,131,.15)}',
    '.rr-pills{display:flex;flex-wrap:wrap;gap:8px}',
    '.rr-pill{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--rf-border,rgba(255,255,255,.1));background:rgba(255,255,255,.04);color:var(--rf-muted,#a8afbd);font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
    '.rr-pill b{font-weight:800;font-size:11px;opacity:.75}',
    '.rr-pill.is-active{background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));border-color:rgba(218,190,131,.55);color:var(--rf-on-accent,#17130b)}',
    '.rr-select-wrap{position:relative;display:inline-flex;align-items:center}',
    '.rr-select-wrap svg{position:absolute;right:13px;color:var(--rf-muted,#a8afbd);pointer-events:none}',
    '.rr-select{height:38px;max-width:230px;padding:0 34px 0 14px;border-radius:999px;border:1px solid var(--rf-border,rgba(255,255,255,.1));background:var(--rf-surface-2,#171b24);color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer;outline:none;-webkit-appearance:none;appearance:none}',
    '.rr-select:focus{border-color:rgba(218,190,131,.6)}',
    '.rr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px}',
    '.rr-card{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;padding:0;border:0;border-radius:12px;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer}',
    '.rr-card:focus-visible{outline:2px solid var(--rf-red,#dabe83);outline-offset:3px}',
    '.rr-poster{position:relative;display:block;width:100%;aspect-ratio:2/3;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#1a1f2a,#0d0f15);border:1px solid var(--rf-border,rgba(255,255,255,.1));box-shadow:0 8px 22px rgba(0,0,0,.35)}',
    '.rr-poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s ease;display:block}',
    '.rr-card:hover .rr-poster img{transform:scale(1.05)}',
    '.rr-poster.rr-noimg::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(218,190,131,.18),rgba(0,0,0,0) 60%)}',
    '.rr-poster.rr-noimg::before{content:attr(data-rr-init);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:18%;font-size:clamp(26px,3.2vw,44px);font-weight:900;line-height:1;letter-spacing:.02em;text-transform:uppercase;color:rgba(218,190,131,.55);pointer-events:none}',
    '.rr-badge{position:absolute;top:7px;left:7px;z-index:2;display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:6px;font-size:9.5px;font-weight:800;letter-spacing:.05em;line-height:1}',
    '.rr-badge--dub{background:var(--rf-red,#dabe83);color:var(--rf-on-accent,#17130b)}',
    '.rr-badge--leg{background:rgba(8,10,16,.82);color:#e8ecf5;border:1px solid rgba(255,255,255,.2)}',
    '.rr-eps{position:absolute;right:7px;bottom:7px;z-index:2;display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:6px;background:rgba(6,8,12,.84);color:#fff;font-size:10.5px;font-weight:700;line-height:1}',
    '.rr-epsoff{position:absolute;right:7px;bottom:7px;z-index:2;display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:6px;background:rgba(120,30,30,.86);color:#ffe7e7;font-size:10px;font-weight:700;line-height:1}',
    '.rr-play{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.74));opacity:0;transition:opacity .22s ease}',
    '.rr-card:hover .rr-play,.rr-card:focus-visible .rr-play{opacity:1}',
    '.rr-play em{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));color:var(--rf-on-accent,#17130b);font-style:normal;font-size:12px;font-weight:800}',
    '.rr-card strong{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em;color:var(--rf-text,#fff);font-size:13px;font-weight:700;line-height:1.3}',
    '.rr-meta{color:var(--rf-muted-2,#707889);font-size:11px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rr-more{display:flex;justify-content:center;margin:26px 0 0}',
    '.rr-more[hidden]{display:none}',
    '.rr-more-btn{min-height:42px;padding:0 26px;border-radius:999px;border:1px solid rgba(218,190,131,.5);background:rgba(218,190,131,.1);color:var(--rf-red,#dabe83);font:inherit;font-size:13.5px;font-weight:800;cursor:pointer}',
    '.rr-more-btn:hover{background:rgba(218,190,131,.18)}',
    '.rr-empty{margin:28px auto;max-width:540px;padding:30px 22px;text-align:center;border-radius:14px;border:1px solid var(--rf-border,rgba(255,255,255,.1));background:rgba(255,255,255,.03);color:var(--rf-muted,#a8afbd);font-size:14px;line-height:1.5}',
    '.rr-empty button{margin-top:12px;min-height:38px;padding:0 18px;border-radius:999px;border:1px solid rgba(218,190,131,.5);background:rgba(218,190,131,.12);color:var(--rf-red,#dabe83);font:inherit;font-size:13px;font-weight:800;cursor:pointer}',
    /* modal */
    '#rf-reels-modal{position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:inherit}',
    '.rr-modal-shade{position:absolute;inset:0;background:rgba(4,5,8,.84);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}',
    '.rr-modal-card{position:relative;z-index:1;display:flex;flex-direction:column;width:min(1040px,100%);max-height:94dvh;overflow:auto;border-radius:18px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,#13161e,#0b0d12);box-shadow:0 30px 80px rgba(0,0,0,.65);color:#f2f4f8}',
    '.rr-modal-close{position:absolute;top:10px;right:10px;z-index:4;display:grid;place-items:center;width:38px;height:38px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(10,12,18,.82);color:#fff;cursor:pointer}',
    '.rr-modal-close:hover{background:rgba(30,34,44,.95)}',
    '.rr-modal-body{display:flex;gap:22px;padding:18px;min-width:0}',
    '.rr-player-col{flex:0 0 auto;display:flex;flex-direction:column;gap:8px;width:clamp(230px,36%,370px)}',
    '.rr-player{position:relative;width:100%;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#000;border:1px solid rgba(255,255,255,.1)}',
    '.rr-player iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0}',
    '.rr-player-off{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;aspect-ratio:9/16;padding:20px;border-radius:14px;border:1px dashed rgba(255,255,255,.18);background:rgba(255,255,255,.03);color:#a8afbd;font-size:13px;line-height:1.5;text-align:center}',
    '.rr-player-note{margin:0;color:#8a92a3;font-size:11.5px;line-height:1.5}',
    '.rr-player-note a{color:var(--rf-red,#dabe83);font-weight:700;text-decoration:none}',
    '.rr-info-col{display:flex;flex:1 1 auto;flex-direction:column;gap:10px;min-width:0;padding:6px 4px 6px 0}',
    '.rr-info-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px}',
    '.rr-info-top .rr-badge{position:static}',
    '.rr-info-genres{color:var(--rf-muted,#a8afbd);font-size:12px;font-weight:600}',
    '.rr-info-col h2{margin:0;color:#fff;font-size:clamp(19px,2vw,26px);font-weight:800;line-height:1.2;letter-spacing:-.01em;padding-right:34px}',
    '.rr-info-meta{color:#8a92a3;font-size:12.5px}',
    '.rr-synopsis{margin:0;padding-right:4px;max-height:30vh;overflow:auto;color:#c4cad6;font-size:13.5px;line-height:1.6}',
    '.rr-eps-title{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;color:var(--rf-red,#dabe83);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}',
    '.rr-eps-title span{color:#8a92a3;font-weight:700;letter-spacing:0;text-transform:none}',
    '.rr-eps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:7px;max-height:28vh;overflow:auto;padding:2px 2px 4px}',
    '.rr-ep{height:38px;padding:0;border-radius:9px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#dfe4ee;font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
    '.rr-ep:hover{border-color:rgba(218,190,131,.5)}',
    '.rr-ep.is-active{background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));border-color:rgba(218,190,131,.6);color:var(--rf-on-accent,#17130b)}',
    '@media (max-width:760px){',
    '#rf-reels-modal{padding:8px;align-items:flex-start}',
    '.rr-modal-card{max-height:96dvh;border-radius:16px}',
    '.rr-modal-body{flex-direction:column;gap:14px;padding:12px}',
    '.rr-player-col{width:100%;align-items:center}',
    '.rr-player,.rr-player-off{width:min(100%,300px);margin:0 auto}',
    '.rr-player-note{text-align:center}',
    '.rr-info-col{padding:0 2px 6px}',
    '.rr-synopsis{max-height:none}',
    '.rr-eps-grid{max-height:24vh;grid-template-columns:repeat(auto-fill,minmax(44px,1fr))}',
    '}',
    '@media (max-width:640px){',
    '#rf-reels-page{padding-top:calc(var(--rf-topbar-h,96px) + 16px + env(safe-area-inset-top,0px))}',
    '.rr-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 9px}',
    '.rr-toolbar{gap:8px}',
    '.rr-search{max-width:none;flex-basis:100%}',
    '.rr-select{max-width:170px}',
    '.rr-badge{top:5px;left:5px;height:18px;padding:0 6px;font-size:8.5px}',
    '.rr-eps,.rr-epsoff{right:5px;bottom:5px;height:19px;padding:0 6px;font-size:9.5px}',
    '.rr-card strong{font-size:12px}',
    '.rr-play em{height:30px;padding:0 11px;font-size:11px}',
    '}',
    '@media (max-width:340px){.rr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.setAttribute('data-rf-own', 'reels-style');
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------ nav button */

  function navIcon() {
    return '<svg class="rf-icon rf-icon-reels" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="m11 9.2 3.4 2.3L11 13.8Z" fill="currentColor" stroke="none"/></svg>';
  }

  function syncNavActive() {
    try {
      var links = document.querySelectorAll('#rf-topbar .rf-nav-link');
      for (var i = 0; i < links.length; i++) {
        var b = links[i];
        var mine = b.getAttribute('data-rf-nav') === 'reels';
        var on = state.open && mine;
        if (on) {
          if (!b.classList.contains('active')) b.classList.add('active');
          if (!b.classList.contains('is-active')) b.classList.add('is-active');
          if (b.getAttribute('aria-current') !== 'page') b.setAttribute('aria-current', 'page');
        } else {
          if (mine) {
            b.classList.remove('active', 'is-active');
            if (b.hasAttribute('aria-current')) b.removeAttribute('aria-current');
          } else if (state.open) {
            if (b.classList.contains('active')) b.classList.remove('active');
            if (b.classList.contains('is-active')) b.classList.remove('is-active');
            if (b.hasAttribute('aria-current')) b.removeAttribute('aria-current');
          }
        }
      }
    } catch (e) {}
  }

  function ensureNavButton() {
    var nav = document.querySelector('#rf-topbar .rf-nav');
    if (!nav) return;
    var btn = nav.querySelector('.rf-nav-link[data-rf-nav="reels"]');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rf-nav-link';
      btn.setAttribute('data-rf-nav', 'reels');
      btn.innerHTML = navIcon() + '<span class="rf-nav-label">Novelinhas</span>';
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openReels();
      });
      var live = nav.querySelector('.rf-nav-link[data-rf-nav="live"]');
      if (live && live.parentNode === nav) nav.insertBefore(btn, live);
      else nav.appendChild(btn);
    }
    if (state.open) syncNavActive();
  }

  /* ------------------------------------------------------------ page build */

  function pageHtml() {
    return '' +
      '<header class="rr-head">' +
        '<p class="rr-eyebrow">STREAMING DE BOLSO</p>' +
        '<h1>' + ICON_REEL + '<span>Novelinhas</span></h1>' +
        '<p class="rr-intro">Dramas curtos e viciantes em episódios rápidos, dublados e legendados, direto do catálogo RedeFlix.</p>' +
        '<p class="rr-count"></p>' +
      '</header>' +
      '<div class="rr-toolbar">' +
        '<label class="rr-search">' + ICON_SEARCH + '<input type="search" class="rr-q" placeholder="Buscar novelinha pelo título…" aria-label="Buscar novelinha" autocomplete="off" spellcheck="false"></label>' +
        '<div class="rr-pills" role="group" aria-label="Filtrar por áudio">' +
          '<button type="button" class="rr-pill is-active" data-rr-audio="all" aria-pressed="true">Todos</button>' +
          '<button type="button" class="rr-pill" data-rr-audio="dub" aria-pressed="false">Dublado</button>' +
          '<button type="button" class="rr-pill" data-rr-audio="leg" aria-pressed="false">Legendado</button>' +
        '</div>' +
        '<label class="rr-select-wrap"><select class="rr-select" aria-label="Filtrar novelinhas por gênero"></select>' + ICON_CARET + '</label>' +
      '</div>' +
      '<div class="rr-grid" aria-live="polite"></div>' +
      '<div class="rr-more" hidden><button type="button" class="rr-more-btn"></button></div>';
  }

  function ensurePage() {
    ensureStyle();
    var page = document.getElementById(PAGE_ID);
    if (page && page.parentNode) return page;
    page = document.createElement('section');
    page.id = PAGE_ID;
    page.className = 'rf-reels-page';
    page.setAttribute('data-rf-own', 'reels');
    page.setAttribute('aria-label', 'Novelinhas curtas');
    page.innerHTML = pageHtml();
    document.body.appendChild(page);
    ui.page = page;
    ui.grid = page.querySelector('.rr-grid');
    ui.count = page.querySelector('.rr-count');
    ui.more = page.querySelector('.rr-more');
    ui.moreBtn = page.querySelector('.rr-more-btn');
    ui.q = page.querySelector('.rr-q');
    ui.genreSel = page.querySelector('.rr-select');
    ui.pills = page.querySelector('.rr-pills');

    ui.q.addEventListener('input', function () {
      state.q = ui.q.value || '';
      state.page = 1;
      renderGrid();
    });
    ui.pills.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-rr-audio]') : null;
      if (!b) return;
      state.audio = b.getAttribute('data-rr-audio') || 'all';
      state.page = 1;
      renderPills();
      renderGrid();
    });
    ui.genreSel.addEventListener('change', function () {
      state.genre = ui.genreSel.value || 'all';
      state.page = 1;
      renderGrid();
    });
    ui.grid.addEventListener('click', function (ev) {
      var c = ev.target && ev.target.closest ? ev.target.closest('[data-rr-id]') : null;
      if (!c) return;
      var id = Number(c.getAttribute('data-rr-id'));
      if (state.byId[id]) openModal(state.byId[id]);
    });
    ui.moreBtn.addEventListener('click', function () {
      state.page += 1;
      renderGrid(true);
    });
    return page;
  }

  /* --------------------------------------------------------------- data */

  function loadData() {
    if (state.data || state.loading) return;
    state.loading = true;
    state.error = false;
    renderAll();
    var idx = 0;
    function next() {
      if (idx >= DATA_URLS.length) { state.loading = false; state.error = true; renderAll(); return; }
      var url = DATA_URLS[idx++];
      var opts = { cache: 'no-cache' };
      try { if (typeof AbortController === 'function') { var ctrl = new AbortController(); opts.signal = ctrl.signal; setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 20000); } } catch (e2) {}
      fetch(url, opts).then(function (res) {
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
        return res.json();
      }).then(function (data) {
        if (!data || !Array.isArray(data.items)) throw new Error('bad data');
        applyData(data);
        state.loading = false;
        state.error = false;
        renderAll();
      }).catch(function () { next(); });
    }
    next();
  }

  function applyData(data) {
    var items = [];
    var byId = {};
    var genres = {};
    var counts = { dub: 0, leg: 0 };
    for (var i = 0; i < data.items.length; i++) {
      var row = data.items[i];
      if (!Array.isArray(row) || row.length < 8) continue;
      var it = {
        id: Number(row[0]) || 0,
        title: String(row[1] || ''),
        poster: String(row[2] || ''),
        audio: row[3] === 'dub' ? 'dub' : 'leg',
        episodes: Number(row[4]) || 0,
        genres: Array.isArray(row[5]) ? row[5].map(String) : [],
        synopsis: String(row[6] || ''),
        slug: String(row[7] || ''),
        normKey: ''
      };
      if (!it.id || !it.title) continue;
      it.normKey = norm(it.title + ' ' + it.genres.join(' '));
      items.push(it);
      byId[it.id] = it;
      counts[it.audio]++;
      for (var g = 0; g < it.genres.length; g++) {
        var name = it.genres[g];
        if (!genres[name]) genres[name] = 0;
        genres[name]++;
      }
    }
    items.sort(function (a, b) { return a.id - b.id; });
    var glist = Object.keys(genres).map(function (k) { return { name: k, count: genres[k] }; });
    glist.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'); });
    state.data = data;
    state.items = items;
    state.byId = byId;
    state.genres = glist;
    state.audioCounts = counts;
    renderGenreSelect();
  }

  function renderGenreSelect() {
    if (!ui.genreSel) return;
    var html = '<option value="all">Todos os gêneros</option>';
    for (var i = 0; i < state.genres.length; i++) {
      var g = state.genres[i];
      html += '<option value="' + esc(g.name) + '">' + esc(g.name) + ' (' + g.count + ')</option>';
    }
    ui.genreSel.innerHTML = html;
    ui.genreSel.value = state.genre;
  }

  function filtered() {
    var q = norm(state.q.trim());
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (state.audio !== 'all' && it.audio !== state.audio) continue;
      if (state.genre !== 'all' && it.genres.indexOf(state.genre) === -1) continue;
      if (q && it.normKey.indexOf(q) === -1) continue;
      out.push(it);
    }
    return out;
  }

  function cardHtml(it) {
    var img = it.poster ? '<img src="' + esc(it.poster) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '';
    var init = esc((it.title || '?').trim().charAt(0) || '?');
    var eps = it.episodes > 0
      ? '<span class="rr-eps">' + it.episodes + ' eps</span>'
      : '<span class="rr-epsoff">sem eps</span>';
    return '<button type="button" class="rr-card" data-rr-id="' + it.id + '" aria-label="Abrir ' + esc(it.title) + '">' +
      '<span class="rr-poster' + (it.poster ? '' : ' rr-noimg') + '" data-rr-init="' + init + '">' + img +
        '<span class="rr-badge rr-badge--' + it.audio + '">' + audioLabel(it.audio) + '</span>' +
        eps +
        '<span class="rr-play"><em>' + ICON_PLAY + 'Assistir</em></span>' +
      '</span>' +
      '<strong>' + esc(it.title) + '</strong>' +
      '<span class="rr-meta">#' + it.id + ' · ' + (it.episodes > 0 ? epsLabel(it.episodes) : 'Episódios indisponíveis') + '</span>' +
      '</button>';
  }

  function renderPills() {
    if (!ui.pills) return;
    var btns = ui.pills.querySelectorAll('[data-rr-audio]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var val = b.getAttribute('data-rr-audio');
      var on = val === state.audio;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function renderCount(total) {
    if (!ui.count) return;
    var c = state.audioCounts;
    ui.count.innerHTML = 'Mostrando <b>' + total.length + '</b> de <b>' + state.items.length + '</b> novelinhas · <b>' + c.dub + '</b> dubladas · <b>' + c.leg + '</b> legendadas';
  }

  function renderGrid(keepScroll) {
    if (!ui.grid) return;
    if (!state.data) return;
    var total = filtered();
    renderCount(total);
    if (!total.length) {
      ui.grid.innerHTML = '<p class="rr-empty" style="grid-column:1/-1">Nenhuma novelinha encontrada com esses filtros. Tente outro título, áudio ou gênero.</p>';
      ui.more.hidden = true;
      return;
    }
    var limit = Math.min(total.length, state.page * PAGE_SIZE);
    var html = '';
    for (var i = 0; i < limit; i++) html += cardHtml(total[i]);
    ui.grid.innerHTML = html;
    var imgs = ui.grid.querySelectorAll('.rr-poster img');
    for (var k = 0; k < imgs.length; k++) {
      imgs[k].addEventListener('error', function () {
        var p = this.parentNode;
        if (p) p.classList.add('rr-noimg');
        this.style.display = 'none';
      });
    }
    if (total.length > limit) {
      ui.more.hidden = false;
      ui.moreBtn.textContent = 'Carregar mais (' + (total.length - limit) + ' restantes)';
    } else {
      ui.more.hidden = true;
    }
    if (!keepScroll && ui.page) { /* keep viewport */ }
  }

  function renderAll() {
    ensurePage();
    renderPills();
    if (!state.data) {
      if (ui.grid) {
        if (state.error) {
          ui.grid.innerHTML = '<p class="rr-empty" style="grid-column:1/-1">Não foi possível carregar as novelinhas agora. Verifique sua conexão e tente novamente.<br><button type="button" class="rr-retry">Tentar novamente</button></p>';
          var rb = ui.grid.querySelector('.rr-retry');
          if (rb) rb.addEventListener('click', function () { state.error = false; loadData(); });
        } else {
          ui.grid.innerHTML = '<p class="rr-empty" style="grid-column:1/-1">Carregando novelinhas…</p>';
        }
        if (ui.count) ui.count.textContent = '';
        if (ui.more) ui.more.hidden = true;
      }
      return;
    }
    renderGrid();
  }

  /* -------------------------------------------------------------- modal */

  function closeModal() {
    var m = document.getElementById(MODAL_ID);
    if (m && m.parentNode) m.parentNode.removeChild(m);
    ui.modal = null;
    state.modal = null;
    document.body.classList.remove('rf-reels-modal-open');
  }

  function modalShellHtml(it) {
    var hasEps = it.episodes > 0;
    var player;
    if (hasEps) {
      player = '<div class="rr-player"><iframe src="' + esc(EMBED_BASE + it.id + '/1') + '" title="' + esc(it.title) + ' — episódio 1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    } else {
      player = '<div class="rr-player-off"><strong>Episódios indisponíveis</strong><span>Esta novelinha ainda não tem episódios liberados no RedeFlix.</span></div>';
    }
    var epsHtml = '';
    if (hasEps) {
      var btns = '';
      for (var i = 1; i <= it.episodes; i++) {
        btns += '<button type="button" class="rr-ep' + (i === 1 ? ' is-active' : '') + '" data-rr-ep="' + i + '" aria-label="Episódio ' + i + '">' + i + '</button>';
      }
      epsHtml = '<div class="rr-eps-title"><span>Episódios</span><span class="rr-ep-now" data-rr-epnow>Episódio 1 de ' + it.episodes + '</span></div>' +
        '<div class="rr-eps-grid" role="group" aria-label="Escolher episódio">' + btns + '</div>';
    }
    var genres = it.genres.length ? it.genres.join(' · ') : 'Novelinha';
    return '' +
      '<div class="rr-modal-shade" data-rr-close></div>' +
      '<div class="rr-modal-card" role="dialog" aria-modal="true" aria-labelledby="rr-modal-title">' +
        '<button type="button" class="rr-modal-close" data-rr-close aria-label="Fechar player">' + ICON_CLOSE + '</button>' +
        '<div class="rr-modal-body">' +
          '<div class="rr-player-col">' + player +
            (hasEps
              ? '<p class="rr-player-note">Toque em <b>Assistir episódio</b> dentro do player para começar. <a data-rr-open href="' + esc(EMBED_BASE + it.id + '/1') + '" target="_blank" rel="noopener noreferrer">Abrir em nova aba</a></p>'
              : '') +
          '</div>' +
          '<div class="rr-info-col">' +
            '<div class="rr-info-top"><span class="rr-badge rr-badge--' + it.audio + '">' + audioLabel(it.audio) + '</span><span class="rr-info-genres">' + esc(genres) + '</span></div>' +
            '<h2 id="rr-modal-title">' + esc(it.title) + '</h2>' +
            '<p class="rr-info-meta">#' + it.id + ' · ' + (hasEps ? epsLabel(it.episodes) : 'Episódios indisponíveis') + '</p>' +
            (it.synopsis ? '<p class="rr-synopsis">' + esc(it.synopsis) + '</p>' : '') +
            epsHtml +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function openModal(it) {
    if (!it) return;
    closeModal();
    ensureStyle();
    var m = document.createElement('div');
    m.id = MODAL_ID;
    m.className = 'rf-reels-modal';
    m.setAttribute('data-rf-own', 'reels-modal');
    m.innerHTML = modalShellHtml(it);
    document.body.appendChild(m);
    ui.modal = m;
    state.modal = { id: it.id, ep: 1 };
    document.body.classList.add('rf-reels-modal-open');

    m.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-rr-close]')) { closeModal(); return; }
      var epBtn = t.closest('[data-rr-ep]');
      if (epBtn) setEpisode(Number(epBtn.getAttribute('data-rr-ep')));
    });
    var closeBtn = m.querySelector('.rr-modal-close');
    if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
  }

  function setEpisode(ep) {
    var it = state.modal && state.byId[state.modal.id];
    if (!it || !ui.modal) return;
    ep = Math.max(1, Math.min(it.episodes, Number(ep) || 1));
    state.modal.ep = ep;
    var frame = ui.modal.querySelector('.rr-player iframe');
    if (frame) frame.src = EMBED_BASE + it.id + '/' + ep;
    var link = ui.modal.querySelector('[data-rr-open]');
    if (link) link.href = EMBED_BASE + it.id + '/' + ep;
    var now = ui.modal.querySelector('[data-rr-epnow]');
    if (now) now.textContent = 'Episódio ' + ep + ' de ' + it.episodes;
    var btns = ui.modal.querySelectorAll('[data-rr-ep]');
    for (var i = 0; i < btns.length; i++) {
      var on = Number(btns[i].getAttribute('data-rr-ep')) === ep;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ------------------------------------------------------------ open/close */

  function openReels() {
    if (state.open) {
      if (state.modal) closeModal();
      scrollTop();
      syncNavActive();
      return;
    }
    state.open = true;
    document.body.classList.add('rf-reels-open');
    document.body.setAttribute('data-rf-reels', 'open');
    ensurePage();
    renderAll();
    syncNavActive();
    scrollTop();
    loadData();
  }

  function closeReels() {
    if (!state.open) return;
    if (state.modal) closeModal();
    state.open = false;
    document.body.classList.remove('rf-reels-open');
    document.body.removeAttribute('data-rf-reels');
    syncNavActive();
  }

  /* --------------------------------------------------------------- events */

  // Any other topbar control must leave the Novelinhas view (capture phase, before v2 handles it).
  document.addEventListener('click', function (ev) {
    if (!state.open) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('#rf-topbar [data-rf-nav], #rf-topbar .rf-brand, #rf-topbar [data-rf-action]') : null;
    if (!t) return;
    if (t.getAttribute('data-rf-nav') === 'reels') return;
    closeReels();
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' && ev.key !== 'Esc') return;
    if (state.modal) { closeModal(); return; }
    if (state.open) closeReels();
  });

  // Keep the injected nav button alive across topbar remounts and repair our DOM if v2 tears down.
  var repairTimer = 0;
  var repairMo = null;
  var observedTop = null;
  function observeTopbar() {
    if (!repairMo) return;
    var top = document.getElementById('rf-topbar');
    if (top === observedTop) return;
    observedTop = top;
    if (top) { try { repairMo.observe(top, { attributes: true, attributeFilter: ['class', 'aria-current'], subtree: true }); } catch (e) {} }
  }
  function repair() {
    observeTopbar();
    ensureNavButton();
    if (!state.open) return;
    ensureStyle();
    if (!document.getElementById(PAGE_ID)) { ui.page = null; ensurePage(); renderAll(); }
    if (state.modal && !document.getElementById(MODAL_ID)) { state.modal = null; document.body.classList.remove('rf-reels-modal-open'); }
  }
  function scheduleRepair() {
    if (repairTimer) return;
    repairTimer = setTimeout(function () { repairTimer = 0; try { repair(); } catch (e) {} }, 80);
  }
  try {
    repairMo = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var t = records[i].target;
        if (t && t.nodeType === 3) t = t.parentElement;
        if (t && t.nodeType === 1 && t.closest && t.closest('#rf-reels-page,#rf-reels-modal,#rf-reels-style')) continue;
        scheduleRepair();
        return;
      }
    });
    repairMo.observe(document.body, { childList: true, subtree: true });
    observeTopbar();
  } catch (e) {}
  setInterval(function () { try { repair(); } catch (e) {} }, 1000);

  function boot() {
    ensureNavButton();
    ensureStyle();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
  window.addEventListener('load', boot);

  window.ZiezoNovelinhas = {
    version: VERSION,
    open: openReels,
    close: closeReels,
    refresh: function () { if (state.open) { state.modal = null; renderAll(); } }
  };
})();
