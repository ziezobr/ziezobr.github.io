/* ZIEZO Stream · ReDeFlix e VidRift */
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
  var preferred = new Map();
  var fallback = null;

  function url(value) { try { return new URL(String(value || ''), location.href); } catch (_) { return null; } }
  function id(value) { return /^\d+$/.test(String(value || '')) ? String(value) : ''; }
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
  var repairCache = new WeakMap();
  function repair(container) {
    if (!container || !container.matches('.embed-cinema')) return;
    var frame = container.querySelector('iframe.embed-video, iframe');
    if (!frame) return;
    var raw = frame.getAttribute('src') || frame.src;
    var info = mediaInfo(raw);
    if (!info) return;
    var tv = info.type === 'tv';
    if (tv && (!info.season || !info.episode)) return;
    var key = info.type + '/' + info.tmdb;
    var suffix = info.tmdb + (tv ? '/' + info.season + '/' + info.episode : '');
    var sources = {
      ReDeFlix: 'https://' + HOST + (tv ? '/serie/' : '/filme/') + suffix,
      VidRift: 'https://embed.vidrift.net/embed/' + info.type + '/' + suffix
    };
    var special = tv ? ['224377','336108','259909'].includes(info.tmdb) : ['1003596','18785'].includes(info.tmdb);
    var providerName = preferred.get(key) || (special ? 'VidRift' : 'ReDeFlix');
    var target = sources[providerName];
    var access = container.querySelector('.embed-access');
    var previous = repairCache.get(container);
    if (previous && previous.frame === frame && previous.target === target && raw === target && access && access.querySelector('.rf-player-source-fixed')) return;
    repairCache.set(container, {frame: frame, target: target});
    container.setAttribute('data-ziezo-provider', providerName.toLowerCase());
    frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('webkitallowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    if (raw !== target) frame.setAttribute('src', target);
    var lock = container.querySelector('.player-source-lock');
    if (lock && lock.textContent !== 'Fonte ativa · ' + providerName) lock.textContent = 'Fonte ativa · ' + providerName;
    var brand = container.querySelector('.player-protection');
    if (brand && brand.textContent !== 'Player · ' + providerName) brand.textContent = 'Player · ' + providerName;
    var eyebrow = container.querySelector('.embed-heading .eyebrow');
    var eyebrowText = 'PLAYER ZIEZO · ' + providerName.toUpperCase();
    if (eyebrow && eyebrow.textContent !== eyebrowText) eyebrow.textContent = eyebrowText;
    if (!access) return;
    access.querySelectorAll('button.secondary').forEach(function (control) {
      if (/episódio|temporada/i.test(control.textContent)) control.setAttribute('data-rf-keep', '1');
    });
    access.querySelectorAll('.player-lock-note').forEach(function(node){ node.remove(); });
    var note = container.querySelector('.embed-notes p');
    if (note) note.textContent = 'Se o vídeo ficar em 0:00, tente a outra fonte. O áudio depende do provedor.';
    var button = access.querySelector('.rf-player-source-fixed');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'rf-player-source-fixed';
      access.prepend(button);
    }
    var other = providerName === 'VidRift' ? 'ReDeFlix' : 'VidRift';
    button.textContent = 'Trocar para ' + other;
    button.onclick = function () {
      preferred.set(key, other);
      repair(container);
    };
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
