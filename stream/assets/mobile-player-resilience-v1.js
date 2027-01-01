/* ZIEZO Stream · compatibilidade mobile do catálogo e player
 * Mantém o layout existente e corrige os casos em que o Safari/Chrome
 * deixam a página presa sem rolagem ou cortam o iframe em tela cheia.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__ZIEZO_MOBILE_RESILIENCE__) return;
  window.__ZIEZO_MOBILE_RESILIENCE__ = true;

  var style = document.createElement('style');
  style.id = 'ziezo-mobile-resilience-v1';
  style.textContent = [
    'html{min-height:100%;overflow-y:auto}',
    'body{min-height:100dvh}',
    'body:not(.player-fullscreen){overflow-y:auto}',
    'main,#root{min-height:100dvh}',
    '.embed-cinema{touch-action:pan-y}',
    '@media(max-width:700px){',
      '.cinema{min-height:100dvh;overflow-x:hidden!important;overflow-y:visible!important}',
      '.browse-page,.provider-catalog,.tmdb-browser{min-height:100dvh;padding-bottom:env(safe-area-inset-bottom)}',
      '.modal-shade{align-items:flex-start!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}',
      '.modal,.modal.modal-wide,.modal.player-modal{max-height:calc(100dvh - 20px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}',
      '.modal.player-modal{width:100vw!important;max-width:100vw!important;border-radius:0!important}',
      '.modal.player-modal .embed-cinema{min-height:100dvh!important;border-radius:0!important}',
      '.modal.player-modal .embed-screen{max-height:none!important}',
      '.embed-cinema[data-ziezo-mobile-fullscreen="1"]{inset:0!important;width:100vw!important;height:100dvh!important}',
      '.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen{height:100dvh!important;max-height:none!important}',
      '.embed-cinema[data-ziezo-mobile-fullscreen="1"] .embed-screen iframe{height:100%!important;min-height:0!important}',
      '.embed-cinema:fullscreen,.embed-cinema:-webkit-full-screen{width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;padding:0!important;margin:0!important;border:0!important}',
      '.embed-cinema:fullscreen .embed-screen,.embed-cinema:-webkit-full-screen .embed-screen{height:100dvh!important;max-height:none!important;aspect-ratio:auto!important}',
      '.embed-cinema:fullscreen .embed-screen iframe,.embed-cinema:-webkit-full-screen .embed-screen iframe{width:100%!important;height:100%!important;min-height:0!important}',
    '}'
  ].join('');
  (document.head || document.documentElement).appendChild(style);

  function isPlayerFullscreen() {
    return !!document.querySelector('.embed-cinema[data-ziezo-mobile-fullscreen="1"]') ||
      !!document.fullscreenElement || document.body.classList.contains('player-fullscreen');
  }

  function repairFrames() {
    document.querySelectorAll('iframe.embed-video, .embed-cinema iframe').forEach(function (frame) {
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('webkitallowfullscreen', '');
      var allow = frame.getAttribute('allow') || '';
      ['autoplay', 'encrypted-media', 'picture-in-picture', 'fullscreen'].forEach(function (token) {
        if (allow.toLowerCase().indexOf(token) === -1) allow += (allow ? '; ' : '') + token;
      });
      frame.setAttribute('allow', allow);
      frame.style.maxWidth = '100%';
    });
  }

  function repairScroll() {
    var hasOverlay = !!document.querySelector('.modal-shade,.auth-overlay');
    if (!hasOverlay && !isPlayerFullscreen()) {
      if (document.body.style.overflow === 'hidden') document.body.style.overflow = '';
      if (document.documentElement.style.overflowY === 'hidden') document.documentElement.style.overflowY = 'auto';
    }
    repairFrames();
  }

  var catalogRetries = 0;
  var lastCatalogRetry = 0;
  function retryCatalogOnce() {
    if (catalogRetries >= 2 || Date.now() - lastCatalogRetry < 5000) return;
    var alert = document.querySelector('.provider-catalog [role="alert"]');
    var button = alert && alert.querySelector('button');
    if (!button || document.querySelector('.provider-catalog .title-card')) return;
    catalogRetries++;
    lastCatalogRetry = Date.now();
    window.setTimeout(function () {
      if (button.isConnected && !document.querySelector('.provider-catalog .title-card')) button.click();
    }, 900);
  }

  function ensureDonationNotice() {
    var info = document.querySelector('.rf-pix-info');
    if (!info || info.querySelector('.rf-pix-target')) return;
    var note = document.createElement('p');
    note.className = 'rf-pix-target';
    note.style.cssText = 'margin:0 0 14px;padding:11px 12px;border:1px solid rgba(218,190,131,.35);border-radius:10px;background:rgba(218,190,131,.08);color:#f3e4bd;font-size:13px;line-height:1.45';
    note.innerHTML = '<strong>Meta do player premium: R$ 100,00 · contribuição sugerida: R$ 5</strong><br>As contribuições são voluntárias e serão usadas para contratar um player premium sem anúncios e mais estável. Depois que a meta for atingida e o player for contratado, poderá ser iniciada uma mensalidade de R$ 5 para mantê-lo ativo. Até lá, o catálogo usa as fontes disponíveis; a reprodução depende do provedor.';
    var label = info.querySelector('.rf-pix-keylabel');
    info.insertBefore(note, label || info.firstChild);
  }

  function repair() {
    repairScroll();
    retryCatalogOnce();
    ensureDonationNotice();
  }

  // React changes the catalog tree frequently while images/providers load. A
  // direct MutationObserver callback plus a permanent interval made older
  // phones spend the whole frame budget rescanning the page, which looked like
  // a frozen screen. Coalesce all changes into one small pass instead.
  var repairScheduled = false;
  function scheduleRepair() {
    if (repairScheduled) return;
    repairScheduled = true;
    window.setTimeout(function () {
      repairScheduled = false;
      repair();
    }, 120);
  }

  document.addEventListener('DOMContentLoaded', scheduleRepair, { once: true });
  repair();
  new MutationObserver(scheduleRepair).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
