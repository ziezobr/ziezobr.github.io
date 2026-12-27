
setInterval(()=>{
 document.querySelectorAll('select').forEach(sel=>{
  if(sel.options.length>1&&/temporada|season/i.test(sel.getAttribute('aria-label')||sel.textContent)&&!sel.dataset.zoPills){
   sel.dataset.zoPills='1';
   const wrap=document.createElement('div');
   wrap.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;position:relative;z-index:20';
   [...sel.options].forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.textContent;
    b.style.cssText='padding:14px 18px;border-radius:999px;border:1px solid #d4af37;background:#111;color:#fff;font-weight:800;min-height:52px;font-size:16px';
    b.onclick=()=>{const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
     setter.call(sel,o.value);sel.dispatchEvent(new Event('change',{bubbles:true}));};
    wrap.appendChild(b);});
   sel.parentElement.insertBefore(wrap,sel);
  }});
},600);

setInterval(()=>{document.querySelectorAll('select').forEach(sel=>{
 const opt=[...sel.options].find(o=>/WatchPlay/.test(o.textContent));
 if(opt&&sel.value!==opt.value&&!sel.dataset.zoUser){
  const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
  setter.call(sel,opt.value);sel.dispatchEvent(new Event('change',{bubbles:true}));}})},600);
setInterval(()=>document.querySelectorAll('.zo-fs').forEach(b=>b.remove()),300);

setInterval(()=>{document.querySelectorAll('section').forEach(sec=>{
 const h=sec.querySelector('h1,h2'); if(h&&h.textContent.trim()==='Harry Potter'){
  sec.querySelectorAll('span,div').forEach(el=>{if(el.children.length===0){
   if(el.textContent.trim()==='FILME')el.textContent='SÉRIE';
   if(/2h 23min/.test(el.textContent))el.textContent='60 min/episódio';
   if(/8\.4 no TMDB/.test(el.textContent))el.textContent='7.4 no TMDB';}});}})},400);

document.addEventListener('click',e=>{
 const btn=e.target.closest('button'); if(!btn)return;
 if(!/Mais informações|Assistir/.test(btn.textContent))return;
 const sec=btn.closest('section');
 if(sec&&/Harry Potter/.test(sec.textContent)&&!/Vingadores|Rauls/.test(sec.querySelector('h1,h2')?.textContent||'')){
  e.preventDefault();e.stopImmediatePropagation();
  const cards=[...document.querySelectorAll('article')].filter(a=>/Harry Potter/.test(a.textContent)&&/Série/.test(a.textContent));
  const b=cards[0]&&cards[0].querySelector('button');
  if(b)b.click();
 }},true);

setInterval(()=>{
 document.querySelectorAll('h1,h2,[aria-label]').forEach(el=>{
  const txt=el.getAttribute&&el.getAttribute('aria-label')||'';
  if(/Homem-Aranha: Um Novo Dia|A Hipótese do Amor/.test(txt))el.setAttribute('aria-label',txt.replace(/Homem-Aranha: Um Novo Dia|A Hipótese do Amor/g,'Harry Potter'));
  if(/^(Homem-Aranha: Um Novo Dia|A Hipótese do Amor)$/.test(el.textContent.trim())){
   el.textContent='Harry Potter';
   const sec=el.closest('section')||el.parentElement;
   if(sec){sec.querySelectorAll('p').forEach(p=>{if(p.textContent.length>20)p.textContent='Harry descobre que é bruxo e entra para Hogwarts. Temporada 1 já começou.'});
   sec.querySelectorAll('img').forEach(i=>i.src='https://image.tmdb.org/t/p/w1280/zqhAvZvEQ51ocWegraztkwAEucN.jpg');}
  }});
},400);
document.addEventListener('click',e=>{
 const h=[...document.querySelectorAll('h1,h2')].find(x=>x.textContent.trim()==='Harry Potter');
 if(h&&(h.closest('section')||h.parentElement).contains(e.target)&&e.target.closest('button')){
  e.preventDefault();e.stopPropagation();
  const card=[...document.querySelectorAll('button')].find(b=>/Ver detalhes de Harry Potter/.test(b.getAttribute('aria-label')||''));
  if(card)card.click();
 }},true);

