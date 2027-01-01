/* Cache-buster for legacy Safari: the full compatibility implementation is
 * served from the active Cloudflare Pages deployment when GitHub Pages still
 * has the previous v1 asset cached. */
(function () {
  'use strict';
  var script = document.createElement('script');
  script.src = 'https://ziezo-stream.pages.dev/stream/assets/legacy-ipad-v1.js?v=2';
  script.async = false;
  document.getElementsByTagName('body')[0].appendChild(script);
}());
