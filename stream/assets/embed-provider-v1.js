/* ZIEZO Stream · Embed principal + VidRift alternativo
 * Mantém o Embed protegido contra pop-ups e oferece um fallback VidRift.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  // O projeto agora usa somente ReDeFlix. Não inicialize o controlador legado
  // (WatchPlay/VidRift/RedeMuvi), que mantinha observers e selectors antigos.
  if (location.pathname.indexOf('/stream') === 0) {
    if (!document.querySelector('script[data-ziezo-redeflix-bootstrap]')) {
      var bootstrap = document.createElement('script');
      bootstrap.defer = true;
      bootstrap.dataset.ziezoRedeflixBootstrap = '1';
      bootstrap.src = '/stream/assets/redeflix-only-v1.js?v=1';
      document.head.appendChild(bootstrap);
    }
    return;
  }
  if (window.__ZIEZO_EMBED_PROVIDER__) return;
  window.__ZIEZO_EMBED_PROVIDER__ = true;

  var VIDRIFT_HOST = 'embed.vidrift.net';
  var REDEMUVI_HOSTS = ['embed.redemuvi.lat', 'embed.redemuviapi.lat'];
  var REDEFLIX_HOST = 'redeflixapi.my';
  var EMBED_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-presentation';
  var ALLOW = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  var fallback = null;

  function urlOf(value) {
    try { return new URL(String(value || ''), window.location.href); } catch (_) { return null; }
  }
  function id(value) { return /^\d+$/.test(String(value || '')) ? String(value) : ''; }
  function routes(raw) {
    var url = urlOf(raw);
    if (!url) return null;
    var parts = url.pathname.split('/').filter(Boolean);
    var type = '', tmdb = '', season = '', episode = '';
    if (url.hostname === VIDRIFT_HOST && parts[0] === 'embed') {
      type = parts[1] === 'tv' ? 'tv' : parts[1] === 'movie' ? 'movie' : '';
      tmdb = id(parts[2]); season = id(parts[3]); episode = id(parts[4]);
    } else if (REDEMUVI_HOSTS.indexOf(url.hostname.toLowerCase()) !== -1) {
      type = parts[0] === 'tv' ? 'tv' : parts[0] === 'movie' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (url.hostname.toLowerCase() === REDEFLIX_HOST) {
      type = parts[0] === 'serie' ? 'tv' : parts[0] === 'filme' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    } else if (/\.watchplay\.shop$/i.test(url.hostname)) {
      type = parts[0] === 'tvshow' ? 'tv' : parts[0] === 'movie' ? 'movie' : '';
      tmdb = id(parts[1]); season = id(parts[2]); episode = id(parts[3]);
    }
    if (!type || !tmdb) return null;
    var embed = 'https://v1.watchplay.shop/' + (type === 'tv' ? 'tvshow' : 'movie') + '/' + tmdb;
    var vidrift = 'https://' + VIDRIFT_HOST + '/embed/' + type + '/' + tmdb;
    var redemuvi = 'https://embed.redemuvi.lat/' + (type === 'tv' ? 'tv' : 'movie') + '/' + tmdb;
    var redeflix = 'https://' + REDEFLIX_HOST + '/' + (type === 'tv' ? 'serie' : 'filme') + '/' + tmdb;
    if (type === 'tv' && season && episode) {
      embed += '/' + season + '/' + episode;
      vidrift += '/' + season + '/' + episode;
      redemuvi += '/' + season + '/' + episode;
      redeflix += '/' + season + '/' + episode;
    }
    return { embed: embed, vidrift: vidrift, redemuvi: redemuvi, redeflix: redeflix };
  }
  function same(a, b) {
    var left = urlOf(a), right = urlOf(b);
    return !!left && !!right && left.href === right.href;
  }
  function setFrame(frame, provider, urls) {
    if (!frame || !urls || !urls[provider]) return;
    frame.setAttribute('allow', ALLOW);
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('webkitallowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    if (provider === 'vidrift') frame.removeAttribute('sandbox');
    else frame.setAttribute('sandbox', EMBED_SANDBOX);
    if (!same(frame.getAttribute('src'), urls[provider])) frame.setAttribute('src', urls[provider]);
  }
  function setActiveLabel(container, provider) {
    var label = container.querySelector('.player-source-lock');
    var names = { embed: 'Embed', vidrift: 'VidRift', redemuvi: 'RedeMuvi', redeflix: 'ReDeFlix' };
    var next = 'Fonte ativa · ' + (names[provider] || 'Embed');
    if (label && label.textContent !== next) label.textContent = next;
  }
  function addPicker(container, frame, urls) {
    var access = container.querySelector('.embed-access');
    if (!access) return;
    var provider = container.getAttribute('data-ziezo-provider') || 'embed';
    var picker = access.querySelector('.player-source-picker');
    if (!picker) {
      picker = document.createElement('label');
      picker.className = 'player-source-picker';
      picker.innerHTML = '<span>Fonte do player</span><select aria-label="Escolher fonte do player"><option value="embed">Embed · principal</option><option value="redeflix">ReDeFlix · alternativa</option><option value="redemuvi">RedeMuvi · alternativa</option><option value="vidrift">VidRift · alternativa</option></select>';
      access.insertBefore(picker, access.firstChild);
      var select = picker.querySelector('select');
      if (select) select.addEventListener('change', function () {
        var next = select.value === 'vidrift' ? 'vidrift' : select.value === 'redemuvi' ? 'redemuvi' : select.value === 'redeflix' ? 'redeflix' : 'embed';
        container.setAttribute('data-ziezo-provider', next);
        setActiveLabel(container, next);
        setFrame(frame, next, routes(frame.getAttribute('src')) || urls);
      });
    }
    var select = picker.querySelector('select');
    if (select && select.value !== provider) select.value = provider;
    setActiveLabel(container, provider);
  }
  function repair(container) {
    if (!container || !container.matches('.embed-cinema')) return;
    var frame = container.querySelector('iframe.embed-video, iframe[src*="vidrift"], iframe[src*="watchplay"], iframe[src*="redemuvi"], iframe[src*="redeflixapi"]');
    if (!frame) return;
    var urls = routes(frame.getAttribute('src') || frame.src);
    if (!urls) return;
    var provider = container.getAttribute('data-ziezo-provider') || 'embed';
    if (!container.hasAttribute('data-ziezo-provider')) container.setAttribute('data-ziezo-provider', provider);
    setFrame(frame, provider, urls);
    addPicker(container, frame, urls);
  }
  function clearFallback() {
    if (!fallback) return;
    var container = fallback.container;
    if (container && container.isConnected) container.removeAttribute('data-ziezo-mobile-fullscreen');
    document.body.style.overflow = fallback.overflow;
    fallback = null;
  }
  function enterFallback(container, button) {
    if (fallback && fallback.container === container) { clearFallback(); return; }
    clearFallback();
    fallback = { container: container, overflow: document.body.style.overflow };
    container.setAttribute('data-ziezo-mobile-fullscreen', '1');
    document.body.style.overflow = 'hidden';
    if (button) { button.setAttribute('aria-label', 'Sair da tela cheia'); button.setAttribute('title', 'Sair da tela cheia'); }
  }
  function toggleFullscreen(container, button) {
    if (fallback && fallback.container === container) { clearFallback(); return; }
    if (document.fullscreenElement === container) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
      return;
    }
    if (container.requestFullscreen) {
      try {
        var promise = container.requestFullscreen();
        if (promise && typeof promise.catch === 'function') promise.catch(function () { enterFallback(container, button); });
        return;
      } catch (_) {}
    }
    enterFallback(container, button);
  }
  var style = document.createElement('style');
  style.id = 'ziezo-embed-provider-v1';
  style.textContent = '.embed-cinema[data-ziezo-mobile-fullscreen="1"]{position:fixed!important;inset:0!important;z-index:10000!important;width:100vw!important;height:100dvh!important;min-height:0!important;border-radius:0!important;overflow:hidden!important;background:#000!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;aspect-ratio:auto!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen iframe{width:100%!important;height:100%!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-heading{position:absolute!important;z-index:4!important;inset:0 0 auto!important;padding:calc(12px + env(safe-area-inset-top)) 16px 12px!important;background:linear-gradient(#050705e8,transparent)!important;pointer-events:none!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-tools{pointer-events:auto!important}.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-access,.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-controls,.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-notes,.embed-cinema[data-ziezo-mobile-fullscreen="1"] .mobile-player-help{display:none!important}.embed-access .player-source-picker{display:flex;align-items:center;gap:8px;font-size:12px;color:#d9ebbf}.embed-access .player-source-picker select{background:#080b07;color:#e7efdc;border:1px solid #414e35;border-radius:7px;padding:10px;font-size:12px}@media(max-width:650px){.embed-access .player-source-picker{width:100%;justify-content:center}.embed-access .player-source-picker select{flex:1;min-width:0}}';
  document.head.appendChild(style);
  var observer = new MutationObserver(function () {
    document.querySelectorAll('.embed-cinema').forEach(repair);
    if (fallback && !fallback.container.isConnected) clearFallback();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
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
  document.querySelectorAll('.embed-cinema').forEach(repair);
})();

// O bundle legado ainda é carregado pelo HTML; encadeamos o modo exclusivo
// para remover imediatamente qualquer seletor antigo e fixar a ReDeFlix.
(function () {
  var script = document.createElement('script');
  script.defer = true;
  script.src = '/stream/assets/redeflix-only-v1.js?v=1';
  document.head.appendChild(script);
})();