/* Carrossel fixo: Harry Potter, Vingadores Doutor Destino, Rauls */
(()=>{const f=window.fetch.bind(window);
const HP={id:224377,title:'Harry Potter',name:'Harry Potter',year:'2026',type:'tv',media_type:'tv',rating:7.4,vote_average:7.4,overview:'Harry descobre que é bruxo e entra para Hogwarts. Temporada 1 já começou.',genre:'Sci-fi e fantasia',genres:['Sci-fi e fantasia'],runtime:'60 min/episódio',durationMinutes:60,poster:'https://image.tmdb.org/t/p/w780/zqhAvZvEQ51ocWegraztkwAEucN.jpg',poster_path:'/zqhAvZvEQ51ocWegraztkwAEucN.jpg',backdrop:'https://image.tmdb.org/t/p/w1280/zqhAvZvEQ51ocWegraztkwAEucN.jpg',backdrop_path:'/zqhAvZvEQ51ocWegraztkwAEucN.jpg',sourceUrl:'https://www.themoviedb.org/tv/224377'};
window.fetch=async(...a)=>{const r=await f(...a);
 try{const ct=r.headers.get('content-type')||'';
  if(ct.includes('json')){const t=await r.clone().text();
   if(/Vingadores|Doomsday|Rauls/.test(t)&&/items|results/.test(t)){
    let d=JSON.parse(t);
    const fix=arr=>{if(!Array.isArray(arr))return arr;
     const hasV=arr.some(o=>/Vingadores|Doomsday/.test(o.title||o.name||''));
     if(hasV&&arr.length>=3&&arr.length<50){arr[2]=HP;}
     return arr};
    if(Array.isArray(d.items))d.items=fix(d.items);
    if(Array.isArray(d.results))d.results=fix(d.results);
    if(Array.isArray(d))d=fix(d);
    return new Response(JSON.stringify(d),{status:r.status,headers:r.headers});
   }}}catch{}
 return r};})();

/* Tela cheia celular */
setInterval(()=>{document.querySelectorAll('iframe').forEach(f=>{
 f.setAttribute('allowfullscreen','');f.setAttribute('webkitallowfullscreen','');
 f.setAttribute('allow','fullscreen; autoplay; encrypted-media; picture-in-picture');});
 if(document.querySelector('.zo-fs'))return;
 const frame=document.querySelector('iframe.embed-video,iframe');
 if(!frame)return;
 const b=document.createElement('button');b.className='zo-fs';b.textContent='⛶ Tela cheia';
 b.style.cssText='position:fixed;right:14px;bottom:24px;z-index:10001;background:#d4af37;color:#111;border:0;border-radius:999px;padding:14px 20px;font-weight:800;min-height:52px;font-size:16px';
 b.onclick=async()=>{const el=frame.closest('.player-modal,.embed-cinema')||frame;
  try{if(el.requestFullscreen)await el.requestFullscreen();
  else if(frame.webkitEnterFullscreen)frame.webkitEnterFullscreen();
  else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();}catch{}
  try{await screen.orientation.lock('landscape')}catch{}};
 document.body.appendChild(b);
 setTimeout(()=>{if(!document.querySelector('iframe'))b.remove()},4000);
},700);

/* WatchPlay principal, sem troca automatica */
window.__zoNoAutoSwitch=true;
setInterval(()=>{const sel=document.querySelector('select[aria-label="Escolher player"]');
 if(sel&&sel.value!=='watchplay'&&!sel.dataset.zoUser){
  const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
  setter.call(sel,'watchplay');sel.dispatchEvent(new Event('change',{bubbles:true}));}},500);
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('select[aria-label="Escolher player"]'))e.target.dataset.zoUser='1'},true);

/* PayPal painel */
setInterval(()=>{if(document.querySelector('.zo-paypal2'))return;
 const btn=[...document.querySelectorAll('button')].find(b=>/Copiar chave Pix/.test(b.textContent));
 if(!btn)return;
 const a=document.createElement('a');a.className='zo-paypal2';
 a.href='https://www.paypal.com/qrcodes/p2pqrc/Z6QEA4SP6B9QL';a.target='_blank';a.rel='noopener';
 a.textContent='PayPal — for international supporters';
 a.style.cssText='display:block;margin:14px auto;padding:14px 18px;background:#0070ba;color:#fff;border-radius:12px;font-weight:800;text-align:center;text-decoration:none;max-width:340px';
 btn.parentElement.appendChild(a);},700);

