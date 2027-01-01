/* ZIEZO Stream · ReDeFlix padrão, com WatchPlay apenas para títulos ausentes. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__ZIEZO_REDEFLIX_ONLY__) return;
  window.__ZIEZO_REDEFLIX_ONLY__ = true;
  // The previous safety-net script watches every iframe and deletes the
  // official ReDeFlix URL as soon as this controller rewrites it. Stop that
  // legacy observer before installing the ReDeFlix-only observer below.
  try {
    if (window.ZiezoRedeFlix && typeof window.ZiezoRedeFlix.destroy === 'function') {
      window.ZiezoRedeFlix.destroy();
    }
  } catch (_) {}

  var iosStyle = document.createElement('link');
  iosStyle.rel = 'stylesheet';
  iosStyle.href = '/stream/assets/ios-layout-v1.css?v=1';
  document.head.appendChild(iosStyle);

  var HOST = 'redeflixapi.autos';
  // ReDeFlix does not currently expose the newly released Harry Potter
  // series (TMDB 224377). Keep ReDeFlix as the default and use the working
  // WatchPlay routes are used only for titles that ReDeFlix does not expose.
  var CONTINGENCY_TV = {
    '224377': 'https://v2.watchplay.shop/tvshow/', // Harry Potter (2026)
    '336108': 'https://v2.watchplay.shop/tvshow/', // Rauls (2026)
    '259909': 'https://v1.watchplay.shop/tvshow/'  // Dexter: Ressurreição (dublado)
  };
  var CONTINGENCY_MOVIE = {
    '1003596': 'https://v2.watchplay.shop/movie/' // Vingadores: Doutor Destino (dublado)
  };
  var fallback = null;

  function url(value) { try { return new URL(String(value || ''), location.href); } catch (_) { return null; } }
  function id(value) { return /^\d+$/.test(String(value || '')) ? String(value) : ''; }
  function route(raw) {
    var current = url(raw);
    if (!current) return null;
    var parts = current.pathname.split('/').filter(Boolean);
    var type = '', tmdb = '', season = '', episode = '';
    if (current.hostname.toLowerCase() === HOST) {
      type = parts[0] === 'serie' ? 'tv' : parts[0] === 'filme' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'filme' || parts[0] === 'serie') {
      // MyEmbed / bundles legados já usam a mesma convenção da ReDeFlix.
      type = parts[0] === 'serie' ? 'tv' : 'movie';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'movie' || parts[0] === 'tvshow') {
      type = parts[0] === 'tvshow' ? 'tv' : 'movie';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'embed' && (parts[1] === 'movie' || parts[1] === 'tv')) {
      type = parts[1] === 'tv' ? 'tv' : 'movie';
      tmdb = id(parts[2]); season = id(parts[3]); episode = id(parts[4]);
    }
    if (!type || !tmdb) return null;
    var target = 'https://' + HOST + '/' + (type === 'tv' ? 'serie' : 'filme') + '/' + tmdb;
    if (type === 'tv' && season && episode) target += '/' + season + '/' + episode;
    return target;
  }
  function contingencyRoute(raw) {
    var current = url(raw);
    if (!current) return null;
    var parts = current.pathname.split('/').filter(Boolean);
    var type = '', tmdb = '', season = '', episode = '';
    if (current.hostname.toLowerCase() === HOST) {
      type = parts[0] === 'serie' ? 'tv' : parts[0] === 'filme' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'serie' || parts[0] === 'tvshow') {
      type = 'tv'; tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'filme' || parts[0] === 'movie') {
      type = 'movie'; tmdb = id(parts[1]);
    } else if (parts[0] === 'embed' && parts[1] === 'movie') {
      type = 'movie'; tmdb = id(parts[2]);
    }
    if (type === 'tv' && tmdb && season && episode && CONTINGENCY_TV[tmdb]) {
      return CONTINGENCY_TV[tmdb] + tmdb + '/' + season + '/' + episode;
    }
    if (type === 'movie' && tmdb && CONTINGENCY_MOVIE[tmdb]) return CONTINGENCY_MOVIE[tmdb] + tmdb;
    return null;
  }
  function same(a, b) { var x = url(a), y = url(b); return !!x && !!y && x.href === y.href; }
  function mediaInfo(raw) {
    var current = url(raw);
    if (!current) return null;
    var parts = current.pathname.split('/').filter(Boolean);
    var type = '', tmdb = '', season = '', episode = '';
    if (current.hostname.toLowerCase() === HOST) {
      type = parts[0] === 'serie' ? 'tv' : parts[0] === 'filme' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'serie' || parts[0] === 'tvshow') {
      type = 'tv'; tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (parts[0] === 'filme' || parts[0] === 'movie') {
      type = 'movie'; tmdb = id(parts[1]);
    } else if (parts[0] === 'embed' && (parts[1] === 'movie' || parts[1] === 'tv')) {
      type = parts[1] === 'tv' ? 'tv' : 'movie'; tmdb = id(parts[2]); season = id(parts[3]); episode = id(parts[4]);
    }
    return type && tmdb ? { type: type, tmdb: tmdb, season: season, episode: episode } : null;
  }
  function mobileFallbackCandidates(raw) {
    var info = mediaInfo(raw);
    if (!info) return [];
    var path = info.type === 'tv' ? 'tvshow/' + info.tmdb + (info.season && info.episode ? '/' + info.season + '/' + info.episode : '') : 'movie/' + info.tmdb;
    var candidates = ['https://v2.watchplay.shop/' + path, 'https://v1.watchplay.shop/' + path];
    var redef = route(raw);
    if (redef) candidates.push(redef);
    var out = [];
    candidates.forEach(function (candidate) { if (!same(candidate, raw) && out.indexOf(candidate) === -1) out.push(candidate); });
    return out;
  }
  function isMobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''); }
  function installMobileFallback(container, frame, raw) {
    if (!isMobile()) return;
    var candidates = mobileFallbackCandidates(raw);
    if (!candidates.length) return;
    var access = container.querySelector('.embed-access');
    if (!access) return;
    var button = access.querySelector('.rf-mobile-fallback');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary rf-mobile-fallback';
      button.setAttribute('data-rf-keep', '1');
      access.appendChild(button);
    }
    var index = Number(frame.getAttribute('data-rf-fallback-index') || 0);
    button.textContent = index ? 'Tentar outra fonte (' + (index + 1) + ')' : 'Tentar outra fonte';
    var tryNext = function () {
      if (index >= candidates.length) { button.textContent = 'Fontes alternativas indisponíveis'; button.disabled = true; return; }
      var next = candidates[index++];
      frame.setAttribute('data-rf-fallback-index', String(index));
      button.disabled = true;
      button.textContent = 'Carregando outra fonte…';
      frame.setAttribute('src', next);
      window.setTimeout(function () { button.disabled = false; button.textContent = index < candidates.length ? 'Tentar outra fonte (' + (index + 1) + ')' : 'Tentar a última fonte'; }, 1200);
    };
    button.onclick = tryNext;
    if (!frame.__ziezoFallbackBound) {
      frame.__ziezoFallbackBound = true;
      frame.addEventListener('error', tryNext);
    }
  }
  function vidriftMovie(raw) {
    var current = url(raw);
    if (!current) return false;
    var parts = current.pathname.split('/').filter(Boolean);
    for (var i = 0; i < parts.length; i += 1) {
      if (parts[i] === '18785' && i > 0 && (parts[i - 1] === 'filme' || parts[i - 1] === 'movie')) return parts[i];
    }
    return '';
  }
  function fixedSource(access, label) {
    if (!access) return;
    var node = access.querySelector('.rf-player-source-fixed');
    if (!node) {
      node = document.createElement('div');
      node.className = 'rf-player-source-fixed';
      node.setAttribute('data-rf-keep', '1');
      node.setAttribute('role', 'status');
      access.insertBefore(node, access.firstChild);
    }
    label = label || 'Player ReDeFlix · fonte única';
    if (node.textContent !== label) node.textContent = label;
  }
  function clean(container) {
    container.querySelectorAll('select[aria-label="Escolher fonte do player"], select[aria-label="Escolher player"], .player-source-picker, .mobile-player-help, .embed-access .secondary, .embed-access a[target="_blank"], .embed-access .player-lock-note').forEach(function (node) {
      var label = node.matches('select') ? node.closest('label') : null;
      (label || node).remove();
    });
  }
  var repairCache = new WeakMap();
  function repair(container) {
    if (!container || !container.matches('.embed-cinema')) return;
    var frame = container.querySelector('iframe.embed-video, iframe');
    if (!frame) return;
    var raw = frame.getAttribute('src') || frame.src;
    var contingency = contingencyRoute(raw);
    var vidriftId = vidriftMovie(raw);
    var useVidRift = Boolean(vidriftId);
    var target = useVidRift ? 'https://embed.vidrift.net/embed/movie/' + vidriftId : (contingency || route(raw));
    if (!target) return;
    var signature = raw + '|' + target;
    var previous = repairCache.get(container);
    if (previous && previous.frame === frame && previous.signature === signature && container.querySelector('.rf-player-source-fixed')) return;
    repairCache.set(container, { frame: frame, signature: signature });
    var provider = useVidRift ? 'vidrift' : (contingency ? 'watchplay' : 'redeflix');
    var providerName = useVidRift ? 'VidRift' : (contingency ? 'WatchPlay' : 'ReDeFlix');
    container.setAttribute('data-ziezo-provider', provider);
    frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('webkitallowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.removeAttribute('sandbox');
    if (!same(frame.getAttribute('src'), target)) frame.setAttribute('src', target);
    var lock = container.querySelector('.player-source-lock');
    if (lock && lock.textContent !== 'Fonte ativa · ' + providerName) lock.textContent = 'Fonte ativa · ' + providerName;
    var brand = container.querySelector('.player-protection');
    if (brand && brand.textContent !== 'Player · ' + providerName) brand.textContent = 'Player · ' + providerName;
    var eyebrow = container.querySelector('.embed-heading .eyebrow');
    var eyebrowText = 'PLAYER ZIEZO · ' + providerName.toUpperCase();
    if (eyebrow && eyebrow.textContent !== eyebrowText) eyebrow.textContent = eyebrowText;
    container.querySelectorAll('.embed-notes p').forEach(function (note) {
      if (/VidRift|RedeMuvi|sem sandbox/i.test(note.textContent || '')) {
        note.textContent = useVidRift ? 'VidRift foi selecionado para este título porque a fonte padrão não iniciou. Vídeo, áudio e legendas dependem do provedor.' : (contingency ? 'ReDeFlix não disponibilizou este título. WatchPlay foi usado como contingência.' : 'ReDeFlix carregado como fonte única. Vídeo, áudio e legendas dependem da disponibilidade do provedor.');
      }
    });
    clean(container);
    fixedSource(container.querySelector('.embed-access'), useVidRift ? 'Player VidRift · recomendado para este título' : (contingency ? 'Player WatchPlay · contingência' : 'Player ReDeFlix · fonte única'));
    installMobileFallback(container, frame, raw);
  }
  function clearFallback() {
    if (!fallback) return;
    if (fallback.container && fallback.container.isConnected) fallback.container.removeAttribute('data-ziezo-mobile-fullscreen');
    document.body.style.overflow = fallback.overflow;
    fallback = null;
  }
  function toggleFullscreen(container, button) {
    if (fallback && fallback.container === container) { clearFallback(); return; }
    if (document.fullscreenElement === container) { if (document.exitFullscreen) document.exitFullscreen().catch(function () {}); return; }
    if (container.requestFullscreen) {
      try { var result = container.requestFullscreen(); if (result && result.catch) result.catch(function () { fallbackMode(container, button); }); return; } catch (_) {}
    }
    fallbackMode(container, button);
  }
  function fallbackMode(container, button) {
    clearFallback();
    fallback = { container: container, overflow: document.body.style.overflow };
    container.setAttribute('data-ziezo-mobile-fullscreen', '1');
    document.body.style.overflow = 'hidden';
    if (button) { button.setAttribute('aria-label', 'Sair da tela cheia'); button.setAttribute('title', 'Sair da tela cheia'); }
  }

  var style = document.createElement('style');
  style.id = 'ziezo-redeflix-only-v1';
  style.textContent = '.rf-player-source-fixed{display:flex!important;align-items:center;justify-content:center;width:100%;min-height:42px;padding:10px 12px;border:1px solid rgba(218,190,131,.34);border-radius:10px;background:rgba(218,190,131,.08);color:#f3e4bd;font-size:13px;font-weight:800}.embed-cinema[data-ziezo-mobile-fullscreen="1"]{position:fixed!important;inset:0!important;z-index:10000!important;width:100vw!important;height:100dvh!important;min-height:0!important;border-radius:0!important;overflow:hidden!important;background:#000!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;aspect-ratio:auto!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen iframe{width:100%!important;height:100%!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-heading{position:absolute!important;z-index:4!important;inset:0 0 auto!important;padding:calc(12px + env(safe-area-inset-top)) 16px 12px!important;background:linear-gradient(#050705e8,transparent)!important;pointer-events:none!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-tools{pointer-events:auto!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-access,.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-controls,.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-notes{display:none!important}';
  document.head.appendChild(style);
  var repairScheduled = false;
  function scan() {
    repairScheduled = false;
    document.querySelectorAll('.embed-cinema').forEach(repair);
    if (fallback && !fallback.container.isConnected) clearFallback();
  }
  function scheduleScan() {
    if (repairScheduled) return;
    repairScheduled = true;
    window.setTimeout(scan, 100);
  }
  var observer = new MutationObserver(scheduleScan);
  // O player React é recriado ao trocar título/episódio; a fila evita que as
  // próprias limpezas do controlador disparem dezenas de varreduras seguidas.
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('load', function (event) {
    var frame = event.target;
    if (frame && frame.tagName === 'IFRAME') {
      var owner = frame.closest('.embed-cinema');
      if (owner) repair(owner);
    }
  }, true);
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var button = target.closest('.embed-cinema .embed-tools button[aria-label*="tela cheia" i]');
    if (!button) return;
    var container = button.closest('.embed-cinema');
    if (!container) return;
    event.preventDefault(); event.stopPropagation(); toggleFullscreen(container, button);
  }, true);
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && fallback) clearFallback(); });
  document.addEventListener('fullscreenchange', function () { if (document.fullscreenElement) clearFallback(); });
  scan();
})();
