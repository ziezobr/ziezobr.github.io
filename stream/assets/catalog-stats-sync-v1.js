/* ZIEZO Stream · sincroniza os números do painel com o manifesto publicado. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__ZIEZO_CATALOG_STATS_SYNC__) return;
  window.__ZIEZO_CATALOG_STATS_SYNC__ = true;
  function number(entry) {
    if (!entry) return 0;
    return Number(entry.received || entry.recebido || entry.reported || entry.reportado || 0) || 0;
  }
  function sync(data) {
    if (!data) return;
    var counts = data.counts || data.contagens || {};
    var movies = number(counts.movie || counts.filme);
    var tv = number(counts.tv || counts.series || counts.serie);
    var anime = number(counts.anime);
    var dorama = number(counts.dorama);
    var total = Number(data.total || data.totalTitles || data.titulos || 0) || movies + tv + anime + dorama;
    var values = { movies: movies, series: tv + anime, doramas: dorama, total: total };
    Object.keys(values).forEach(function (key) {
      var el = document.querySelector('#rf-dashboard [data-rf-stat-value="' + key + '"]');
      if (el && values[key] > 0) el.textContent = values[key].toLocaleString('pt-BR');
    });
  }
  function load() {
    try {
      var url = new URL('catalog/manifest.json', new URL('.', window.location.href));
      url.searchParams.set('stats', '1');
      window.fetch(url.href, { cache: 'no-store', credentials: 'same-origin' })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(sync)
        .catch(function () {});
    } catch (_) {}
  }
  setTimeout(load, 700);
  setTimeout(load, 3500);
})();