/* PayPal estrangeiros */
setInterval(()=>{document.querySelectorAll('dialog,.modal').forEach(m=>{
 if(m.querySelector('.zo-paypal'))return;
 if(!/Pix|apoiar/i.test(m.textContent))return;
 const a=document.createElement('a');a.className='zo-paypal';
 a.href='https://www.paypal.com/qrcodes/p2pqrc/Z6QEA4SP6B9QL';a.target='_blank';a.rel='noopener';
 a.textContent='PayPal — for international supporters';
 a.style.cssText='display:block;margin:14px auto;padding:14px 18px;background:#0070ba;color:#fff;border-radius:12px;font-weight:800;text-align:center;text-decoration:none;max-width:340px';
 m.appendChild(a);});},700);
setInterval(()=>document.querySelectorAll('.zo-next,.zo-next2').forEach(b=>b.remove()),300);

/* Visto direto no clique */
document.addEventListener('click',e=>{const card=e.target.closest('.episode-list article');if(!card||card.querySelector('.zo-badge'))return;
 const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';card.prepend(b);card.style.opacity='.6';
 try{const v=JSON.parse(localStorage.getItem('zo-vistos2')||'{}');v[card.querySelector('h4').textContent]=1;localStorage.setItem('zo-vistos2',JSON.stringify(v))}catch{}},true);
