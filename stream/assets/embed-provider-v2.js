/* ZIEZO Stream · bootstrap do único player permitido: ReDeFlix.
 * O controlador legado foi removido para evitar observers, pop-ups e travamentos.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (location.pathname.indexOf('/stream') !== 0) return;
  if (document.querySelector('script[data-ziezo-redeflix-bootstrap]')) return;

  var bootstrap = document.createElement('script');
  bootstrap.defer = true;
  bootstrap.dataset.ziezoRedeflixBootstrap = '1';
  bootstrap.src = '/stream/assets/redeflix-only-v1.js?v=10';
  document.head.appendChild(bootstrap);
})();
