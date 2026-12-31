/*!
 * ZIEZO Stream · RedeFlix player safety net (redeflix-player-v1.js)
 * Camada defensiva carregada depois do bundle principal em todas as paginas:
 *  - Expoe window.ZiezoRedeFlix { filme, serie, canal, reel, isRedeFlixUrl, scan, destroy }
 *  - Remove iframes de players legados (WatchPlay/StreamBetter/EmbedMovies/EmbedTV/...)
 *  - Garante allow/allowfullscreen/webkitallowfullscreen/referrerpolicy/title nos iframes
 *    RedeFlix e remove sandbox (o RedeFlix recusa iframes em sandbox); loading do app e preservado
 *  - Remove controles legados de provedor em players/modais e reescreve textos residuais
 *  - Nao toca em iframes que nao sejam player (ads, YouTube, analytics), cards do catalogo,
 *    rodape ou rotulos "CATALOGO EMBEDMOVIES" fora do player
 * Debug: window.__RF_DEBUG = true · Parar: window.ZiezoRedeFlix.destroy()
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__RF_PLAYER_GUARD__) return;

  var RF_ORIGIN = 'https://embed.redemuvi.lat';
  var RF_FALLBACK_ORIGIN = 'https://embed.redemuviapi.lat';
  var EM_ORIGIN = 'https://myembed.shop';
  var EM_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-presentation';
  var RF_PARAMS = '?color=DABE83&noLink=1';
  var RF_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  var RF_ALLOW_TOKENS = ['accelerometer', 'autoplay', 'clipboard-write', 'encrypted-media', 'gyroscope', 'picture-in-picture', 'fullscreen'];
  var RF_REFERRER = 'strict-origin-when-cross-origin';
  var MAX_SAFE = 9007199254740991;
  var TAG = '[ZiezoPlayer]';

  function debug() {
    if (!window.__RF_DEBUG) return;
    try { var a = Array.prototype.slice.call(arguments); a.unshift(TAG); console.debug.apply(console, a); } catch (e) {}
  }

  /* 1. API publica de URLs RedeFlix (validacao estrita, erros em pt-BR) -- */
  function isIntInRange(v, min) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= min && v <= MAX_SAFE;
  }
  function filme(tmdbId) {
    if (!isIntInRange(tmdbId, 1)) throw new Error('Título inválido para o player.');
    return RF_ORIGIN + '/movie/' + tmdbId + RF_PARAMS;
  }
  function serie(tmdbId, season, episode) {
    if (!isIntInRange(tmdbId, 1)) throw new Error('Título inválido para o player.');
    if (!isIntInRange(season, 0) || !isIntInRange(episode, 1)) throw new Error('Episódio inválido.');
    return RF_ORIGIN + '/series/' + tmdbId + '/' + season + '/' + episode + RF_PARAMS;
  }
  var SLUG_RE = /^[a-z0-9-]+$/;
  function canal(slug) {
    if (typeof slug !== 'string' || !SLUG_RE.test(slug)) throw new Error('Canal inválido para o player.');
    return RF_ORIGIN + '/canal/' + slug;
  }
  var REEL_ID_RE = /^[A-Za-z0-9_-]+$/;
  function reel(id, episode) {
    if (!(isIntInRange(id, 1) || (typeof id === 'string' && REEL_ID_RE.test(id)))) throw new Error('Reel inválido para o player.');
    if (!isIntInRange(episode, 1)) throw new Error('Episódio inválido.');
    return RF_ORIGIN + '/reel/' + id + '/' + episode;
  }
  function parseUrl(raw) { try { return new URL(raw, location.href); } catch (e) { return null; } }
  function isRedeFlixUrl(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return false;
    var u = parseUrl(raw.trim());
    return !!(u && (u.origin === RF_ORIGIN || u.origin === RF_FALLBACK_ORIGIN) && /^\/(?:movie|series|serie|tv|filme)\/[^\/]+/.test(u.pathname));
  }
  function isEmbedMoviesUrl(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return false;
    var u = parseUrl(raw.trim());
    return !!(u && u.origin === EM_ORIGIN && /^\/(?:filme|serie|movie|series)\/[^\/]+/.test(u.pathname));
  }

  /* 2. Deteccao de players/URLs legadas ----------------------------------- */
  var LEGACY_HOST_RE = /(?:^|\.)(?:redeflixapi\.autos|streambetter\.(?:lat|xyz|me)|myembed\.biz|embedtv\.cc|reidosembeds\.online|vipcanais\.net|embedcanaisdetv\.com)$/i;
  var LEGACY_LABEL_RE = /(?:^|\.)(?:redeflixapi|streambetter|embedtv|myembed\.biz|reidosembeds|vipcanais|embedcanaisdetv)(?:[.-]|$)/i;
  var LEGACY_URL_RE = /(?:^|[\/@.:])(?:[a-z0-9-]+\.)*(?:redeflixapi\.autos|streambetter\.(?:lat|xyz|me)|myembed\.biz|embedtv\.cc|reidosembeds\.online|vipcanais\.net|embedcanaisdetv\.com)(?::\d+)?(?:[\/?#]|$)/i;
  var LEGACY_HINT_RE = /redeflixapi|streambetter|myembed\.biz|embedtv|reidosembeds|vipcanais|embedcanaisdetv/i;
  // WatchPlay is an active provider in the current player selector. Keep it
  // out of the legacy cleanup/rewrite rules so the safety net does not rename
  // or remove the visible WatchPlay option after React renders the modal.
  var PROVIDER_RE = /\b(?:redeflix|streambetter|playerflix|embedtv|reidosembeds|vipcanais|reidoscanais)\b/i;
  var PROVIDER_NAME_RE = /\b(?:redeflix|streambetter|playerflix|embedtv|reidosembeds|vipcanais|reidoscanais)\b/gi;
  var LEGACY_TEXT_URL_RE = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:redeflixapi\.autos|streambetter\.(?:lat|xyz|me)|myembed\.biz|embedtv\.cc|reidosembeds\.online|vipcanais\.net|embedcanaisdetv\.com)(?::\d+)?(?:\/[^\s"'<>)]*)?/gi;

  function isLegacyHost(host) {
    var h = String(host || '').toLowerCase();
    return !!h && (LEGACY_HOST_RE.test(h) || LEGACY_LABEL_RE.test(h));
  }
  function legacyHostOf(raw) {
    if (typeof raw !== 'string' || !LEGACY_HINT_RE.test(raw)) return '';
    var u = parseUrl(raw.trim());
    return u && isLegacyHost(u.hostname) ? u.hostname : '';
  }
  function isLegacyPlayerUrl(raw) {
    if (typeof raw !== 'string') return false;
    var s = raw.trim();
    if (!s || /^(?:about|javascript|data|blob|mailto|tel):/i.test(s)) return false;
    var u = parseUrl(s);
    return !!(u && isLegacyHost(u.hostname)) || LEGACY_URL_RE.test(s);
  }
  function toId(str) {
    if (typeof str !== 'string' || !/^\d+$/.test(str)) return 0;
    var n = Number(str);
    return isIntInRange(n, 1) ? n : 0;
  }
  // Converte uma URL legada em rota RedeFlix; retorna '' quando nao da para derivar.
  function deriveRedeFlixHref(raw) {
    if (typeof raw !== 'string') return '';
    var u = parseUrl(raw.trim());
    if (!u) return '';
    var parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return '';
    var head = parts[0].toLowerCase(), rest = parts;
    try {
      if (head === 'embed' || head === 'player') {
        rest = parts.slice(1);
        head = String(rest[0] || '').toLowerCase();
        if (rest.length < 2) return '';
      }
      if (head === 'movie' || head === 'filme' || head === 'filmes' || head === 'film') {
        var movieId = toId(rest[1]);
        return movieId ? filme(movieId) : '';
      }
      if (head === 'tvshow' || head === 'tv' || head === 'serie' || head === 'series') {
        if (!toId(rest[1]) || !/^\d+$/.test(String(rest[2] || '')) || !/^\d+$/.test(String(rest[3] || ''))) return '';
        return serie(toId(rest[1]), Number(rest[2]), Number(rest[3]));
      }
      if (head === 'canal' || head === 'channel' || head === 'canais') {
        var slug = String(rest[1] || '').toLowerCase();
        return SLUG_RE.test(slug) ? canal(slug) : '';
      }
      if ((head === 'reel' || head === 'reels') && REEL_ID_RE.test(String(rest[1] || '')) && toId(String(rest[2] || ''))) {
        return reel(String(rest[1]), toId(String(rest[2])));
      }
    } catch (e) {}
    return '';
  }

  /* 3. Limpeza de DOM (idempotente) --------------------------------------- */
  // Botoes/selects/links legados so sao removidos dentro destes contextos de player/modal.
  var PLAYER_CTX_LIST = ['.embed-cinema', '.embed-access', '.player-modal', '.modal', 'dialog', '[role="dialog"]', '.live-player', '.tv-player-help', '.live-playback-help'];
  var PLAYER_CTX = PLAYER_CTX_LIST.join(', ');
  // Cada item da lista recebe o descendente (concatenar " button" numa lista com virgulas nao funciona).
  function withinPlayer(inner) { return PLAYER_CTX_LIST.map(function (c) { return c + ' ' + inner; }).join(', '); }
  // Texto residual de provedores so e reescrito aqui; rotulos do catalogo ("CATALOGO EMBEDMOVIES") ficam intactos.
  var TEXT_CTX = '.embed-cinema, .embed-access, .embed-feedback, .player-modal, .live-player, .tv-player-help, .live-playback-help';
  var LEGACY_CONTROL_RE = /tentar\s+(?:outra\s+fonte|este\s+canal)|testar\s+watchplay|pop-?ups?|modo\s+protegido|provedor\s+de\s+tv/i;
  var LEGACY_NOTICE_RE = /pop-?ups?\s+(?:permitidos|bloqueados)|tentativas\s+de\s+sair\s+da\s+p[áa]gina|sa[íi]da\s+da\s+p[áa]gina\s+do\s+ziezo\s+e\s+downloads|escolha\s+uma\s+temporada\s+e\s+um\s+epis[óo]dio\s+para\s+usar\s+o/i;

  function normText(el) { return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim(); }
  function isAlive(el) { return !!(el && el.parentNode && document.documentElement && document.documentElement.contains(el)); }
  function removeNode(node, reason) {
    if (!node || !node.parentNode) return false;
    var sample = '';
    try { sample = normText(node).slice(0, 80); } catch (e) {}
    node.parentNode.removeChild(node);
    debug('removido:', reason, node.nodeName, sample);
    return true;
  }
  function purgeIframe(frame) {
    var src = frame.getAttribute('src') || frame.src || '';
    try { frame.setAttribute('src', 'about:blank'); } catch (e) {}
    removeNode(frame, 'iframe de player legado ' + src);
  }
  function deriveIframeTitle(frame) {
    var scope = frame.closest ? frame.closest('.embed-cinema, .player-modal, .modal, .live-player, dialog, [role="dialog"]') : null;
    var heading = scope ? scope.querySelector('h2, h3') : null;
    var name = heading ? normText(heading) : '';
    return name && name.length <= 140 ? 'Assistir ' + name : 'Player RedeMuvi';
  }

  var WARNED_SANDBOX = typeof WeakSet === 'function' ? new WeakSet() : null;

  function ensureIframeAttrs(frame, isEmbedMovies) {
    var changed = false;
    var allow = frame.getAttribute('allow') || '';
    if (!allow.trim()) {
      frame.setAttribute('allow', RF_ALLOW);
      changed = true;
    } else {
      var have = allow.toLowerCase().split(';').map(function (t) { return t.trim(); }).filter(Boolean);
      var missing = RF_ALLOW_TOKENS.filter(function (t) { return have.indexOf(t) < 0; });
      if (missing.length) { frame.setAttribute('allow', allow.replace(/;\s*$/, '').trim() + '; ' + missing.join('; ')); changed = true; }
    }
    if (!frame.hasAttribute('allowfullscreen')) {
      frame.setAttribute('allowfullscreen', '');
      try { frame.allowFullscreen = true; } catch (e) {}
      changed = true;
    }
    if (!frame.hasAttribute('webkitallowfullscreen')) { frame.setAttribute('webkitallowfullscreen', ''); changed = true; }
    if (frame.getAttribute('referrerpolicy') !== RF_REFERRER) { frame.setAttribute('referrerpolicy', RF_REFERRER); changed = true; }
    var title = (frame.getAttribute('title') || '').trim();
    if (!title) { frame.setAttribute('title', deriveIframeTitle(frame)); changed = true; }
    else if (title.search(PROVIDER_NAME_RE) >= 0 || title.search(LEGACY_TEXT_URL_RE) >= 0) { frame.setAttribute('title', rewriteProviderText(title)); changed = true; }
    if (isEmbedMovies) {
      // EmbedMovies: bloqueia pop-ups usando sandbox sem allow-popups
      if (frame.getAttribute('sandbox') !== EM_SANDBOX) {
        frame.setAttribute('sandbox', EM_SANDBOX);
        changed = true;
      }
    } else {
      // RedeMuvi: nao usar sandbox nem bloquear pop-ups/anuncios
      if (frame.hasAttribute('sandbox')) {
        frame.removeAttribute('sandbox');
        changed = true;
        debug('sandbox removido do iframe RedeMuvi', frame.getAttribute('src'));
      }
    }
    if (changed) debug('atributos garantidos no iframe', frame.getAttribute('src'));
  }

  function guardIframes() {
    var iframes = document.querySelectorAll('iframe'), i, frame, srcAttr, resolved;
    for (i = 0; i < iframes.length; i++) {
      frame = iframes[i];
      if (!frame || !frame.parentNode) continue;
      srcAttr = frame.getAttribute('src');
      if (srcAttr == null || srcAttr === '') continue;
      resolved = frame.src || srcAttr;
      if (isLegacyPlayerUrl(resolved) || isLegacyPlayerUrl(srcAttr)) { purgeIframe(frame); continue; }
      if (isEmbedMoviesUrl(resolved) || isEmbedMoviesUrl(srcAttr)) { ensureIframeAttrs(frame, true); continue; }
      if (isRedeFlixUrl(resolved) || isRedeFlixUrl(srcAttr)) ensureIframeAttrs(frame, false);
      // qualquer outro iframe (ads, YouTube, analytics) fica intocado
    }
  }

  function cleanProviderSelects() {
    var selects = document.querySelectorAll('select[aria-label="Escolher player"], select[aria-label="Escolher provedor de TV"], select[aria-label="Escolher provedor"]');
    var i, sel, wrap;
    for (i = 0; i < selects.length; i++) {
      sel = selects[i];
      if (!isAlive(sel)) continue;
      wrap = sel.closest ? sel.closest('label') : null;
      if (wrap && wrap.parentNode) removeNode(wrap, 'label+select de provedor legado');
      else removeNode(sel, 'select de provedor legado');
    }
  }

  function cleanPlayerControls() {
    var nodes = document.querySelectorAll(withinPlayer('button') + ', ' + withinPlayer('option') + ', ' + withinPlayer('[role="button"]'));
    var i, node, text, parentSel, label, popup, sib, sibText, after, guard;
    for (i = 0; i < nodes.length; i++) {
      node = nodes[i];
      if (!isAlive(node)) continue;
      text = normText(node);
      if (!text || (!LEGACY_CONTROL_RE.test(text) && !PROVIDER_RE.test(text))) continue;
      if (node.nodeName === 'OPTION') {
        parentSel = node.parentNode;
        removeNode(node, 'opcao de provedor legado');
        if (parentSel && parentSel.nodeName === 'SELECT' && parentSel.parentNode && !parentSel.options.length &&
            parentSel.closest && parentSel.closest(PLAYER_CTX)) {
          label = parentSel.closest('label');
          removeNode(label && label.parentNode ? label : parentSel, 'select vazio de provedor legado');
        }
        continue;
      }
      popup = /pop-?ups?|modo\s+protegido/i.test(text);
      sib = node.nextElementSibling;
      removeNode(node, 'controle de provedor legado');
      // remove o paragrafo/aviso de status imediatamente adjacente ao botao de pop-ups
      guard = 0;
      while (popup && sib && guard < 2) {
        sibText = normText(sib);
        if ((sib.nodeName === 'P' || sib.nodeName === 'SMALL' || sib.nodeName === 'SPAN') &&
            (sib.getAttribute('role') === 'status' || LEGACY_NOTICE_RE.test(sibText))) {
          after = sib.nextElementSibling;
          removeNode(sib, 'aviso de pop-ups adjacente');
          sib = after;
          guard++;
        } else break;
      }
    }
  }

  function cleanPlayerNotices() {
    var nodes = document.querySelectorAll(withinPlayer('p') + ', ' + withinPlayer('small') + ', ' + withinPlayer('span[role="status"]'));
    var i, node, text;
    for (i = 0; i < nodes.length; i++) {
      node = nodes[i];
      if (!isAlive(node)) continue;
      text = normText(node);
      if (text && LEGACY_NOTICE_RE.test(text)) removeNode(node, 'aviso legado de provedor');
    }
  }

  // Reescreve mencoes visiveis a provedores legados no texto do player.
  function rewriteProviderText(text) {
    if (typeof text !== 'string' || !text) return text;
    if (text.search(LEGACY_TEXT_URL_RE) < 0 && text.search(PROVIDER_NAME_RE) < 0) return text;
    var out = text.replace(LEGACY_TEXT_URL_RE, function (m) {
      var clean = m.replace(/[.,;:!?]+$/, '');
      var derived = deriveRedeFlixHref(clean);
      return derived ? derived + m.slice(clean.length) : 'embed.redemuvi.lat';
    });
    return out.replace(PROVIDER_NAME_RE, function (m) { return m === m.toUpperCase() ? 'REDEMUVI' : 'RedeMuvi'; });
  }

  function cleanPlayerText() {
    var roots = document.querySelectorAll(TEXT_CTX);
    var i, j, root, walker, node, nodes, parent, tag, text, replaced;
    var showText = window.NodeFilter ? window.NodeFilter.SHOW_TEXT : 4;
    for (i = 0; i < roots.length; i++) {
      root = roots[i];
      if (!isAlive(root)) continue;
      walker = document.createTreeWalker(root, showText, null, false);
      nodes = [];
      while ((node = walker.nextNode())) nodes.push(node);
      for (j = 0; j < nodes.length; j++) {
        node = nodes[j];
        parent = node.parentNode;
        if (!parent) continue;
        tag = parent.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'OPTION') continue;
        text = node.nodeValue;
        if (!text) continue;
        replaced = rewriteProviderText(text);
        if (replaced !== text) {
          node.nodeValue = replaced;
          debug('texto reescrito:', JSON.stringify(text.trim().slice(0, 70)), '->', JSON.stringify(replaced.trim().slice(0, 70)));
        }
      }
    }
  }

  function cleanLegacyLinks() {
    var links = document.querySelectorAll('a[href]'), i, a, href, host, next;
    for (i = 0; i < links.length; i++) {
      a = links[i];
      if (!isAlive(a)) continue;
      href = a.getAttribute('href');
      if (!href) continue;
      host = legacyHostOf(href);
      if (!host) continue;
      if (a.closest && a.closest(PLAYER_CTX)) { removeNode(a, 'link de player legado (' + host + ')'); continue; }
      // link orfao fora do player: reescreve para a rota RedeFlix ou remove o href.
      next = deriveRedeFlixHref(href);
      if (next) { a.setAttribute('href', next); debug('href legado reescrito:', href, '->', next); }
      else { a.removeAttribute('href'); debug('href legado neutralizado:', href); }
    }
  }

  var lastEmptyPlayer = null;
  function reportEmptyPlayer() {
    var player = document.querySelector('.player-modal, .embed-cinema, .live-player');
    if (!player) { lastEmptyPlayer = null; return; }
    if (player.querySelector('iframe')) { lastEmptyPlayer = null; return; }
    if (lastEmptyPlayer === player) return;
    lastEmptyPlayer = player;
    debug('player/modal aberto sem iframe apos a limpeza — nenhuma acao destrutiva tomada');
  }

  function run() {
    if (destroyed || running) return;
    running = true;
    try {
      guardIframes();
      cleanProviderSelects();
      cleanPlayerControls();
      cleanPlayerNotices();
      cleanPlayerText();
      cleanLegacyLinks();
      if (window.__RF_DEBUG) reportEmptyPlayer();
    } catch (err) {
      debug('erro na limpeza:', err && err.message ? err.message : err);
    } finally {
      running = false;
    }
  }

  /* 4. Agendamento (rAF + setTimeout), observacao e destroy --------------- */
  var scheduled = false, running = false, destroyed = false, rafId = 0, timerId = 0, observer = null;

  function schedule() {
    if (destroyed || scheduled) return;
    scheduled = true;
    var fired = false;
    var fire = function () {
      if (fired) return;
      fired = true;
      scheduled = false;
      if (rafId) { try { window.cancelAnimationFrame(rafId); } catch (e) {} rafId = 0; }
      if (timerId) { clearTimeout(timerId); timerId = 0; }
      run();
    };
    if (typeof window.requestAnimationFrame === 'function') rafId = window.requestAnimationFrame(fire);
    timerId = setTimeout(fire, 120); // garante execucao mesmo com aba oculta (rAF pausado)
  }

  function startObserver() {
    if (observer || typeof window.MutationObserver !== 'function' || !document.documentElement) return;
    observer = new window.MutationObserver(function () { schedule(); });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'href', 'sandbox']
    });
  }

  function boot() {
    if (destroyed) return;
    startObserver();
    run();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    scheduled = false;
    lastEmptyPlayer = null;
    if (observer) { try { observer.disconnect(); } catch (e) {} observer = null; }
    document.removeEventListener('DOMContentLoaded', boot);
    if (rafId) { try { window.cancelAnimationFrame(rafId); } catch (e) {} rafId = 0; }
    if (timerId) { clearTimeout(timerId); timerId = 0; }
    try { window.__RF_PLAYER_GUARD__ = false; } catch (e) {}
    debug('guard destruido');
  }

  /* 5. Bootstrap ----------------------------------------------------------- */
  window.ZiezoRedeFlix = {
    filme: filme, serie: serie, canal: canal, reel: reel, isRedeFlixUrl: isRedeFlixUrl,
    scan: function () { run(); }, destroy: destroy
  };
  try { window.__RF_PLAYER_GUARD__ = true; } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
    startObserver();
  } else {
    boot();
  }
})();