setInterval(()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos2')||'{}');
 document.querySelectorAll('.episode-list article').forEach(c=>{const h=c.querySelector('h4');if(h&&v[h.textContent]&&!c.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';c.prepend(b);c.style.opacity='.6';}});}catch{}},700);

(()=>{const start=()=>{
 const idOf=el=>{const m=el.textContent.match(/\d+\.\s*[^\n]{1,60}/);return m?m[0]:el.textContent.trim().slice(0,60)};
 let current=null;
 const badge=()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');
  document.querySelectorAll('article').forEach(el=>{if(v[idOf(el)]&&!el.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';el.prepend(b);el.style.opacity='.6';}});}catch{}};
 new MutationObserver(()=>{badge();nextBtn();}).observe(document.body,{childList:true,subtree:true});badge();
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const card=b.closest('article');if(!card)return;current=idOf(card);
  try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');v[current]=1;localStorage.setItem('zo-vistos',JSON.stringify(v))}catch{}},true);
 function nextBtn(){
  const player=document.querySelector('iframe'); if(!player||document.querySelector('.zo-next'))return;
  const btn=document.createElement('button');btn.className='zo-next';btn.textContent='';
  btn.style.cssText='position:fixed;right:16px;bottom:88px;z-index:10000;background:#d4af37;color:#111;border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;min-height:48px;box-shadow:0 8px 24px rgba(0,0,0,.45)';
  btn.onclick=()=>{
   const cards=[...document.querySelectorAll('article')];
   const i=cards.findIndex(c=>idOf(c)===current);
   const next=cards[i+1]; if(!next){btn.textContent='Último episódio';return;}
   const back=[...document.querySelectorAll('button')].find(b=>/Trocar episódio|Voltar/.test(b.textContent));
   if(back)back.click();
   setTimeout(()=>{const nb=next.querySelector('button');if(nb)nb.click();},600);
  };
  document.body.appendChild(btn);
  setTimeout(()=>{if(!document.querySelector('iframe'))btn.remove();},5000);
 }
};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();})();
/* ZIEZO STREAM: traduz as chamadas que o site fazia ao Supabase para o
   backend próprio (Cloudflare), sem mudar layout nem comportamento. */
(() => {
'use strict';
const BACKEND = 'https://ziezo-backend-proprio.henzonline007.workers.dev';
const SESSION_KEY = 'ziezo-session';
const origFetch = window.fetch.bind(window);
const jsonRes = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const stored = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
const saveSession = (token, user) => { try { localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user })); } catch {} };
const clearSession = () => { try { localStorage.removeItem(SESSION_KEY); } catch {} };
const sessionShape = (token, user) => ({
  access_token: token, refresh_token: 'ziezo-backend', token_type: 'bearer',
  expires_in: 604800, expires_at: Math.floor(Date.now() / 1000) + 604800,
  user: { id: user.id, email: user.email, aud: 'authenticated', role: 'authenticated',
    user_metadata: { display_name: user.name || user.email.split('@')[0] }, app_metadata: { provider: 'email' } },
});
async function backend(path, opts = {}) {
  const s = stored();
  return origFetch(BACKEND + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(s?.token ? { Authorization: 'Bearer ' + s.token } : {}), ...(opts.headers || {}) } });
}
async function authCall(path, body, name) {
  const res = await origFetch(BACKEND + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return jsonRes({ error: 'invalid_grant', error_description: data.erro || 'E-mail ou senha incorretos.' }, res.status === 429 ? 429 : 400);
  const user = { id: data.user.id, email: data.user.email, name: name || data.user.name || data.user.email.split('@')[0] };
  saveSession(data.token, user);
  return jsonRes(sessionShape(data.token, user));
}
window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  if (!url.includes('.supabase.co')) return origFetch(input, init);
  const u = new URL(url);
  const method = (init.method || (typeof input !== 'string' ? input.method : 'GET') || 'GET').toUpperCase();
  let body = {};
  try { body = typeof init.body === 'string' ? JSON.parse(init.body) : {}; } catch {}
  // ---- Auth
  if (u.pathname.startsWith('/auth/v1/token')) {
    if (u.searchParams.get('grant_type') === 'refresh_token') {
      const s = stored();
      if (!s?.token) return jsonRes({ error: 'invalid_grant', error_description: 'Sessão expirada.' }, 400);
      return jsonRes(sessionShape(s.token, s.user));
    }
    return authCall('/auth/login', { email: body.email, password: body.password });
  }
  if (u.pathname.startsWith('/auth/v1/signup')) {
    return authCall('/auth/signup', { email: body.email, password: body.password }, body.data?.display_name);
  }
  if (u.pathname.startsWith('/auth/v1/logout')) { clearSession(); return new Response(null, { status: 204 }); }
  if (u.pathname.startsWith('/auth/v1/recover')) {
    return jsonRes({ error: 'recover_unavailable', error_description: 'A recuperação por e-mail está sendo preparada. Fale com a ZIEZO pelo WhatsApp.' }, 400);
  }
  if (u.pathname.startsWith('/auth/v1/user')) {
    const s = stored();
    if (!s?.token) return jsonRes({ error: 'not_authenticated' }, 401);
    if (method === 'PUT' && body.password) {
      const res = await backend('/auth/set-password', { method: 'POST', body: JSON.stringify({ new_password: body.password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return jsonRes({ error: 'password_update_failed', error_description: data.erro || 'Não foi possível trocar a senha.' }, 400);
      if (data.token) saveSession(data.token, s.user);
    }
    return jsonRes(sessionShape(s.token, s.user).user);
  }
  // ---- Edge Function ziezo-api -> /api do backend (mesmo envelope)
  if (u.pathname.startsWith('/functions/v1/ziezo-api')) {
    let res = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
    try {
      const q = (body?.query?.query || body?.query?.q || body?.query?.search || body?.q || body?.search || '').trim();
      if (res.ok && q && (!body?.query?.action || body.query.action === 'browse')) {
        const data = await res.clone().json().catch(() => null);
        if (data && Array.isArray(data.items) && data.items.length === 0) {
          const alias = {'garota fofoqueira':'gossip girl','fofoqueira':'gossip girl'};
          const alt = alias[q.toLowerCase()] || q.split(' ')[0];
          if (alt && alt.toLowerCase() !== q.toLowerCase()) {
            if(body.query)body.query.query = alt; if(body.q)body.q=alt; if(body.search)body.search=alt;
            const retry = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
            if (retry.ok) res = retry;
          }
        }
      }
      if (res.status === 404 && body?.query?.action === 'details') {
        body.query.type = body.query.type === 'tv' ? 'movie' : 'tv';
        const retry = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
        if (retry.ok) res = retry;
      }
    } catch {}
    return res;
  }
  // ---- REST: account_state
  if (u.pathname.startsWith('/rest/v1/ziezo_account_state')) {
    const s = stored();
    if (!s?.token) return jsonRes({ message: 'Entre na sua conta.' }, 401);
    if (method === 'GET') {
      const res = await backend('/account-state');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return jsonRes({ message: 'Não foi possível carregar.' }, res.status);
      return jsonRes(data.payload ? [{ payload: data.payload, revision: 0 }] : []);
    }
    const payload = Array.isArray(body) ? body[0]?.payload : body.payload;
    const res = await backend('/account-state', { method: 'PUT', body: JSON.stringify({ payload }) });
    if (!res.ok) return jsonRes({ message: 'Não foi possível salvar.' }, res.status);
    return jsonRes([{ revision: 1 }], method === 'POST' ? 201 : 200);
  }
  // ---- REST: avaliações (scripts antigos)
  if (u.pathname.startsWith('/rest/v1/ziezo_stream_reviews')) {
    const res = await backend('/reviews/mine');
    const data = await res.json().catch(() => ({}));
    return jsonRes(data.review ? [data.review] : []);
  }
  if (u.pathname.startsWith('/rest/v1/rpc/ziezo_stream_public_reviews')) {
    return backend('/reviews/public');
  }
  if (u.pathname.startsWith('/rest/v1/rpc/ziezo_save_stream_review')) {
    return backend('/reviews', { method: 'POST', body: JSON.stringify({
      stars: body.p_stars, comment: body.p_comment, recommendation_kind: body.p_kind,
      recommendation: body.p_recommendation, public: body.p_public !== false }) });
  }
  return origFetch(input, init);
};
})();
(()=>{const start=()=>{
 const idOf=el=>{const m=el.textContent.match(/\d+\.\s*[^\n]{1,60}/);return m?m[0]:el.textContent.trim().slice(0,60)};
 let current=null;
 const badge=()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');
  document.querySelectorAll('article').forEach(el=>{if(v[idOf(el)]&&!el.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';el.prepend(b);el.style.opacity='.6';}});}catch{}};
 new MutationObserver(()=>{badge();nextBtn();}).observe(document.body,{childList:true,subtree:true});badge();
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const card=b.closest('article');if(!card)return;current=idOf(card);
  try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');v[current]=1;localStorage.setItem('zo-vistos',JSON.stringify(v))}catch{}},true);
 function nextBtn(){
  const player=document.querySelector('iframe'); if(!player||document.querySelector('.zo-next'))return;
  const btn=document.createElement('button');btn.className='zo-next';btn.textContent='';
  btn.style.cssText='position:fixed;right:16px;bottom:88px;z-index:10000;background:#d4af37;color:#111;border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;min-height:48px;box-shadow:0 8px 24px rgba(0,0,0,.45)';
  btn.onclick=()=>{
   const cards=[...document.querySelectorAll('article')];
   const i=cards.findIndex(c=>idOf(c)===current);
   const next=cards[i+1]; if(!next){btn.textContent='Último episódio';return;}
   const back=[...document.querySelectorAll('button')].find(b=>/Trocar episódio|Voltar/.test(b.textContent));
   if(back)back.click();
   setTimeout(()=>{const nb=next.querySelector('button');if(nb)nb.click();},600);
  };
  document.body.appendChild(btn);
  setTimeout(()=>{if(!document.querySelector('iframe'))btn.remove();},5000);
 }
};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();})();
/* Visto direto */
(()=>{const run=()=>{
 const mark=()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');
  document.querySelectorAll('.episode-list article').forEach(el=>{const t=el.textContent;const k=Object.keys(v).find(x=>t.includes(x.split('·')[0].trim().slice(0,20)));
   if(k&&!el.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';el.prepend(b);el.style.opacity='.6';}});}catch{}};
 setInterval(mark,800);
 document.addEventListener('click',e=>{const card=e.target.closest('.episode-list article');if(!card)return;
  const title=(card.querySelector('h3,h4,strong')||card).textContent.trim().slice(0,40);
  try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');v[title]=1;localStorage.setItem('zo-vistos',JSON.stringify(v))}catch{}
  setTimeout(mark,500);},true);
 const btn=document.createElement('button');btn.textContent='';btn.className='zo-next2';
 btn.style.cssText='position:fixed;right:16px;bottom:88px;z-index:10000;background:#d4af37;color:#111;border:0;border-radius:999px;padding:12px 18px;font-weight:800;min-height:48px;display:none';
 document.body.appendChild(btn);
 setInterval(()=>{btn.style.display='none'},800);
 btn.onclick=()=>{const cards=[...document.querySelectorAll('.episode-list article')];
  const cur=cards.findIndex(c=>c.textContent.includes(window.__zoCur||'___'));
  const next=cards[cur+1]||cards[1]; if(next){const back=[...document.querySelectorAll('button')].find(b=>/Trocar episódio|Voltar/.test(b.textContent));if(back)back.click();setTimeout(()=>{const nb=next.querySelector('button');if(nb)nb.click()},600);}};
 document.addEventListener('click',e=>{const card=e.target.closest('.episode-list article');if(card)window.__zoCur=(card.querySelector('h3,h4,strong')||card).textContent.trim().slice(0,20)},true);
};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
