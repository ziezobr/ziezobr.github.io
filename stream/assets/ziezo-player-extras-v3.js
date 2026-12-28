/*!
 * ziezo-player-extras-v2.js — fallback de episódios + player secundário SuperEmbed
 * ---------------------------------------------------------------------------
 * 1. Lê o índice estático do catálogo RedeFlix (catalog/redeflix-index-v1.json).
 * 2. Modal de detalhes (série) sem temporadas (ex.: API TMDB exige login):
 *    injeta "Temporadas e episódios" com os episódios que existem no RedeFlix.
 *    O botão "Escolher episódio" rola até essa lista em vez de pedir login.
 * 3. Janela do player: barra própria com troca de player (RedeFlix | SuperEmbed),
 *    aviso quando o título não está no catálogo RedeFlix (abre no SuperEmbed,
 *    player secundário) e seletor de temporada/episódio com anterior/próximo.
 * 4. Botão grande "Toque para assistir" sobre o vídeo: o embed do RedeFlix abre
 *    com uma tela de escolha de áudio; o botão fica sobre o "Dublado" (sem capturar
 *    o toque) — um toque inicia o episódio/filme. Some quando o foco vai para o
 *    iframe (ou após 30s).
 * 5. Bloqueio do anúncio do player RedeFlix: zera o "orçamento de anúncio" da
 *    página do embed via postMessage antes do player-shell carregar, impedindo a
 *    camada de anúncio/popunder e o desvio do primeiro toque.
 *
 * SuperEmbed (https://www.superembed.stream): https://multiembed.mov/?video_id=<tmdbId>&tmdb=1[&s=&e=]
 */
