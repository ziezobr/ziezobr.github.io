/* ZIEZO Stream · modo de compatibilidade para Safari antigo (iPad 4/iOS 10). */
(function () {
  'use strict';

  var script = document.createElement('script');
  var forced = /[?&]legacy=1(?:&|$)/.test(window.location.search || '');
  var supportsModules = 'noModule' in script;
  if (!forced && supportsModules) return;

  var root = document.getElementById('root');
  if (!root) return;
  if (forced) {
    var moduleScripts = document.getElementsByTagName('script');
    var moduleIndex;
    for (moduleIndex = 0; moduleIndex < moduleScripts.length; moduleIndex += 1) {
      if (moduleScripts[moduleIndex].type === 'module') moduleScripts[moduleIndex].type = 'text/plain';
    }
  }

  var featured = [
    { id: 224377, type: 'tv', title: 'Harry Potter', year: '2026', poster: 'https://image.tmdb.org/t/p/w500/zqhAvZvEQ51ocWegraztkwAEucN.jpg' },
    { id: 336108, type: 'tv', title: 'Rauls', year: '2026', poster: 'https://image.tmdb.org/t/p/w500/lZzdHFrZiExhcKGWLMOjQt3k5Nq.jpg' },
    { id: 1213997, type: 'movie', title: 'Criptofraude', year: '2024', poster: 'https://image.tmdb.org/t/p/w500/4zEoZ0V1oX5t8E0N6gQG2Wm4E8Y.jpg' },
    { id: 693134, type: 'movie', title: 'Duna: Parte Dois', year: '2024', poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg' },
    { id: 1399, type: 'tv', title: 'Game of Thrones', year: '2011', poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg' },
    { id: 94997, type: 'tv', title: 'A Casa do Dragão', year: '2022', poster: 'https://image.tmdb.org/t/p/w500/t9XkeE7HzOsdQcDDDapDY0rP6rS.jpg' }
  ];
  var items = featured.slice(0);
  var catalogLoaded = false;
  var catalogLoading = false;
  var playerHost = 'https://redeflixapi.autos';
  var fallback = { 224377: true, 336108: true };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function playerUrl(item) {
    if (item.type === 'tv' && fallback[item.id]) return 'https://v2.watchplay.shop/tvshow/' + item.id + '/1/1';
    return playerHost + '/' + (item.type === 'tv' ? 'serie' : 'filme') + '/' + item.id + (item.type === 'tv' ? '/1/1' : '');
  }
  function style() {
    var node = document.createElement('style');
    node.id = 'ziezo-legacy-ipad-style';
    node.textContent = '.legacy-app{min-height:100vh;background:#101012;color:#f5f2ec;font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;padding:20px;box-sizing:border-box}.legacy-wrap{max-width:980px;margin:0 auto}.legacy-brand{font-size:13px;letter-spacing:.16em;color:#f0c65b;font-weight:bold;text-transform:uppercase}.legacy-app h1{font-size:32px;line-height:1.1;margin:12px 0 8px}.legacy-note{color:#b8b4ae;font-size:14px;margin:0 0 18px}.legacy-search{width:100%;box-sizing:border-box;background:#1c1d20;color:#fff;border:1px solid #45464b;border-radius:9px;padding:14px;font-size:16px;-webkit-appearance:none}.legacy-status{color:#aaa;font-size:13px;min-height:20px;margin:12px 0}.legacy-grid{font-size:0;margin:0 -7px}.legacy-card{display:inline-block;vertical-align:top;width:calc(25% - 14px);margin:0 7px 18px;background:#191a1d;border:1px solid #303136;border-radius:10px;overflow:hidden;box-sizing:border-box}.legacy-card img{display:block;width:100%;height:220px;object-fit:cover;background:#25262a}.legacy-card-body{padding:10px}.legacy-card-title{font-size:15px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.legacy-card-meta{font-size:12px;color:#aaa;margin:4px 0 9px}.legacy-card button,.legacy-close{border:0;border-radius:7px;background:#f0c13b;color:#161616;font-weight:bold;padding:9px 10px;font-size:13px}.legacy-empty{padding:26px 0;color:#aaa;font-size:14px}.legacy-modal{position:fixed;z-index:9999;inset:0;background:#050506;overflow:auto}.legacy-modal-head{padding:12px 16px;background:#18191c;border-bottom:1px solid #34353a}.legacy-modal-head strong{font-size:15px}.legacy-close{float:right;background:#2a2b2e;color:#fff}.legacy-frame{display:block;width:100%;height:calc(100vh - 58px);height:calc(100dvh - 58px);border:0;background:#000}@media(max-width:760px){.legacy-card{width:calc(33.333% - 14px)}.legacy-card img{height:190px}}@media(max-width:520px){.legacy-app{padding:14px}.legacy-app h1{font-size:27px}.legacy-card{width:calc(50% - 14px)}.legacy-card img{height:210px}}';
    document.getElementsByTagName('head')[0].appendChild(node);
  }
  function showPlayer(item) {
    var modal = document.createElement('div');
    modal.className = 'legacy-modal';
    modal.innerHTML = '<div class="legacy-modal-head"><strong>' + esc(item.title) + '</strong><button class="legacy-close" type="button">Voltar ao catálogo</button></div><iframe class="legacy-frame" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="allowfullscreen" webkitallowfullscreen="webkitallowfullscreen" src="' + esc(playerUrl(item)) + '"></iframe>';
    modal.getElementsByTagName('button')[0].onclick = function () { if (modal.parentNode) modal.parentNode.removeChild(modal); };
    document.body.appendChild(modal);
  }
  function render(list, input) {
    var html = '';
    var i;
    for (i = 0; i < list.length && i < 40; i += 1) {
      var item = list[i];
      html += '<article class="legacy-card"><img src="' + esc(item.poster || '') + '" alt="' + esc(item.title) + '"><div class="legacy-card-body"><div class="legacy-card-title">' + esc(item.title) + '</div><div class="legacy-card-meta">' + esc(item.type === 'tv' ? 'Série' : 'Filme') + ' · ' + esc(item.year || '') + '</div><button type="button" data-legacy-index="' + i + '">Assistir</button></div></article>';
    }
    var grid = document.getElementById('legacy-grid');
    grid.innerHTML = html || '<div class="legacy-empty">Nenhum título encontrado.</div>';
    var buttons = grid.getElementsByTagName('button');
    for (i = 0; i < buttons.length; i += 1) {
      buttons[i].onclick = (function (entry) { return function () { showPlayer(entry); }; }(list[i]));
    }
    if (input) document.getElementById('legacy-status').innerHTML = list.length + ' título(s) encontrado(s).';
  }
  function search(value) {
    var query = String(value || '').toLowerCase();
    var list = [];
    var i;
    for (i = 0; i < items.length; i += 1) if (!query || String(items[i].title).toLowerCase().indexOf(query) !== -1) list.push(items[i]);
    render(list, true);
    if (query && !catalogLoaded && !catalogLoading) loadCatalog();
  }
  function loadCatalog() {
    catalogLoading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'catalog/embedmovies.json', true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      catalogLoading = false;
      if (xhr.status < 200 || xhr.status >= 300) return;
      try {
        var data = JSON.parse(xhr.responseText);
        var source = data.items || [];
        var next = [];
        var i;
        for (i = 0; i < source.length; i += 1) {
          var row = source[i];
          if (!row || !row[0] || !row[2]) continue;
          next.push({ id: Number(row[0]), type: row[1] === 'tv' ? 'tv' : 'movie', title: row[2], year: row[3] || '', poster: row[5] ? 'https://image.tmdb.org/t/p/w500' + row[5] : '' });
        }
        if (next.length) { items = next; catalogLoaded = true; search(document.getElementById('legacy-search').value); }
      } catch (e) {}
    };
    xhr.send(null);
  }
  style();
  function mount() {
    root.innerHTML = '<div class="legacy-app"><div class="legacy-wrap"><div class="legacy-brand">ZIEZO STREAM</div><h1>O que vamos assistir?</h1><p class="legacy-note">Modo compatibilidade para Safari antigo. O catálogo e os players continuam disponíveis.</p><input id="legacy-search" class="legacy-search" type="search" placeholder="Buscar filmes e séries" autocomplete="off"><div id="legacy-status" class="legacy-status">Selecione um título ou pesquise no catálogo.</div><div id="legacy-grid" class="legacy-grid"></div></div></div>';
    document.getElementById('legacy-search').onkeyup = function () { search(this.value); };
    document.getElementById('legacy-search').onchange = function () { search(this.value); };
    render(items, false);
  }
  mount();
  if (forced) window.setInterval(function () { if (!document.getElementById('legacy-search')) mount(); }, 250);
}());
