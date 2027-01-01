/* ZIEZO Stream · modo de compatibilidade para Safari antigo (iPad 4/iOS 10). */
(function () {
  'use strict';

  var probe = document.createElement('script');
  var forced = /[?&]legacy=1(?:&|$)/.test(window.location.search || '');
  var supportsModules = 'noModule' in probe;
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
  var channels = [];
  var catalogLoaded = false;
  var catalogLoading = false;
  var channelsLoaded = false;
  var channelsLoading = false;
  var playerHost = 'https://redeflixapi.autos';
  var watchPlayFirst = { 224377: true, 336108: true };
  var activeView = 'all';
  var activeQuery = '';
  var sortMode = 'catalog';
  var visibleCount = 48;
  var saved = {};

  try { saved = JSON.parse(window.localStorage.getItem('ziezo-legacy-list') || '{}') || {}; } catch (e) { saved = {}; }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function label(type) {
    if (type === 'movie') return 'Filme';
    if (type === 'anime') return 'Anime';
    if (type === 'dorama') return 'Dorama';
    return 'Série';
  }
  function posterPath(path) {
    return path ? (String(path).indexOf('http') === 0 ? path : 'https://image.tmdb.org/t/p/w500' + path) : '';
  }
  function itemFromRow(row) {
    var type = row[1] === 'movie' || row[1] === 'tv' || row[1] === 'anime' || row[1] === 'dorama' ? row[1] : 'movie';
    return { id: Number(row[0]), type: type, title: row[2] || 'Sem título', year: row[3] || '', rating: Number(row[4] || 0), poster: posterPath(row[5]), backdrop: posterPath(row[6]) };
  }
  function playerUrl(item, season, episode, provider) {
    var isSeries = item.type !== 'movie';
    var source = provider || (watchPlayFirst[item.id] ? 'watchplay' : 'redeflix');
    if (source === 'vidrift') return 'https://embed.vidrift.net/embed/' + (isSeries ? 'tv' : 'movie') + '/' + item.id + (isSeries ? '/' + (season || 1) + '/' + (episode || 1) : '');
    if (source === 'watchplay') return 'https://v2.watchplay.shop/' + (isSeries ? 'tvshow' : 'movie') + '/' + item.id + (isSeries ? '/' + (season || 1) + '/' + (episode || 1) : '');
    return playerHost + '/' + (isSeries ? 'serie' : 'filme') + '/' + item.id + (isSeries ? '/' + (season || 1) + '/' + (episode || 1) : '');
  }
  function style() {
    var node = document.createElement('style');
    node.id = 'ziezo-legacy-ipad-style';
    node.textContent = '.legacy-app{min-height:100vh;background:#101012;color:#f5f2ec;font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;padding:0 16px 36px;box-sizing:border-box}.legacy-top{position:relative;background:#101012;padding:18px 0 12px;max-width:1180px;margin:0 auto}.legacy-brand{font-size:14px;letter-spacing:.16em;color:#f0c65b;font-weight:bold;text-transform:uppercase}.legacy-top small{display:block;color:#85858c;font-size:12px;margin-top:5px}.legacy-nav{max-width:1180px;margin:0 auto 18px;display:block;white-space:nowrap;overflow-x:auto;border-top:1px solid #292a2f;border-bottom:1px solid #292a2f;padding:9px 0;-webkit-overflow-scrolling:touch}.legacy-nav button,.legacy-action{display:inline-block;border:1px solid #35363b;background:#1a1b1f;color:#f5f2ec;border-radius:7px;padding:9px 12px;margin-right:7px;font-size:13px;white-space:nowrap}.legacy-nav button.active,.legacy-nav button:active,.legacy-action.primary{background:#f0c13b;color:#171717;border-color:#f0c13b}.legacy-wrap{max-width:1180px;margin:0 auto}.legacy-hero{padding:6px 0 14px}.legacy-app h1{font-size:34px;line-height:1.1;margin:8px 0}.legacy-note{color:#b8b4ae;font-size:14px;margin:0 0 14px}.legacy-stats{display:block;margin:0 -5px 16px;font-size:0}.legacy-stat{display:inline-block;vertical-align:top;width:calc(25% - 10px);margin:0 5px 8px;padding:12px 10px;box-sizing:border-box;background:#191a1d;border:1px solid #303136;border-radius:9px}.legacy-stat strong{display:block;color:#f0c13b;font-size:18px}.legacy-stat span{display:block;color:#a8a8ae;font-size:11px;margin-top:3px}.legacy-tools{border-top:1px solid #2a2b2f;border-bottom:1px solid #2a2b2f;padding:13px 0;margin-bottom:12px}.legacy-search{width:100%;box-sizing:border-box;background:#1c1d20;color:#fff;border:1px solid #45464b;border-radius:9px;padding:13px;font-size:16px;-webkit-appearance:none}.legacy-select{background:#1c1d20;color:#fff;border:1px solid #45464b;border-radius:7px;padding:10px;margin:10px 8px 0 0;font-size:13px}.legacy-status{color:#aaa;font-size:13px;min-height:20px;margin:10px 0}.legacy-grid{font-size:0;margin:0 -7px}.legacy-card{display:inline-block;vertical-align:top;width:calc(25% - 14px);margin:0 7px 18px;background:#191a1d;border:1px solid #303136;border-radius:10px;overflow:hidden;box-sizing:border-box}.legacy-card img{display:block;width:100%;height:220px;object-fit:cover;background:#25262a}.legacy-card-body{padding:10px}.legacy-card-title{font-size:15px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.legacy-card-meta{font-size:12px;color:#aaa;margin:4px 0 9px}.legacy-card button,.legacy-close,.legacy-episode-button{border:0;border-radius:7px;background:#f0c13b;color:#161616;font-weight:bold;padding:9px 10px;font-size:13px}.legacy-card .legacy-save{float:right;border:1px solid #4a4b50;background:#25262a;color:#fff;margin-left:5px}.legacy-card .legacy-save.saved{background:#f0c13b;color:#161616}.legacy-empty{padding:26px 0;color:#aaa;font-size:14px}.legacy-load{display:block;margin:4px auto 20px}.legacy-live-card img{object-fit:contain;padding:12px;box-sizing:border-box}.legacy-modal{position:fixed;z-index:9999;top:0;right:0;bottom:0;left:0;background:#050506;overflow:auto}.legacy-modal-head{padding:12px 16px;background:#18191c;border-bottom:1px solid #34353a;min-height:26px}.legacy-modal-head strong{font-size:15px}.legacy-close{float:right;background:#2a2b2e;color:#fff}.legacy-episode{padding:10px 16px;background:#101114;border-bottom:1px solid #292a2e;color:#c7c5c0;font-size:13px}.legacy-episode input{background:#222328;border:1px solid #494a50;color:#fff;border-radius:5px;padding:7px;width:48px;margin:0 5px}.legacy-frame{display:block;width:100%;height:calc(100vh - 108px);border:0;background:#000}@media(max-width:760px){.legacy-card{width:calc(33.333% - 14px)}.legacy-card img{height:190px}.legacy-stat{width:calc(50% - 10px)}}@media(max-width:520px){.legacy-app{padding:0 10px 28px}.legacy-app h1{font-size:28px}.legacy-card{width:calc(50% - 14px)}.legacy-card img{height:205px}.legacy-top{padding-top:14px}.legacy-stat strong{font-size:16px}}';
    document.getElementsByTagName('head')[0].appendChild(node);
  }
  function setSaved(item) {
    var key = item.type + '-' + item.id;
    if (saved[key]) delete saved[key]; else saved[key] = item;
    try { window.localStorage.setItem('ziezo-legacy-list', JSON.stringify(saved)); } catch (e) {}
    renderCurrent();
  }
  function showPlayer(item) {
    var modal = document.createElement('div');
    var seriesControls = item.type !== 'movie' ? '<div class="legacy-episode">Temporada <input id="legacy-season" type="number" min="1" value="1"> Episódio <input id="legacy-episode-number" type="number" min="1" value="1"> <button class="legacy-episode-button" type="button">Abrir episódio</button></div>' : '';
    var defaultSource = watchPlayFirst[item.id] ? 'watchplay' : 'redeflix';
    modal.className = 'legacy-modal';
    modal.innerHTML = '<div class="legacy-modal-head"><strong>' + esc(item.title) + '</strong><button class="legacy-close" type="button">Voltar ao catálogo</button></div><div class="legacy-source">Fonte <select id="legacy-source"><option value="' + defaultSource + '">Automática · ' + (defaultSource === 'watchplay' ? 'WatchPlay (Safari)' : 'ReDeFlix') + '</option><option value="redeflix">ReDeFlix</option><option value="watchplay">WatchPlay (Safari)</option><option value="vidrift">VidRift</option></select><button class="legacy-source-button" type="button">Trocar fonte</button><span> · toque em ▶ dentro do player</span></div>' + seriesControls + '<iframe class="legacy-frame" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen="allowfullscreen" webkitallowfullscreen="webkitallowfullscreen" src="' + esc(playerUrl(item, 1, 1, defaultSource)) + '"></iframe>';
    modal.getElementsByTagName('button')[0].onclick = function () { if (modal.parentNode) modal.parentNode.removeChild(modal); };
    modal.getElementsByClassName('legacy-source-button')[0].onclick = function () {
      var source = modal.querySelector('#legacy-source').value;
      var season = item.type === 'movie' ? 1 : (Number(modal.querySelector('#legacy-season').value) || 1);
      var episode = item.type === 'movie' ? 1 : (Number(modal.querySelector('#legacy-episode-number').value) || 1);
      modal.getElementsByTagName('iframe')[0].src = playerUrl(item, season, episode, source);
    };
    if (item.type !== 'movie') {
      var openButton = modal.getElementsByClassName('legacy-episode-button')[0];
      openButton.onclick = function () {
        var season = Number(modal.querySelector('#legacy-season').value) || 1;
        var episode = Number(modal.querySelector('#legacy-episode-number').value) || 1;
        var source = modal.querySelector('#legacy-source').value;
        modal.getElementsByTagName('iframe')[0].src = playerUrl(item, season, episode, source);
      };
    }
    document.body.appendChild(modal);
  }
  function showChannel(channel) {
    var modal = document.createElement('div');
    modal.className = 'legacy-modal';
    modal.innerHTML = '<div class="legacy-modal-head"><strong>TV ao vivo · ' + esc(channel.name) + '</strong><button class="legacy-close" type="button">Voltar aos canais</button></div><iframe class="legacy-frame" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="allowfullscreen" webkitallowfullscreen="webkitallowfullscreen" src="' + esc(channel.embed) + '"></iframe>';
    modal.getElementsByTagName('button')[0].onclick = function () { if (modal.parentNode) modal.parentNode.removeChild(modal); };
    document.body.appendChild(modal);
  }
  function filteredItems() {
    var list = [];
    var query = String(activeQuery || '').toLowerCase();
    var i;
    for (i = 0; i < items.length; i += 1) {
      var item = items[i];
      var matchesView = activeView === 'all' || activeView === item.type || (activeView === 'list' && saved[item.type + '-' + item.id]);
      var matchesQuery = !query || String(item.title).toLowerCase().indexOf(query) !== -1;
      if (matchesView && matchesQuery) list.push(item);
    }
    if (sortMode === 'name') list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'pt-BR'); });
    if (sortMode === 'year') list.sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); });
    if (sortMode === 'rating') list.sort(function (a, b) { return Number(b.rating || 0) - Number(a.rating || 0); });
    return list;
  }
  function filteredChannels() {
    var list = [];
    var query = String(activeQuery || '').toLowerCase();
    var i;
    for (i = 0; i < channels.length; i += 1) if (!query || String(channels[i].name).toLowerCase().indexOf(query) !== -1 || String(channels[i].category).toLowerCase().indexOf(query) !== -1) list.push(channels[i]);
    return list;
  }
  function renderCatalog(list) {
    var grid = document.getElementById('legacy-grid');
    var status = document.getElementById('legacy-status');
    var more = document.getElementById('legacy-load');
    var html = '';
    var i;
    var limit = Math.min(visibleCount, list.length);
    for (i = 0; i < limit; i += 1) {
      var item = list[i];
      var key = item.type + '-' + item.id;
      html += '<article class="legacy-card"><img src="' + esc(item.poster || '') + '" alt="' + esc(item.title) + '"><div class="legacy-card-body"><div class="legacy-card-title">' + esc(item.title) + '</div><div class="legacy-card-meta">' + esc(label(item.type)) + ' · ' + esc(item.year || 'Ano a confirmar') + '</div><button type="button" data-legacy-index="' + i + '">Assistir</button><button type="button" class="legacy-save' + (saved[key] ? ' saved' : '') + '" data-legacy-save="' + i + '" aria-label="' + (saved[key] ? 'Remover da Minha Lista' : 'Adicionar à Minha Lista') + '">' + (saved[key] ? '✓' : '+') + '</button></div></article>';
    }
    grid.innerHTML = html || '<div class="legacy-empty">Nenhum título encontrado.</div>';
    status.innerHTML = list.length ? list.length + ' título(s) disponíveis' + (limit < list.length ? ' · mostrando ' + limit : '') : 'Nenhum título encontrado.';
    more.style.display = limit < list.length ? 'block' : 'none';
    var buttons = grid.getElementsByTagName('button');
    for (i = 0; i < buttons.length; i += 1) {
      if (buttons[i].getAttribute('data-legacy-save') !== null) buttons[i].onclick = (function (entry) { return function () { setSaved(entry); }; }(list[Number(buttons[i].getAttribute('data-legacy-save'))]));
      else buttons[i].onclick = (function (entry) { return function () { showPlayer(entry); }; }(list[Number(buttons[i].getAttribute('data-legacy-index'))]));
    }
  }
  function renderLive() {
    var grid = document.getElementById('legacy-grid');
    var status = document.getElementById('legacy-status');
    var more = document.getElementById('legacy-load');
    var list = filteredChannels();
    var html = '';
    var i;
    var limit = Math.min(visibleCount, list.length);
    for (i = 0; i < limit; i += 1) html += '<article class="legacy-card legacy-live-card"><img src="' + esc(list[i].logo || '') + '" alt="' + esc(list[i].name) + '"><div class="legacy-card-body"><div class="legacy-card-title">' + esc(list[i].name) + '</div><div class="legacy-card-meta">' + esc(list[i].category || 'TV ao vivo') + '</div><button type="button" data-channel-index="' + i + '">Assistir ao vivo</button></div></article>';
    grid.innerHTML = html || '<div class="legacy-empty">Nenhum canal encontrado.</div>';
    status.innerHTML = list.length ? list.length + ' canal(is) disponível(is)' + (limit < list.length ? ' · mostrando ' + limit : '') : 'Nenhum canal encontrado.';
    more.style.display = limit < list.length ? 'block' : 'none';
    var buttons = grid.getElementsByTagName('button');
    for (i = 0; i < buttons.length; i += 1) buttons[i].onclick = (function (entry) { return function () { showChannel(entry); }; }(list[Number(buttons[i].getAttribute('data-channel-index'))]));
  }
  function renderCurrent() {
    if (activeView === 'live') renderLive(); else renderCatalog(filteredItems());
    var heading = document.getElementById('legacy-heading');
    if (heading) heading.innerHTML = activeView === 'all' ? 'O que vamos assistir?' : activeView === 'movie' ? 'Filmes' : activeView === 'tv' ? 'Séries' : activeView === 'anime' ? 'Animes' : activeView === 'dorama' ? 'Doramas' : activeView === 'list' ? 'Minha Lista' : 'TV ao vivo';
  }
  function loadCatalog() {
    if (catalogLoading || catalogLoaded) return;
    catalogLoading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'catalog/embedmovies.json', true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      catalogLoading = false;
      if (xhr.status < 200 || xhr.status >= 300) { document.getElementById('legacy-status').innerHTML = 'Não foi possível carregar o catálogo completo.'; return; }
      try {
        var data = JSON.parse(xhr.responseText);
        var source = data.items || [];
        var next = [];
        var i;
        for (i = 0; i < source.length; i += 1) if (source[i] && source[i][0] && source[i][2]) next.push(itemFromRow(source[i]));
        if (next.length) { items = next; catalogLoaded = true; renderCurrent(); }
      } catch (e) { document.getElementById('legacy-status').innerHTML = 'Não foi possível interpretar o catálogo.'; }
    };
    xhr.send(null);
  }
  function loadChannels() {
    if (channelsLoading || channelsLoaded) return;
    channelsLoading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'catalog/redeflix-channels-v2.json', true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      channelsLoading = false;
      if (xhr.status < 200 || xhr.status >= 300) { document.getElementById('legacy-status').innerHTML = 'Não foi possível carregar os canais ao vivo.'; return; }
      try { var data = JSON.parse(xhr.responseText); channels = data.channels || []; channelsLoaded = true; renderCurrent(); } catch (e) { document.getElementById('legacy-status').innerHTML = 'Não foi possível interpretar os canais ao vivo.'; }
    };
    xhr.send(null);
  }
  style();
  function mount() {
    root.innerHTML = '<div class="legacy-app"><header class="legacy-top"><div class="legacy-brand">ZIEZO STREAM</div><small>Modo compatível para Safari antigo · catálogo completo, players e TV ao vivo</small></header><nav id="legacy-nav" class="legacy-nav" aria-label="Navegação principal"><button type="button" data-view="all" class="active">Catálogo</button><button type="button" data-view="movie">Filmes</button><button type="button" data-view="tv">Séries</button><button type="button" data-view="anime">Animes</button><button type="button" data-view="dorama">Doramas</button><button type="button" data-view="live">TV ao vivo</button><button type="button" data-view="list">Minha Lista</button></nav><main class="legacy-wrap"><section class="legacy-hero"><h1 id="legacy-heading">O que vamos assistir?</h1><p class="legacy-note">O site completo não fica em branco no iPad 4. Pesquise, filtre por categoria, salve títulos e abra o player sem sair do Ziezo.</p></section><section class="legacy-stats"><div class="legacy-stat"><strong>17.443</strong><span>Filmes</span></div><div class="legacy-stat"><strong>7.092</strong><span>Séries e animes</span></div><div class="legacy-stat"><strong>550</strong><span>Doramas</span></div><div class="legacy-stat"><strong>25.085</strong><span>Títulos no catálogo</span></div></section><section class="legacy-tools"><input id="legacy-search" class="legacy-search" type="search" placeholder="Buscar filmes, séries, animes e doramas" autocomplete="off"><select id="legacy-sort" class="legacy-select" aria-label="Ordenar catálogo"><option value="catalog">Ordem do catálogo</option><option value="year">Mais recentes</option><option value="rating">Melhor avaliação</option><option value="name">A–Z</option></select><button id="legacy-refresh" class="legacy-action" type="button">Atualizar catálogo</button></section><div id="legacy-status" class="legacy-status">Carregando o catálogo completo…</div><div id="legacy-grid" class="legacy-grid"></div><button id="legacy-load" class="legacy-action primary legacy-load" type="button">Carregar mais</button></main></div>';
    var nav = document.getElementById('legacy-nav').getElementsByTagName('button');
    var i;
    for (i = 0; i < nav.length; i += 1) nav[i].onclick = (function (button) { return function () { var j; activeView = button.getAttribute('data-view'); activeQuery = ''; visibleCount = 48; document.getElementById('legacy-search').value = ''; for (j = 0; j < nav.length; j += 1) nav[j].className = nav[j] === button ? 'active' : ''; if (activeView === 'live') loadChannels(); else loadCatalog(); renderCurrent(); }; }(nav[i]));
    document.getElementById('legacy-search').onkeyup = function () { activeQuery = this.value; visibleCount = 48; renderCurrent(); if (activeView === 'live') loadChannels(); else loadCatalog(); };
    document.getElementById('legacy-search').onchange = document.getElementById('legacy-search').onkeyup;
    document.getElementById('legacy-sort').onchange = function () { sortMode = this.value; visibleCount = 48; renderCurrent(); };
    document.getElementById('legacy-refresh').onclick = function () { catalogLoaded = false; channelsLoaded = false; items = featured.slice(0); channels = []; if (activeView === 'live') loadChannels(); else loadCatalog(); };
    document.getElementById('legacy-load').onclick = function () { visibleCount += 48; renderCurrent(); };
    renderCurrent();
    loadCatalog();
  }
  mount();
  if (forced) window.setInterval(function () { if (!document.getElementById('legacy-search')) mount(); }, 250);
}());