(function () {
  'use strict';
  if (window.__ziezoPlayerExtras) return;
  window.__ziezoPlayerExtras = 1;

  /* ------------------------------------------------------------ constants */

  var SUPER_BASE = 'https://multiembed.mov/';
  var REDEFLIX_BASE = 'https://redeflixapi.autos/';
  var PREF_KEY = 'rf-player-provider';

  var INDEX_URLS = [];
  try {
    var selfScript = document.currentScript || document.querySelector('script[src*="ziezo-player-extras"]');
    if (selfScript && selfScript.src) INDEX_URLS.push(new URL('../catalog/redeflix-index-v1.json', selfScript.src).href);
  } catch (e) {}
  try {
    var baseUrl = new URL('catalog/redeflix-index-v1.json', new URL('.', location.href)).href;
    if (INDEX_URLS.indexOf(baseUrl) === -1) INDEX_URLS.push(baseUrl);
  } catch (e2) {}

  /* ------------------------------------------------------------------ css */

  var CSS = [
    /* detalhes: esconde o aviso de login da API TMDB (o fallback cobre as séries) */
    '#root .premium-stream:not(.tv-mode) .modal:not(.player-modal) .detail-content > .tmdb-status[role="alert"]{display:none!important}',

    '.rf-fb{margin:16px 0 4px;padding:14px 14px 12px;border:1px solid var(--rf-border,rgba(255,255,255,.1));border-radius:14px;background:rgba(255,255,255,.025)}',
    '.rf-fb .episode-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 12px;margin:0 0 10px}',
    '.rf-fb .episode-head h3{margin:0;font-size:16px;font-weight:800;color:var(--rf-text,#f7f7f8)}',
    '.rf-fb .episode-head select{height:38px;max-width:100%;padding:0 10px;border-radius:9px;border:1px solid var(--rf-border-strong,rgba(255,255,255,.16));background:var(--rf-surface-2,#171b24);color:var(--rf-text,#f7f7f8);font:700 13px/1 var(--rf-font,system-ui,sans-serif);cursor:pointer}',
    '.rf-fb-note{margin:4px 0 10px;color:var(--rf-muted,#a8afbd);font-size:12.5px;line-height:1.5}',
    '.rf-fb .episode-list{display:flex;flex-direction:column;gap:8px;margin:0}',
    '.rf-fb .episode-list article{display:flex!important;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0!important}',
    '.rf-fb .episode-list article>div{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.rf-fb .episode-list h4{margin:0;font-size:13.5px;font-weight:700;color:var(--rf-text,#f7f7f8)}',
    '.rf-fb .episode-list small{color:var(--rf-muted,#a8afbd);font-size:11.5px}',
    '.rf-fb .episode-play{min-height:36px;padding:0 14px;border:0;font:800 12.5px/1 var(--rf-font,system-ui,sans-serif);cursor:pointer}',
    '.rf-fb.rf-flash{animation:rfFbFlash 1.2s ease}',
    '@keyframes rfFbFlash{0%{box-shadow:0 0 0 0 rgba(218,190,131,.65)}100%{box-shadow:0 0 0 16px rgba(218,190,131,0)}}',

    '.rf-player-bar{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:2px;padding-top:10px;border-top:1px dashed var(--rf-border,rgba(255,255,255,.12))}',
    '.rf-prov{display:inline-flex;align-items:center;gap:4px;padding:3px;border:1px solid var(--rf-border,rgba(255,255,255,.1));border-radius:10px;background:rgba(255,255,255,.03)}',
    '.rf-prov-btn{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 11px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--rf-muted,#a8afbd);font:700 12px/1 var(--rf-font,system-ui,sans-serif);cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease}',
    '.rf-prov-btn:hover{color:#fff;background:rgba(255,255,255,.07)}',
    '.rf-prov-btn.is-active{color:var(--rf-on-accent,#17130b);background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));border-color:rgba(218,190,131,.6)}',
    '.rf-prov-btn.is-active:hover{color:var(--rf-on-accent,#17130b);filter:brightness(1.06)}',
    '.rf-prov-btn.is-off{opacity:.5}',
    '.rf-prov-sub{font-size:8.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;opacity:.85}',
    '.rf-prov-note{color:var(--rf-muted,#a8afbd);font-size:11.5px;line-height:1.4}',
    '.rf-prov-note:empty{display:none}',
    '.rf-ep-nav{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:auto}',
    '.rf-ep-select{height:32px;max-width:150px;padding:0 8px;border-radius:8px;border:1px solid var(--rf-border-strong,rgba(255,255,255,.16));background:var(--rf-surface-2,#171b24);color:var(--rf-text,#f7f7f8);font:700 12px/1 var(--rf-font,system-ui,sans-serif);cursor:pointer}',
    '.rf-ep-step{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border-radius:8px;border:1px solid var(--rf-border-strong,rgba(255,255,255,.16));background:rgba(255,255,255,.05);color:var(--rf-text,#f7f7f8);font:700 18px/1 var(--rf-font,system-ui,sans-serif);cursor:pointer}',
    '.rf-ep-step:hover:not(:disabled),.rf-ep-select:hover{border-color:rgba(218,190,131,.55);background:rgba(218,190,131,.14)}',
    '.rf-ep-step:disabled{opacity:.35;cursor:default}',

    '.rf-start-hint{position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:11px;width:max-content;max-width:calc(100% - 20px);padding:8px 20px 8px 9px;border:1px solid rgba(218,190,131,.65);border-radius:999px;background:rgba(8,9,13,.84);color:#f7f7f8;font:800 14.5px/1.2 var(--rf-font,system-ui,sans-serif);text-align:left;box-shadow:0 14px 34px rgba(0,0,0,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none;transition:opacity .25s ease,visibility .25s ease}',
    '.rf-start-hint::before{content:"\\25B6";flex:0 0 46px;width:46px;height:46px;display:flex;align-items:center;justify-content:center;padding-left:4px;box-sizing:border-box;border-radius:50%;background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));color:#17130b;font-size:17px;animation:rfHintPulse 1.6s ease-out infinite}',
    '.rf-start-hint .rf-sh-txt{display:flex;flex-direction:column;gap:3px;min-width:0}',
    '.rf-start-hint .rf-sh-txt small{font:800 10px/1 var(--rf-font,system-ui,sans-serif);letter-spacing:.09em;text-transform:uppercase;color:var(--rf-red,#dabe83)}',
    '.rf-start-hint.is-hidden{opacity:0;visibility:hidden}',
    '@keyframes rfHintPulse{0%{box-shadow:0 0 0 0 rgba(218,190,131,.55)}70%{box-shadow:0 0 0 12px rgba(218,190,131,0)}100%{box-shadow:0 0 0 0 rgba(218,190,131,0)}}',
    '@media (max-width:600px){.rf-start-hint{padding:7px 16px 7px 7px;font-size:13.5px}.rf-start-hint::before{flex-basis:40px;width:40px;height:40px;font-size:15px}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('rf-player-extras-style')) return;
    var s = document.createElement('style');
    s.id = 'rf-player-extras-style';
    s.setAttribute('data-rf-own', 'style');
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------ react utils */

  function fiberOf(el) {
    if (!el) return null;
    for (var k in el) {
      if (k.indexOf('__reactFiber$') === 0) return el[k];
    }
    return null;
  }

  function detailsModal() {
    var mods = document.querySelectorAll('.modal:not(.player-modal)');
    for (var i = 0; i < mods.length; i++) {
      if (mods[i].querySelector('.detail-content')) return mods[i];
    }
    return null;
  }

  // Procura, na subárvore React do componente que renderizou `el`, um fiber cujas props passem no teste.
  function findPropsFiber(el, pred, preferTitle) {
    var f = fiberOf(el);
    if (!f) return null;
    var hops = 0, comp = null;
    while (f && hops < 14) {
      var arr = [f, f.alternate];
      for (var c = 0; c < arr.length; c++) {
        var g = arr[c];
        if (g && typeof g.type === 'function' && g.child) { comp = g; break; }
      }
      if (comp) break;
      f = f.return; hops++;
    }
    if (!comp) return null;
    var stack = [comp.child];
    var n = 0, first = null;
    while (stack.length && n < 5000) {
      var x = stack.pop();
      if (!x) continue;
      n++;
      var cands = [x, x.alternate];
      for (var c2 = 0; c2 < cands.length; c2++) {
        var g2 = cands[c2];
        if (!g2) continue;
        var p = g2.memoizedProps;
        if (p && typeof p === 'object' && pred(p)) {
          if (!first) first = p;
          if (!preferTitle || String((p.item && p.item.title) || '').trim() === preferTitle) return p;
        }
      }
      if (x.sibling) stack.push(x.sibling);
      if (x.child) stack.push(x.child);
    }
    return first;
  }

  // Seta o estado {item, episode} do player no componente App (mesmo caminho do app).
  function getPlayerSetter(modal, itemId) {
    var el = modal.querySelector('.embed-cinema') || modal;
    var f = fiberOf(el);
    var hops = 0, app = null;
    while (f && hops < 24) {
      var cands = [f, f.alternate];
      for (var c = 0; c < cands.length; c++) {
        var g = cands[c];
        if (!g) continue;
        var pr = g.memoizedProps;
        if (typeof g.type === 'function' && pr && typeof pr.onAuthRequest === 'function') { app = g; break; }
      }
      if (app) break;
      f = f.return; hops++;
    }
    if (!app) return null;
    var h = app.memoizedState;
    var i = 0, fallback = null;
    while (h && i < 200) {
      var s = h.memoizedState;
      if (s && typeof s === 'object' && s.item && ('episode' in s) && h.queue && typeof h.queue.dispatch === 'function') {
        if (itemId != null && String(s.item.id) === String(itemId)) return h.queue.dispatch;
        if (!fallback) fallback = h.queue.dispatch;
      }
      h = h.next; i++;
    }
    return fallback;
  }

  /* ---------------------------------------------------------------- index */

  var idx = null;
  var idxState = 'idle'; // idle | loading | ready | error
  var idxWaiters = [];

  function whenIndex(cb) {
    if (idxState === 'ready' || idxState === 'error') { try { cb(); } catch (e) {} return; }
    idxWaiters.push(cb);
    if (idxState === 'idle') loadIndex();
  }

  function flushIndex() {
    var w = idxWaiters; idxWaiters = [];
    for (var i = 0; i < w.length; i++) { try { w[i](); } catch (e) {} }
  }

  function loadIndex() {
    idxState = 'loading';
    var urls = INDEX_URLS.slice();
    var k = 0;
    function next() {
      if (k >= urls.length) { idxState = 'error'; flushIndex(); schedule(); return; }
      var url = urls[k++];
      try {
        fetch(url, { credentials: 'same-origin' }).then(function (r) {
          if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : '?'));
          return r.json();
        }).then(function (d) {
          if (!d || !Array.isArray(d.movies) || !d.series) throw new Error('bad index');
          var set = new Set();
          for (var j = 0; j < d.movies.length; j++) set.add(Number(d.movies[j]));
          idx = { movies: set, series: d.series };
          idxState = 'ready';
          flushIndex();
          schedule();
        }).catch(next);
      } catch (e) { next(); }
    }
    next();
  }

  function seasonsMap(item) {
    if (!idx || !item || item.type !== 'tv') return null;
    var s = idx.series[String(item.id)];
    return (s && typeof s === 'object') ? s : null;
  }

  function seasonsList(s) {
    var out = [];
    for (var k in s) {
      if (!Object.prototype.hasOwnProperty.call(s, k)) continue;
      var n = Number(k);
      if (!isNaN(n)) out.push(n);
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function episodesOf(s, season) {
    if (!s) return null;
    var v = s[String(season)];
    if (v == null) return null;
    if (Array.isArray(v)) {
      return v.map(Number).filter(function (n) { return !isNaN(n); }).sort(function (a, b) { return a - b; });
    }
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return null;
    var out = [];
    for (var i = 1; i <= n; i++) out.push(i);
    return out;
  }

  function redeflixHas(item, ep) {
    if (!idx || !item) return false;
    if (item.type === 'movie') return idx.movies.has(Number(item.id));
    var s = seasonsMap(item);
    if (!s) return false;
    if (ep && ep.season != null) {
      var eps = episodesOf(s, ep.season);
      return !!eps && eps.indexOf(Number(ep.episode)) !== -1;
    }
    return seasonsList(s).length > 0;
  }

  /* --------------------------------------------------------------- providers */

  var pref = null;
  try { var sp = sessionStorage.getItem(PREF_KEY); if (sp === 'redeflix' || sp === 'super') pref = sp; } catch (e) {}

  function superUrl(item, ep) {
    var u = SUPER_BASE + '?video_id=' + encodeURIComponent(item.id) + '&tmdb=1';
    if (item.type === 'tv') {
      var se = ep && ep.season != null ? ep.season : 1;
      var en = ep && ep.episode != null ? ep.episode : 1;
      u += '&s=' + encodeURIComponent(se) + '&e=' + encodeURIComponent(en);
    }
    return u;
  }

  function redeflixUrl(item, ep) {
    if (item.type === 'tv') {
      if (!ep || ep.season == null || ep.episode == null) return null;
      return REDEFLIX_BASE + 'serie/' + encodeURIComponent(item.id) + '/' + encodeURIComponent(ep.season) + '/' + encodeURIComponent(ep.episode);
    }
    return REDEFLIX_BASE + 'filme/' + encodeURIComponent(item.id);
  }

  /* ------------------------------------------------------------ details UI */

  function readDetails(modal) {
    var content = modal.querySelector('.detail-content');
    if (!content) return null;
    var title = String(((modal.querySelector('.detail-heading h2') || {}).textContent || '')).trim();
    var props = findPropsFiber(content, function (p) {
      return typeof p.onEpisode === 'function' && typeof p.onSelect === 'function' && p.item && typeof p.item === 'object' && p.item.id != null;
    }, title);
    if (!props) return null;
    return { modal: modal, content: content, item: props.item, onEpisode: props.onEpisode, title: title };
  }

  function syncDetails() {
    var modal = detailsModal();
    if (!modal) return;
    var det = readDetails(modal);
    if (!det) return;
    var content = det.content;
    var isTv = det.item.type === 'tv';
    var alertEl = content.querySelector(':scope > .tmdb-status[role="alert"]');
    var statusEl = content.querySelector(':scope > .tmdb-status[role="status"]');
    var tmdbDetails = content.querySelector(':scope > .tmdb-details');
    var hasAppEpisodes = !!(tmdbDetails && tmdbDetails.querySelector('.series-episodes'));
    var loading = !!statusEl && !tmdbDetails;

    if (idxState === 'idle') loadIndex();

    if (isTv) {
      var oldNote = content.querySelector(':scope > .rf-fb-movie-note');
      if (oldNote) oldNote.parentNode.removeChild(oldNote);
      var wantFallback = !loading && (!!alertEl || (!!tmdbDetails && !hasAppEpisodes));
      var fb = content.querySelector(':scope > #rf-fb-episodes');
      if (wantFallback) buildTvFallback(det, content, fb);
      else if (fb) { fb.parentNode.removeChild(fb); }
    } else {
      var fbOld = content.querySelector(':scope > #rf-fb-episodes');
      if (fbOld) fbOld.parentNode.removeChild(fbOld);
      syncMovieNote(det, content);
    }
  }

  function buildTvFallback(det, content, existing) {
    if (idxState === 'idle' || idxState === 'loading') {
      whenIndex(function () { schedule(); });
    }
    var sig = String(det.item.id) + '|' + idxState;
    if (existing && existing.getAttribute('data-rf-sig') === sig) {
      existing.__rfDet = det;
      return;
    }
    var keepSeason = existing && existing.getAttribute('data-rf-season');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var sec = document.createElement('section');
    sec.className = 'series-episodes rf-fb';
    sec.id = 'rf-fb-episodes';
    sec.setAttribute('data-rf-own', 'player-extras');
    sec.setAttribute('data-rf-sig', sig);
    sec.__rfDet = det;

    var head = document.createElement('div');
    head.className = 'episode-head';
    var h3 = document.createElement('h3');
    h3.textContent = 'Temporadas e episódios';
    head.appendChild(h3);
    sec.appendChild(head);

    var note = document.createElement('p');
    note.className = 'rf-fb-note';
    sec.appendChild(note);

    var seasons = idxState === 'ready' ? seasonsMap(det.item) : null;

    if (idxState === 'idle' || idxState === 'loading') {
      note.textContent = 'Carregando episódios disponíveis…';
    } else if (!seasons || !seasonsList(seasons).length) {
      note.textContent = idxState === 'error'
        ? 'Não foi possível verificar o catálogo RedeFlix agora. O player abrirá pelo SuperEmbed (player secundário), que tem troca de episódios própria.'
        : 'Esta série não está no catálogo do player RedeFlix. O player abrirá pelo SuperEmbed (player secundário), que tem troca de episódios própria.';
      var openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'episode-play';
      openBtn.textContent = '▶ Assistir pelo SuperEmbed';
      openBtn.setAttribute('aria-label', 'Abrir player SuperEmbed para ' + (det.item.title || 'esta série'));
      openBtn.addEventListener('click', function () {
        var d = sec.__rfDet;
        if (d && typeof d.onEpisode === 'function') d.onEpisode(d.item, { season: 1, episode: 1, name: '' });
      });
      note.appendChild(document.createTextNode(' '));
      sec.appendChild(openBtn);
    } else {
      var sl = seasonsList(seasons);
      var cur = Number(keepSeason);
      if (!cur || sl.indexOf(cur) === -1) cur = sl[0];
      note.textContent = 'Episódios disponíveis no player RedeFlix — ao abrir, toque no botão ▶ para iniciar. Player secundário: SuperEmbed.';

      var sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Selecionar temporada');
      sel.setAttribute('data-rf-fb-season', '1');
      for (var i = 0; i < sl.length; i++) {
        var o = document.createElement('option');
        o.value = String(sl[i]);
        o.textContent = 'Temporada ' + sl[i] + ' · ' + ((episodesOf(seasons, sl[i]) || []).length) + ' episódios';
        if (sl[i] === cur) o.selected = true;
        sel.appendChild(o);
      }
      head.appendChild(sel);
      sec.setAttribute('data-rf-season', String(cur));

      var list = document.createElement('div');
      list.className = 'episode-list';
      sec.appendChild(list);

      var renderEps = function (season) {
        sec.setAttribute('data-rf-season', String(season));
        list.textContent = '';
        var eps = episodesOf(seasons, season) || [];
        if (!eps.length) {
          var p = document.createElement('p');
          p.className = 'rf-fb-note';
          p.textContent = 'Nenhum episódio disponível nesta temporada.';
          list.appendChild(p);
          return;
        }
        for (var j = 0; j < eps.length; j++) {
          (function (epn) {
            var art = document.createElement('article');
            var info = document.createElement('div');
            var h4 = document.createElement('h4');
            h4.textContent = 'Episódio ' + epn;
            var small = document.createElement('small');
            small.textContent = 'Temporada ' + season + ' · player RedeFlix';
            info.appendChild(h4);
            info.appendChild(small);
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'episode-play';
            btn.textContent = '▶ Assistir episódio';
            btn.setAttribute('aria-label', 'Abrir player da temporada ' + season + ', episódio ' + epn);
            btn.addEventListener('click', function () {
              var d = sec.__rfDet;
              if (d && typeof d.onEpisode === 'function') d.onEpisode(d.item, { season: Number(season), episode: epn, name: '' });
            });
            art.appendChild(info);
            art.appendChild(btn);
            list.appendChild(art);
          })(eps[j]);
        }
      };
      sel.addEventListener('change', function () { renderEps(Number(sel.value)); });
      renderEps(cur);
    }

    var more = content.querySelector(':scope > .more-heading');
    if (more) content.insertBefore(sec, more); else content.appendChild(sec);
  }

  function syncMovieNote(det, content) {
    var old = content.querySelector(':scope > .rf-fb-movie-note');
    if (idxState === 'idle' || idxState === 'loading') {
      whenIndex(function () { schedule(); });
      return;
    }
    var need = idxState === 'ready' && !redeflixHas(det.item, null);
    if (!need) {
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    if (old) { old.__rfDet = det; return; }
    var p = document.createElement('p');
    p.className = 'rf-fb-note rf-fb-movie-note';
    p.setAttribute('data-rf-own', 'player-extras');
    p.textContent = 'Fora do catálogo do player RedeFlix — este título abre pelo SuperEmbed (player secundário).';
    p.__rfDet = det;
    var more = content.querySelector(':scope > .more-heading');
    if (more) content.insertBefore(p, more); else content.appendChild(p);
  }

  // "Escolher episódio" (série): rola até a lista de episódios em vez de pedir login.
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.detail-actions button.primary') : null;
    if (!t) return;
    var modal = t.closest('.modal');
    if (!modal || modal.classList.contains('player-modal')) return;
    var fb = modal.querySelector('#rf-fb-episodes');
    if (!fb) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    try { fb.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { fb.scrollIntoView(); }
    fb.classList.remove('rf-flash');
    void fb.offsetWidth;
    fb.classList.add('rf-flash');
  }, true);

  /* ------------------------------------------------------------- player UI */

  var player = { modal: null, item: null, ep: null, sig: '', provider: null, url: null, bar: null };
  var hintKey = '';
  var hintHidden = '';
  var hintTimer = 0;

  function readPlayer(emit, title) {
    var f = fiberOf(emit);
    var hops = 0, cands = [];
    while (f && hops < 7) {
      var arr = [f, f.alternate];
      for (var c = 0; c < arr.length; c++) {
        var g = arr[c];
        if (!g) continue;
        var p = g.memoizedProps;
        if (p && p.item && typeof p.onChooseEpisode === 'function') cands.push(p);
      }
      f = f.return; hops++;
    }
    if (!cands.length) return null;
    for (var i = 0; i < cands.length; i++) {
      if (String(cands[i].item.title || '').trim() === title) return cands[i];
    }
    return cands[0];
  }

  function applyAux(emit) {
    var p = player;
    if (!p.item || !p.provider) return;
    var label = p.provider === 'super' ? 'SUPEREMBED' : 'REDEFLIX';
    var e = emit.querySelector('.embed-heading .eyebrow');
    if (e) {
      var want = 'PLAYER ZIEZO · ' + label + ' · DUBLADO';
      if (e.textContent !== want) e.textContent = want;
      try { e.dataset.dub = '1'; } catch (err) {}
    }
    var a = emit.querySelector('.embed-access a[target="_blank"][href*="redeflixapi.autos"]');
    if (a) {
      var wantHref = p.provider === 'super' ? p.url : redeflixUrl(p.item, p.ep);
      if (wantHref && a.getAttribute('href') !== wantHref) a.setAttribute('href', wantHref);
    }
  }

  function setProvider(prov, byUser) {
    if (byUser) {
      pref = (prov === 'redeflix' || prov === 'super') ? prov : null;
      try { if (pref) sessionStorage.setItem(PREF_KEY, pref); else sessionStorage.removeItem(PREF_KEY); } catch (e) {}
    }
    var p = player;
    if (!p.item || !p.modal) return;
    var avail = redeflixHas(p.item, p.ep);
    if (prov !== 'super' && prov !== 'redeflix') prov = 'redeflix';
    if (prov === 'redeflix' && !avail) prov = 'super';
    var url = prov === 'super' ? superUrl(p.item, p.ep) : redeflixUrl(p.item, p.ep);
    if (!url) { prov = 'super'; url = superUrl(p.item, p.ep); }
    var changed = p.provider !== prov || p.url !== url;
    p.provider = prov;
    p.url = url;
    if (prov === 'redeflix') startAdTicker(); else stopAdTicker();
    var emit = p.modal.querySelector('.embed-cinema');
    if (!emit) return;
    if (changed) {
      var iframe = emit.querySelector('.embed-screen iframe');
      if (iframe && iframe.getAttribute('src') !== url) {
        try { iframe.setAttribute('src', url); } catch (e2) {}
      }
      if (prov === 'redeflix') blockRedeFlixAds();
      try { iframe && iframe.setAttribute('title', 'Assistir ' + p.item.title + (p.ep ? ' · T' + p.ep.season + ' E' + p.ep.episode : '') + ' · ' + (prov === 'super' ? 'SuperEmbed' : 'RedeFlix')); } catch (e3) {}
      if (p.bar) p.bar.setAttribute('data-rf-key', '');
    }
    applyAux(emit);
    ensureBar(emit);
  }

  function goEpisode(season, episode) {
    var p = player;
    if (!p.item || p.item.type !== 'tv' || !p.modal) return;
    var ep = { season: Number(season), episode: Number(episode), name: '' };
    var dispatch = getPlayerSetter(p.modal, p.item.id);
    if (typeof dispatch === 'function') {
      try { dispatch({ item: p.item, episode: ep }); return; } catch (e) {}
    }
    if (p.provider === 'super') {
      p.ep = ep;
      p.url = superUrl(p.item, ep);
      var ifr = p.modal.querySelector('.embed-screen iframe');
      if (ifr) { try { ifr.setAttribute('src', p.url); } catch (e2) {} }
      if (p.bar) p.bar.setAttribute('data-rf-key', '');
      applyAux(p.modal.querySelector('.embed-cinema') || p.modal);
    }
  }

  function barKey() {
    var p = player;
    return [p.item ? p.item.type : '', p.item ? p.item.id : '', p.ep ? p.ep.season : '', p.ep ? p.ep.episode : '', p.provider || '', idxState, pref || ''].join('|');
  }

  function ensureBar(emit) {
    var acc = emit.querySelector('.embed-access');
    if (!acc) return;
    var bar = acc.querySelector(':scope > .rf-player-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'rf-player-bar';
      bar.setAttribute('data-rf-own', 'player-extras');
      acc.appendChild(bar);
    }
    player.bar = bar;
    if (player.provider === 'redeflix') startAdTicker();
    var key = barKey();
    if (bar.getAttribute('data-rf-key') !== key) {
      bar.setAttribute('data-rf-key', key);
      fillBar(bar);
    }
    syncStartHint(emit);
  }

  /* ---------------------------------------------------- botão "toque para assistir" */

  function currentHintKey() {
    var p = player;
    return (p.provider || '') + '|' + (p.url || '');
  }

  function resetStartHint() {
    clearTimeout(hintTimer);
    hintTimer = 0;
    hintKey = '';
    hintHidden = '';
  }

  function hideStartHint() {
    var p = player;
    clearTimeout(hintTimer);
    hintTimer = 0;
    if (!p.modal) return;
    var el = p.modal.querySelector('.embed-screen > .rf-start-hint');
    if (el) {
      el.classList.add('is-hidden');
      hintHidden = currentHintKey();
    }
  }

  function syncStartHint(emit) {
    var p = player;
    var screen = emit.querySelector('.embed-screen');
    if (!screen) return;
    var el = screen.querySelector(':scope > .rf-start-hint');
    if (!p.provider || p.provider !== 'redeflix') {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.className = 'rf-start-hint';
      el.setAttribute('data-rf-own', 'player-extras');
      el.setAttribute('aria-hidden', 'true');
      var box = document.createElement('span');
      box.className = 'rf-sh-txt';
      var main = document.createElement('span');
      main.textContent = 'Toque para assistir';
      var sub = document.createElement('small');
      sub.textContent = 'Dublado · 1 toque';
      box.appendChild(main);
      box.appendChild(sub);
      el.appendChild(box);
      screen.appendChild(el);
    }
    var key = currentHintKey();
    if (hintHidden === key) { el.classList.add('is-hidden'); return; }
    el.classList.remove('is-hidden');
    if (hintKey !== key) {
      hintKey = key;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(hideStartHint, 30000);
    }
  }

  /* ----------------------------------------- bloqueio de anúncios do player RedeFlix */

  // O player-popunder.js do embed RedeFlix guarda um "orçamento" de anúncio na
  // própria página e aceita { rfAdBudget:'state', used:true } vindo da janela que
  // o incorpora. Marcando o orçamento como usado antes do player-shell carregar,
  // a camada de anúncio (popunder + desvio do primeiro toque) nem é criada.
  var adTicker = 0;

  function blockRedeFlixAds() {
    var m = player.modal;
    if (!m) { stopAdTicker(); return; }
    var frames = m.querySelectorAll('iframe');
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      var src = f.getAttribute('src') || '';
      if (src.indexOf('redeflixapi.autos/') === -1) continue;
      try { if (f.contentWindow) f.contentWindow.postMessage({ rfAdBudget: 'state', used: true }, '*'); } catch (e) {}
    }
  }

  function startAdTicker() {
    if (adTicker) return;
    adTicker = setInterval(blockRedeFlixAds, 25);
    blockRedeFlixAds();
  }

  function stopAdTicker() {
    if (!adTicker) return;
    clearInterval(adTicker);
    adTicker = 0;
  }

  function provBtn(value, label, sub, active, off) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rf-prov-btn' + (active ? ' is-active' : '') + (off ? ' is-off' : '');
    b.setAttribute('data-rf-prov', value);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
    b.appendChild(document.createTextNode(label));
    if (sub) {
      var sp = document.createElement('span');
      sp.className = 'rf-prov-sub';
      sp.textContent = sub;
      b.appendChild(sp);
    }
    if (off) b.title = 'Indisponível para este título no catálogo RedeFlix';
    b.addEventListener('click', function () { setProvider(value, true); });
    return b;
  }

  function fillBar(bar) {
    var p = player;
    var item = p.item;
    if (!item) return;
    bar.textContent = '';
    var avail = redeflixHas(item, p.ep);
    var seasons = item.type === 'tv' && idxState === 'ready' ? seasonsMap(item) : null;

    var grp = document.createElement('div');
    grp.className = 'rf-prov';
    grp.setAttribute('role', 'group');
    grp.setAttribute('aria-label', 'Escolher player');
    grp.appendChild(provBtn('redeflix', 'RedeFlix', '', p.provider === 'redeflix', idxState === 'ready' && !avail));
    grp.appendChild(provBtn('super', 'SuperEmbed', 'secundário', p.provider === 'super', false));
    bar.appendChild(grp);

    var noteTxt = '';
    if (idxState === 'idle' || idxState === 'loading') noteTxt = 'Verificando disponibilidade no RedeFlix…';
    else if (p.provider === 'redeflix') {
      noteTxt = item.type === 'tv'
        ? 'No player RedeFlix, toque no botão ▶ para iniciar o episódio.'
        : 'No player RedeFlix, toque no botão ▶ para iniciar o filme.';
    } else if (p.provider === 'super') {
      noteTxt = avail
        ? 'SuperEmbed (player secundário) selecionado.'
        : (idxState === 'error'
          ? 'Catálogo RedeFlix indisponível para conferência — usando o SuperEmbed (player secundário).'
          : 'Fora do catálogo do player RedeFlix — usando o SuperEmbed (player secundário).');
      if (item.type === 'tv' && !seasons) noteTxt += ' Troque de episódio pelos controles do próprio SuperEmbed.';
    }
    var note = document.createElement('span');
    note.className = 'rf-prov-note';
    note.setAttribute('role', 'status');
    note.textContent = noteTxt;
    if (p.provider === 'redeflix' && idxState === 'ready') note.setAttribute('data-rf-hint', '1');
    bar.appendChild(note);

    if (item.type === 'tv' && seasons) {
      var sl = seasonsList(seasons);
      if (sl.length) {
        var curS = p.ep && p.ep.season != null ? Number(p.ep.season) : sl[0];
        if (sl.indexOf(curS) === -1) curS = sl[0];
        var eps = episodesOf(seasons, curS) || [];
        var nav = document.createElement('div');
        nav.className = 'rf-ep-nav';

        var sSel = document.createElement('select');
        sSel.className = 'rf-ep-select';
        sSel.setAttribute('aria-label', 'Temporada');
        sSel.title = 'Temporada';
        sSel.setAttribute('data-rf-season', '1');
        for (var i = 0; i < sl.length; i++) {
          var o = document.createElement('option');
          o.value = String(sl[i]);
          o.textContent = 'Temp. ' + sl[i] + ' (' + ((episodesOf(seasons, sl[i]) || []).length) + ')';
          if (sl[i] === curS) o.selected = true;
          sSel.appendChild(o);
        }
        sSel.addEventListener('change', function () {
          var list = episodesOf(seasons, Number(sSel.value)) || [];
          if (list.length) goEpisode(Number(sSel.value), list[0]);
        });

        var eSel = document.createElement('select');
        eSel.className = 'rf-ep-select';
        eSel.setAttribute('aria-label', 'Episódio');
        eSel.title = 'Episódio';
        eSel.setAttribute('data-rf-episode', '1');
        for (var j = 0; j < eps.length; j++) {
          var oe = document.createElement('option');
          oe.value = String(eps[j]);
          oe.textContent = 'Ep. ' + eps[j];
          if (p.ep && Number(p.ep.season) === curS && Number(p.ep.episode) === eps[j]) oe.selected = true;
          eSel.appendChild(oe);
        }
        eSel.addEventListener('change', function () { goEpisode(curS, Number(eSel.value)); });

        var flat = [];
        for (var a = 0; a < sl.length; a++) {
          var seps = episodesOf(seasons, sl[a]) || [];
          for (var b = 0; b < seps.length; b++) flat.push([sl[a], seps[b]]);
        }
        var curIdx = -1;
        if (p.ep) {
          for (var k = 0; k < flat.length; k++) {
            if (flat[k][0] === Number(p.ep.season) && flat[k][1] === Number(p.ep.episode)) { curIdx = k; break; }
          }
        }
        var prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'rf-ep-step';
        prev.textContent = '‹';
        prev.title = 'Episódio anterior';
        prev.setAttribute('aria-label', 'Episódio anterior');
        prev.disabled = curIdx <= 0;
        prev.addEventListener('click', function () {
          if (curIdx > 0) goEpisode(flat[curIdx - 1][0], flat[curIdx - 1][1]);
        });
        var next = document.createElement('button');
        next.type = 'button';
        next.className = 'rf-ep-step';
        next.textContent = '›';
        next.title = 'Próximo episódio';
        next.setAttribute('aria-label', 'Próximo episódio');
        next.disabled = curIdx < 0 || curIdx >= flat.length - 1;
        next.addEventListener('click', function () {
          if (curIdx >= 0 && curIdx < flat.length - 1) goEpisode(flat[curIdx + 1][0], flat[curIdx + 1][1]);
        });

        nav.appendChild(sSel);
        nav.appendChild(eSel);
        nav.appendChild(prev);
        nav.appendChild(next);
        bar.appendChild(nav);
      }
    }
  }

  function syncPlayer() {
    var modal = document.querySelector('.modal.player-modal');
    if (!modal) {
      if (player.modal) {
        player.modal = null; player.item = null; player.ep = null; player.sig = ''; player.provider = null; player.url = null; player.bar = null;
        resetStartHint();
        stopAdTicker();
      }
      return;
    }
    var emit = modal.querySelector('.embed-cinema');
    if (!emit) return;
    var title = String(((emit.querySelector('.embed-heading h2') || {}).textContent || '')).trim();
    var labEl = emit.querySelector('.embed-episode-label');
    var lab = labEl ? String(labEl.textContent || '') : '';
    var sig = title + '|' + lab;

    if (player.modal !== modal || player.sig !== sig) {
      var props = readPlayer(emit, title);
      if (!props) return;
      var item = props.item;
      var m = /T(\d+)\s*E(\d+)/.exec(lab);
      var ep = null;
      if (item.type === 'tv') {
        if (m) ep = { season: Number(m[1]), episode: Number(m[2]), name: (props.episode && props.episode.name) || '' };
        else if (props.episode) ep = props.episode;
      }
      player.modal = modal;
      player.item = item;
      player.ep = ep;
      player.sig = sig;
      player.provider = null;
      player.url = null;
      player.bar = null;
      resetStartHint();

      var decide = function () {
        if (player.modal !== modal || player.sig !== sig) return;
        var want;
        if (pref === 'super') want = 'super';
        else if (pref === 'redeflix') want = 'redeflix';
        else want = redeflixHas(player.item, player.ep) ? 'redeflix' : 'super';
        setProvider(want, false);
      };
      if (idxState === 'ready') {
        decide();
      } else {
        // enquanto o índice não chega (ou se falhar), decide depois; por ora mantém o RedeFlix do app
        setProvider(pref === 'super' ? 'super' : 'redeflix', false);
        whenIndex(function () {
          if (player.modal === modal && player.sig === sig) decide();
        });
      }
    }

    ensureBar(emit);
    if (player.provider && player.url) {
      var ifr = emit.querySelector('.embed-screen iframe');
      if (ifr && ifr.getAttribute('src') !== player.url) {
        try { ifr.setAttribute('src', player.url); } catch (e) {}
      }
      applyAux(emit);
    }
  }

  /* ------------------------------------------------------------- lifecycle */

  function sync() {
    try { syncDetails(); } catch (e) {}
    try { syncPlayer(); } catch (e2) {}
  }

  var timer = 0;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () {
      timer = 0;
      sync();
    }, 50);
  }

  function start() {
    injectCss();
    // clicar dentro do iframe tira o foco da janela: some o aviso de "toque em Dublado"
    window.addEventListener('blur', function () {
      if (!player.modal) return;
      var el = player.modal.querySelector('.embed-screen > .rf-start-hint');
      if (el && !el.classList.contains('is-hidden')) hideStartHint();
    });
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (!t || String(t.tagName || '').toUpperCase() !== 'IFRAME' || !player.modal) return;
      var el = player.modal.querySelector('.embed-screen > .rf-start-hint');
      if (el && !el.classList.contains('is-hidden')) hideStartHint();
    }, true);
    try {
      var mo = new MutationObserver(function () { schedule(); });
      mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    } catch (e) {}
    if (idxState === 'idle') loadIndex();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
