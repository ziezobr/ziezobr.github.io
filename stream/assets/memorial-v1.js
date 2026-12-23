(() => {
  'use strict';
  const root = document.getElementById('root');
  if (!root || !window.MutationObserver) return;
  const project = 'jxmkyzpscscajnnkerhd';
  const key = 'sb_publishable_WOSBOFaeQdYlQ09_ip_bfw_00nnHY9N';
  const endpoint = 'https://' + project + '.supabase.co/rest/v1/';
  const start = 1000;
  const home = () => (location.pathname === '/stream/' || location.pathname === '/stream/index.html') &&
    (!location.hash || location.hash === '#') &&
    root.querySelector('.premium-home:not(.tv-mode) main > .home-content');
  const session = () => {
    try {
      const s = JSON.parse(localStorage.getItem('sb-' + project + '-auth-token') || 'null');
      return s?.access_token && s?.user?.id && !s.user.is_anonymous &&
        (!s.expires_at || Number(s.expires_at) > Date.now() / 1000) ? s : null;
    } catch { return null; }
  };
  async function api(path, s, data) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const headers = { apikey: key };
      if (s) headers.Authorization = 'Bearer ' + s.access_token;
      if (data) Object.assign(headers, {'Content-Type':'application/json','Prefer':'resolution=ignore-duplicates,return=minimal'});
      const res = await fetch(endpoint + path, {
        method: data ? 'POST' : 'GET', headers, cache:'no-store', credentials:'omit',
        signal:ctl.signal, ...(data ? {body:JSON.stringify(data)} : {})
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return data ? undefined : res.json();
    } finally {clearTimeout(timer);}
  }
  let card, button, number, status, busy = false, liked = false, userId = null, epoch = 0, queued = false;
  let total = start;
  const fmt = n => n.toLocaleString('pt-BR');
  function paint() {
    if (!card) return;
    const count = fmt(total);
    if (number.textContent !== count) number.textContent = count;
    button.setAttribute('aria-pressed', String(liked));
    button.setAttribute('aria-label', liked ? 'Homenagem curtida' : 'Curtir homenagem a Fiona e Atreus');
    button.title = 'Contagem inicial de 1.000 + novas curtidas registradas';
    button.disabled = busy;
  }
  async function refresh() {
    if (!card?.isConnected || busy) return;
    const current = ++epoch;
    const s = session();
    if (userId !== (s?.user.id || null)) {
      userId = s?.user.id || null;
      liked = false;
      paint();
    }
    try {
      const [rows, votes] = await Promise.all([
        api('ziezo_memorial_totals?select=new_likes&id=eq.1',null),
        s ? api('ziezo_memorial_likes?select=user_id&limit=1',s) : Promise.resolve([])
      ]);
      if (current !== epoch || (session()?.user.id || null) !== userId) return;
      const saved = Number(rows?.[0]?.new_likes);
      if (!Number.isSafeInteger(saved) || saved < 0) throw new Error('invalid count');
      total = start + saved;
      liked = !!votes?.length;
      paint();
      if (status.textContent === 'Contador indisponível no momento.') status.textContent = '';
    } catch {
      if (current === epoch && !busy) status.textContent = 'Contador indisponível no momento.';
    }
  }
  async function vote() {
    if (busy || liked) return;
    const s = session();
    if (!s) {
      status.textContent = 'Entre na sua conta para curtir.';
      root.querySelector('.glass-header-actions .glass-login')?.click();
      return;
    }
    busy = true;
    ++epoch;
    status.textContent = 'Registrando curtida…';
    paint();
    try {
      await api('ziezo_memorial_likes?on_conflict=user_id',s,{user_id:s.user.id});
      if (session()?.user.id === s.user.id) {
        userId = s.user.id;
        liked = true;
        status.textContent = 'Obrigado pelo carinho!';
      }
    } catch {
      status.textContent = 'Não foi possível registrar a curtida. Tente novamente.';
    } finally {
      busy = false; paint(); await refresh();
    }
  }
  function create() {
    const aside = document.createElement('aside');
    aside.className = 'zo-memorial';
    aside.setAttribute('aria-label','Homenagem a Fiona e Atreus');
    aside.innerHTML = '<button class="zo-memorial-button" type="button" aria-pressed="false"><img src="/stream/assets/fiona-atreus-v1.svg" alt="" width="100" height="72" draggable="false"><span class="zo-memorial-text">Em memória de Fiona e Atreus</span><span class="zo-memorial-like"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/></svg><span class="zo-memorial-number" aria-live="polite">1.000</span></span></button><span class="zo-memorial-status" role="status"></span>';
    button = aside.querySelector('button');
    number = aside.querySelector('.zo-memorial-number');
    status = aside.querySelector('[role=status]');
    button.addEventListener('click',vote);
    return aside;
  }
  function sync() {
    queued = false;
    const anchor = home();
    if (!anchor) {
      if(card?.isConnected) card.remove();
      return;
    }
    if (!card) card = create();
    if (card.parentElement !== anchor.parentElement || card.nextElementSibling !== anchor) {
      anchor.before(card);
      paint();
      void refresh();
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }
  const watcher = new MutationObserver(records => {
    if (records.some(r => !card || !card.contains(r.target))) schedule();
  });
  watcher.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('popstate',schedule);
  window.addEventListener('hashchange',schedule);
  window.addEventListener('storage',()=>void refresh());
  window.addEventListener('focus',()=>void refresh());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) void refresh();});
  setInterval(()=>{if(!document.hidden) void refresh();},15000);
  sync();
})();
