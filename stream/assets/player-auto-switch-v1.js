/* Botão Admin (senha no backend) */
(() => { const add=()=>{ if(!document.body||document.querySelector('[data-zo-admin]'))return;
 const b=document.createElement('button');b.textContent='Admin';b.dataset.zoAdmin='1';
 b.style.cssText='background:#e8c877;color:#141005;border:0;border-radius:999px;padding:8px 16px;font-weight:800;cursor:pointer;margin:8px';
 b.onclick=()=>window.dispatchEvent(new Event('zo-admin-open'));const f=document.querySelector('footer');if(f)f.appendChild(b);else return; };
 setInterval(add,1000);add(); })();
/* ZIEZO STREAM: se o player não for usado em 10s (ex.: "não encontrada"),
   troca automaticamente para o próximo provedor. Clique no vídeo cancela. */
(() => {
'use strict';
const ORDER = ['watchplay', 'embedmovies', 'streambetter'];
const NAMES = { watchplay: 'WatchPlay', embedmovies: 'EmbedMovies', streambetter: 'StreamBetter' };
let timer = null, currentKey = '', switches = 0, engaged = false;
const toast = (msg) => {
  const el = document.createElement('div');
  el.textContent = msg;
  el.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:99999;background:rgba(10,10,14,.92);color:#f5d67b;border:1px solid rgba(245,214,123,.45);padding:10px 16px;border-radius:999px;font:600 14px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.5)';
  document.body.appendChild(el); setTimeout(() => el.remove(), 4200);
};
const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };

document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) { engaged = true; cancel(); } });
function arm() {
  const frame = document.querySelector('iframe.embed-video');
  const select = document.querySelector('select[aria-label="Escolher player"]');
  if (!frame || !select) { currentKey = ''; cancel(); return; }
  const key = frame.title + '|' + select.value;
  if (key === currentKey) return;
  const sameTitle = currentKey.split('|')[0] === frame.title;
  currentKey = key;
  if (!sameTitle) { switches = 0; engaged = false; }
  cancel();
  if (engaged || switches >= ORDER.length - 1) return;
  timer = setTimeout(() => {
    if (engaged || !document.querySelector('iframe.embed-video')) return;
    const sel = document.querySelector('select[aria-label="Escolher player"]');
    if (!sel) return;
    const idx = ORDER.indexOf(sel.value);
    const next = ORDER[(idx + 1) % ORDER.length];
    const opt = sel.querySelector(`option[value="${next}"]`);
    if (!opt || opt.disabled) return;
    switches++;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, next);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    toast(`O vídeo não iniciou — trocando para o player ${NAMES[next]}…`);
  }, 12000);
}
new MutationObserver(arm).observe(document.documentElement, { childList: true, subtree: true });
arm();
})();
/* Preferência dublado: selo na janela do player */
(() => { const add=()=>{const h=document.querySelector('.player-modal .embed-heading .eyebrow'); if(h&&!h.dataset.dub){h.dataset.dub='1'; h.textContent=h.textContent.replace(/PLAYER ZIEZO · /,'')+' · DUBLADO';}}; new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true}); add(); })();
/* Janela do player limpa: esconde botões redundantes */
(() => { const KEEP=/voltar ao catálogo|trocar episódio/i; const clean=()=>{document.querySelectorAll('.player-modal .embed-access .secondary').forEach(b=>{ if(!KEEP.test(b.textContent)) b.style.display='none'; }); const n=document.querySelector('.player-modal .embed-notes'); if(n) n.style.display='none';}; new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true}); clean(); })();
/* Homenagem Atreus e Fiona — imagem + contador no backend próprio, sem polling */
(() => {
'use strict';
const BACKEND='https://ziezo-backend-proprio.henzonline007.workers.dev';
let root=document.getElementById('root');
let card,button,number,status,busy=false,total=1200;
const liked=()=>{try{return !!localStorage.getItem('ziezo-memorial-like')}catch{return false}};
const paint=()=>{if(!card)return;number.textContent=total.toLocaleString('pt-BR');button.setAttribute('aria-pressed',String(liked()));};
async function refresh(){try{const r=await fetch(BACKEND+'/memorial');const d=await r.json();if(d.total)total=d.total;}catch{}paint();}
async function vote(){if(busy||liked())return;busy=true;
 try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');
  if(!s?.token){status.textContent='Entre na sua conta para curtir.';return;}
  const r=await fetch(BACKEND+'/memorial/like',{method:'POST',headers:{Authorization:'Bearer '+s.token}});
  const d=await r.json(); if(!r.ok)throw 0; total=d.total;
  try{localStorage.setItem('ziezo-memorial-like','1')}catch{}
  status.textContent='Obrigado pelo carinho!';
 }catch{status.textContent='Não foi possível registrar. Tente novamente.'}
 finally{busy=false;paint();}}
function create(){const a=document.createElement('aside');a.className='zo-memorial';a.setAttribute('aria-label','Homenagem a Atreus e Fiona');
 a.innerHTML='<button class="zo-memorial-button" type="button" aria-pressed="false"><img src="/stream/assets/fiona-atreus-v1.svg" alt="" width="100" height="72" draggable="false"><span class="zo-memorial-text">Em memória de Atreus e Fiona</span><span class="zo-memorial-like"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/></svg><span class="zo-memorial-number" aria-live="polite">1.200</span></span></button><span class="zo-memorial-status" role="status"></span>';
 button=a.querySelector('button');number=a.querySelector('.zo-memorial-number');status=a.querySelector('[role=status]');
 button.addEventListener('click',vote);return a;}
function sync(){let anchor=null;const heads=root.querySelectorAll('h2,h3');for(const h of heads){if(/continue de onde parou/i.test(h.textContent)){anchor=h.closest('section')||h.parentElement;break;}}anchor=anchor||root.querySelector('.premium-home:not(.tv-mode) .home-content')||root.querySelector('.site-footer');
 if(!anchor){card?.remove();return;}
 if(!card)card=create();
 if(card.nextElementSibling!==anchor){anchor.before(card);paint();refresh();}}
const start=()=>{root=document.getElementById('root');if(!root)return;new MutationObserver(sync).observe(root,{childList:true,subtree:true});sync();setInterval(sync,1000);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Presença + aba Admin (dashboard ao vivo) */
(() => {
'use strict';
const BACKEND='https://ziezo-backend-proprio.henzonline007.workers.dev';
const token=()=>{try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');if(s?.token)return s.token;
for(let i=0;i<localStorage.length;i++){const v=localStorage.getItem(localStorage.key(i))||'';const ms=v.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g)||[];for(const m of ms){try{const pl=JSON.parse(atob(m.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(pl.sv!==undefined&&pl.email)return m;}catch{}}}
return null}catch{return null}};
let device=localStorage.getItem('ziezo-device');
if(!device){device=Math.random().toString(36).slice(2)+Date.now().toString(36);try{localStorage.setItem('ziezo-device',device)}catch{}}
async function ping(){try{const t=token();await fetch(BACKEND+'/presence',{method:'POST',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify({device})});}catch{}}
ping();setInterval(ping,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping();});
let panel=null,timer=null;
const fmt=n=>Number(n||0).toLocaleString('pt-BR');
function card(label,value,sub){return `<div style="background:#17171c;border:1px solid #ffffff1a;border-radius:16px;padding:16px"><div style="color:#b8b2a4;font-size:12px;text-transform:uppercase;letter-spacing:.08em">${label}</div><div style="font-size:32px;font-weight:800;color:#f5efe0;margin:4px 0">${fmt(value)}</div><div style="color:#8f8a7d;font-size:12px">${sub||''}</div></div>`;}
async function load(){
  const body=panel.querySelector('[data-body]');
  try{
    const r=await fetch(BACKEND+'/admin/stats',{headers:{Authorization:'Bearer '+token(),'X-Admin-Password':sessionStorage.getItem('ziezo-admin-pw')||''}});
    const d=await r.json();if(!r.ok)throw 0;
    const max=Math.max(1,...d.porDia.map(x=>x.n));
    body.innerHTML=`
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
      ${card('Ativos agora',d.ativosAgora,`${fmt(d.logadosAgora)} logados · ${fmt(d.visitantesAgora)} visitantes`)}
      ${card('Usuários total',d.total,`${fmt(d.migrados)} migrados · ${fmt(d.legacy)} ainda no antigo`)}
      ${card('Novos hoje',d.novosHoje,`${fmt(d.novos7)} nos últimos 7 dias`)}
      ${card('Ativos 24h',d.ativosHoje,'apareceram no site')}
      ${card('Avaliações',d.avaliacoes,'')}
      ${card('Curtidas memorial',d.likes,'')}
    </div>
    <h3 style="color:#f5efe0;margin:22px 0 8px">Cadastros por dia (14 dias)</h3>
    <div style="display:flex;align-items:flex-end;gap:6px;height:90px">${d.porDia.map(x=>`<div title="${x.d}: ${x.n}" style="flex:1;background:linear-gradient(#e8c877,#b98a2e);border-radius:6px 6px 0 0;height:${Math.max(4,x.n/max*100)}%"></div>`).join('')||'<span style="color:#8f8a7d">Sem cadastros no período</span>'}</div>
    <h3 style="color:#f5efe0;margin:22px 0 8px">Online agora</h3>
    <div style="color:#d8d2c2;font-size:14px;line-height:1.7">${d.online.map(o=>o.email||'Visitante').join('<br>')||'Ninguém nos últimos 5 min'}</div>
    <h3 style="color:#f5efe0;margin:22px 0 8px">Cadastros recentes</h3>
    <div style="color:#d8d2c2;font-size:14px;line-height:1.7">${d.recentes.map(u=>`${u.email} <span style="color:#8f8a7d">· ${String(u.created_at).slice(0,16)}${u.legacy?' · antigo':''}</span>`).join('<br>')}</div>
    <p style="color:#8f8a7d;font-size:12px;margin-top:18px">Atualiza sozinho a cada 10 segundos · ${new Date().toLocaleTimeString('pt-BR')}</p>`;
  }catch{sessionStorage.removeItem('ziezo-admin-pw');body.innerHTML='<p style="color:#e8c877">Senha errada ou sem acesso. Feche e tente de novo.</p>';}
}
function open(){
  if(panel){panel.remove();panel=null;clearInterval(timer);return;}
  panel=document.createElement('div');
  panel.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(5,5,8,.82);backdrop-filter:blur(8px);overflow:auto;padding:24px 16px';
  panel.innerHTML=`<div style="max-width:980px;margin:0 auto;background:#101014;border:1px solid #ffffff22;border-radius:22px;padding:22px">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="color:#f5efe0;margin:0">Admin · ZIEZO Stream</h2>
    <button data-close style="background:#e8c877;border:0;border-radius:999px;padding:9px 18px;font-weight:700;cursor:pointer">Fechar</button></div>
    <div data-body style="margin-top:18px;color:#d8d2c2">Carregando…</div></div>`;
  panel.querySelector('[data-close]').onclick=open;
  document.body.appendChild(panel);load();timer=setInterval(load,10000);
}
function myEmail(){try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');if(s?.user?.email)return s.user.email;const t=token();return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email||''}catch{return ''}}
function checkAdmin(){
  if(document.querySelector('[data-zo-admin]')||!document.body)return;
  
  const b=document.createElement('button');b.textContent='Admin';b.dataset.zoAdmin='1';
  b.style.cssText='position:fixed;right:16px;bottom:16px;z-index:9998;background:#e8c877;color:#141005;border:0;border-radius:999px;padding:12px 20px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45)';
  b.onclick=()=>{if(!panel&&!sessionStorage.getItem('ziezo-admin-pw')){const pw=prompt('Senha do Admin:');if(!pw)return;sessionStorage.setItem('ziezo-admin-pw',pw.trim());}open();};document.body.appendChild(b);
}
window.addEventListener('zo-admin-open',()=>{if(!panel&&!sessionStorage.getItem('ziezo-admin-pw')){const pw=prompt('Senha do Admin:');if(!pw)return;sessionStorage.setItem('ziezo-admin-pw',pw.trim());}open();});
})();


/* Correções TikTok 25/12: rolagem, série não encontrada, botão Admin */
(() => {
'use strict';
// rolagem sempre liberada fora de modal
const st=document.createElement('style');
st.textContent='html,body{overflow-y:auto!important;height:auto!important;max-height:none!important}';
(document.head||document.documentElement).appendChild(st);
// details: se falhar num tipo, tenta o outro (filme x série)
const origFetch=window.fetch.bind(window);
const origFetch2=origFetch;
window.fetch=async(input,init)=>{
  const res=await origFetch(input,init);
  try{
    const url=typeof input==='string'?input:input.url;
    if(res.ok&&url.includes('/api')&&init?.body){
      const body=JSON.parse(init.body);
      const q=(body?.query?.query||'').trim();
      if((!body?.query?.action||body.query.action==='browse')&&q){
        const data=await res.clone().json().catch(()=>null);
        if(data&&Array.isArray(data.items)&&data.items.length===0){
          const alias={'garota fofoqueira':'gossip girl','fofoqueira':'gossip girl'};
          const alt=alias[q.toLowerCase()]||q.split(' ')[0];
          if(alt&&alt.toLowerCase()!==q.toLowerCase()){
            body.query.query=alt;
            const retry=await origFetch(input,{...init,body:JSON.stringify(body)});
            if(retry.ok)return retry;
          }
        }
      }
    }
    if(res.status===404&&url.includes('/api')&&init?.body){
      const body=JSON.parse(init.body);
      if(body?.query?.action==='details'){
        body.query.type=body.query.type==='tv'?'movie':'tv';
        const retry=await origFetch(input,{...init,body:JSON.stringify(body)});
        if(retry.ok)return retry;
      }
    }
  }catch{}
  return res;
};
})();

/* Apoiar visível + Categorias por gênero */
(() => {
'use strict';
const BACKEND='https://ziezo-backend-proprio.henzonline007.workers.dev';
const GENRES=[['Ação',28],['Comédia',35],['Drama',18],['Terror',27],['Romance',10749],['Ficção',878],['Animação',16],['Crime',80],['Aventura',12],['Mistério',9648]];
function token(){try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');if(s?.token)return s.token;
for(let i=0;i<localStorage.length;i++){const v=localStorage.getItem(localStorage.key(i))||'';const ms=v.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g)||[];for(const m of ms){try{const pl=JSON.parse(atob(m.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(pl.sv!==undefined&&pl.email)return m;}catch{}}}return null}catch{return null}}
function apoiar(){
  const b=[...document.querySelectorAll('button,a')].find(e=>/apoiar/i.test(e.textContent)&&!e.dataset.zoApoio);
  if(b){b.click();return;}
  const home=[...document.querySelectorAll('button,a')].find(e=>e.textContent.trim()==='Início');
  if(home){home.click();setTimeout(apoiar,800);}
}
let panel=null;
let catType='movie',catMode='popular';
async function genre(id,name,body){
  body.innerHTML='<p style="color:#d8d2c2">Carregando…</p>';
  try{
    const r=await fetch(BACKEND+'/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:JSON.stringify({path:'tmdb',query:{action:'browse',mode:catMode,type:catType,genre:id,page:1}})});
    const d=await r.json();const items=d.items||[];
    body.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px">${items.map(i=>`<button data-title="${i.title.replace(/"/g,'')}" style="background:none;border:0;cursor:pointer;text-align:left;color:#f5efe0;padding:0"><img src="${i.poster}" alt="" style="width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:12px"><div style="font-size:13px;margin-top:6px">${i.title}</div><div style="color:#8f8a7d;font-size:12px">${i.year||''} · ★${Number(i.rating||0).toFixed(1)}</div></button>`).join('')||'<p style="color:#d8d2c2">Nada por aqui ainda.</p>'}</div>`;
    body.querySelectorAll('[data-title]').forEach(b=>b.onclick=()=>{close();const input=document.querySelector('input[type="search"],input[placeholder*="uscar" i]');const searchBtn=[...document.querySelectorAll('button')].find(e=>/buscar/i.test(e.getAttribute('aria-label')||''));if(searchBtn)searchBtn.click();setTimeout(()=>{const inp=document.querySelector('input[type="search"],input[placeholder*="uscar" i]');if(inp){const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;setter.call(inp,b.dataset.title);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));}},600);});
  }catch{body.innerHTML='<p style="color:#e8c877">Não consegui carregar. Entre na sua conta e tente de novo.</p>';}
}
function close(){if(panel){panel.remove();panel=null;}}
function openCats(){
  const h=(document.querySelector('h1')?.textContent||'').toLowerCase();
  const inSearch=/busca|pesquis/.test(h)||!!document.querySelector('input[type="search"]');
  if(/série|serie/.test(h))catType='tv'; else if(/filme/.test(h))catType='movie';
  window.__zoInSearch=inSearch;
  if(panel){close();return;}
  panel=document.createElement('div');
  panel.style.cssText='position:fixed;inset:0;z-index:99997;background:rgba(5,5,8,.85);backdrop-filter:blur(8px);overflow:auto;padding:24px 16px';
  panel.innerHTML=`<div style="max-width:980px;margin:0 auto;background:#101014;border:1px solid #ffffff22;border-radius:22px;padding:22px">
  <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="color:#f5efe0;margin:0">Categorias</h2>
  <button data-close style="background:#e8c877;border:0;border-radius:999px;padding:9px 18px;font-weight:700;cursor:pointer">Fechar</button></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 8px">
  <button data-tab="movie" style="background:#e8c877;color:#141005;border:0;border-radius:999px;padding:9px 16px;cursor:pointer;font-weight:800">Filmes</button>
  <button data-tab="tv" style="background:#1c1c22;color:#f5efe0;border:1px solid #ffffff2a;border-radius:999px;padding:9px 16px;cursor:pointer;font-weight:700">Séries</button>
  <button data-mode="now_playing" style="background:#1c1c22;color:#f5efe0;border:1px solid #ffffff2a;border-radius:999px;padding:9px 16px;cursor:pointer;font-weight:700">Recentes</button>
  <button data-mode="top_rated" style="background:#1c1c22;color:#f5efe0;border:1px solid #ffffff2a;border-radius:999px;padding:9px 16px;cursor:pointer;font-weight:700">Melhor avaliação</button>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 16px">${GENRES.map(g=>`<button data-genre="${g[1]}" data-name="${g[0]}" style="background:#1c1c22;color:#f5efe0;border:1px solid #ffffff2a;border-radius:999px;padding:9px 16px;cursor:pointer;font-weight:600">${g[0]}</button>`).join('')}</div>
  <div data-body></div></div>`;
  panel.querySelector('[data-close]').onclick=close;
  const body=panel.querySelector('[data-body]');
  let curGenre=GENRES[0][1],curName=GENRES[0][0];
  panel.querySelectorAll('[data-genre]').forEach(b=>b.onclick=()=>{curGenre=Number(b.dataset.genre);curName=b.dataset.name;genre(curGenre,curName,body);});
  if(!window.__zoInSearch)panel.querySelectorAll('[data-tab]').forEach(b=>b.style.display='none');
  panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{catType=b.dataset.tab;genre(curGenre,curName,body);});
  panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{catMode=b.dataset.mode;genre(curGenre,curName,body);});
  document.body.appendChild(panel);
  genre(GENRES[0][1],GENRES[0][0],body);
}
function add(){
  if(!document.body)return;
  const sel=[...document.querySelectorAll('select')].find(e=>/seleção do catálogo/i.test(e.textContent)||/seleção do catálogo/i.test(e.getAttribute('aria-label')||''));
  const header=document.querySelector('header');
  const nativeApoio=[...document.querySelectorAll('button,a')].some(e=>/apoiar/i.test(e.textContent)&&!e.dataset.zoApoio);
  if(nativeApoio)document.querySelector('[data-zo-apoio]')?.remove();
  if(false){
    const b=document.createElement('button');b.textContent='♡ Apoiar';b.dataset.zoApoio='1';
    b.style.cssText='background:#1c1c22;color:#e8c877;border:1px solid #e8c87766;border-radius:999px;padding:9px 16px;font-weight:800;cursor:pointer;margin-left:8px';
    b.onclick=apoiar;header.appendChild(b);
  }
  if(false){
    const b=document.createElement('button');b.textContent='Filtro ▾';b.dataset.zoCats='1';
    b.style.cssText='background:#1c1c22;color:#f5efe0;border:1px solid #ffffff2a;border-radius:999px;padding:9px 16px;font-weight:800;cursor:pointer;margin-left:8px';
    b.onclick=()=>openFilter(b,sel);const cs=getComputedStyle(sel);b.style.cssText=`background:${cs.backgroundColor};color:${cs.color};border:${cs.border};border-radius:${cs.borderRadius};padding:${cs.padding};font:${cs.font};cursor:pointer;margin-left:8px;height:${cs.height}`;sel.after(b);
  }
}
setInterval(add,1000);add();
})();


/* Estrela vira botão Comunidade no mesmo estilo do Apoiar */
(() => { const fix=()=>{ const b=[...document.querySelectorAll('button,a')].find(e=>/avaliar|comunidade/i.test(e.getAttribute('aria-label')||'')&&!e.dataset.zoCom);
 if(!b)return; b.dataset.zoCom='1'; b.querySelectorAll('span').forEach(x=>x.remove()); const sp=document.createElement('span'); sp.textContent='Comunidade'; b.appendChild(sp);
 b.style.cssText='background:transparent;color:#b9b3a4;border:1px solid #ffffff26;border-radius:12px;padding:9px 16px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;width:auto;height:auto;min-width:0;white-space:nowrap;overflow:visible'; b.querySelectorAll('svg').forEach(x=>{x.style.width='16px';x.style.height='16px';x.style.flex='none'}); };
 setInterval(fix,1000);fix(); })();


/* Filtro embutido igual Seleção do catálogo */
function openFilter(btn,sel){
 document.querySelector('[data-zo-filter]')?.remove();
 const h=(document.querySelector('h1')?.textContent||'').toLowerCase();
 const type=/série|serie/.test(h)?'tv':'movie';
 const menu=document.createElement('div');menu.dataset.zoFilter='1';
 const r=btn.getBoundingClientRect();
 menu.style.cssText=`position:absolute;top:${r.bottom+window.scrollY+6}px;left:${r.left+window.scrollX}px;z-index:99999;background:#14141a;border:1px solid #ffffff2a;border-radius:14px;padding:8px;min-width:220px;box-shadow:0 18px 40px rgba(0,0,0,.5)`;
 const opts=[['Seleção do catálogo','popular',0],['Mais recentes','now_playing',0],['Melhor avaliação','top_rated',0],
 ['Ação','popular',28],['Comédia','popular',35],['Drama','popular',18],['Terror','popular',27],['Romance','popular',10749],['Ficção','popular',878],['Animação','popular',16],['Crime','popular',80],['Aventura','popular',12],['Mistério','popular',9648]];
 menu.innerHTML=opts.map(o=>`<button data-mode="${o[1]}" data-genre="${o[2]}" style="display:block;width:100%;text-align:left;background:none;border:0;color:#f5efe0;padding:10px 12px;border-radius:9px;cursor:pointer;font-size:14px">${o[0]}</button>`).join('');
 menu.querySelectorAll('button').forEach(b=>{b.onmouseenter=()=>b.style.background='#ffffff14';b.onmouseleave=()=>b.style.background='none';
  b.onclick=async()=>{menu.remove();btn.textContent=b.textContent+' ▾';
   const grid=document.querySelector('main [class*="grid"],main [style*="grid"]')||document.querySelector('main');
   if(!grid)return; grid.innerHTML='<p style="color:#d8d2c2;padding:20px">Carregando…</p>';
   try{const tok=(()=>{try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');return s?.token}catch{return null}})();
    const res=await fetch('https://ziezo-backend-proprio.henzonline007.workers.dev/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({path:'tmdb',query:{action:'browse',mode:b.dataset.mode,type,genre:Number(b.dataset.genre),page:1}})});
    const d=await res.json();const items=d.items||[];
    grid.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;padding:8px">${items.map(i=>`<button data-t="${i.title.replace(/"/g,'')}" style="background:none;border:0;cursor:pointer;text-align:left;color:#f5efe0;padding:0"><img src="${i.poster}" style="width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:12px"><div style="font-size:13px;margin-top:6px">${i.title}</div><div style="color:#8f8a7d;font-size:12px">${i.year||''} · ★${Number(i.rating||0).toFixed(1)}</div></button>`).join('')}</div>`;
    grid.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const inp=document.querySelector('input[type="search"],input[placeholder*="uscar" i]');const sb=[...document.querySelectorAll('button')].find(e=>/buscar/i.test(e.getAttribute('aria-label')||''));if(sb)sb.click();setTimeout(()=>{const i2=document.querySelector('input[type="search"],input[placeholder*="uscar" i]');if(i2){Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(i2,x.dataset.t);i2.dispatchEvent(new Event('input',{bubbles:true}));}},500);});
   }catch{grid.innerHTML='<p style="color:#e8c877;padding:20px">Não consegui carregar.</p>';}
  };});
 document.body.appendChild(menu);
 setTimeout(()=>document.addEventListener('click',e=>{if(!menu.contains(e.target)&&e.target!==btn)menu.remove();},{once:true}),50);
}


/* Apoiar em evidência */
(() => { const fix=()=>{ const b=[...document.querySelectorAll('button,a')].find(e=>/apoiar/i.test(e.textContent)&&!e.dataset.zoApoio);
 if(!b||b.dataset.zoEv)return; b.dataset.zoEv='1';
 b.style.background='linear-gradient(135deg,#f0d48a,#d9a93f)';b.style.color='#1a1205';b.style.border='0';
 b.style.fontWeight='900';b.style.boxShadow='0 6px 20px rgba(217,169,63,.45)';b.style.padding='10px 18px'; };
 setInterval(fix,1000);fix(); })();


/* Filtros refeitos: um select só, nativo, no lugar dos antigos */
(() => {
 const GEN=[['Ação',28],['Aventura',12],['Animação',16],['Comédia',35],['Crime',80],['Drama',18],['Ficção',878],['Mistério',9648],['Romance',10749],['Terror',27]];
 async function apply(mode,genre,type){
   const grid=document.querySelector('main [class*="grid"]')||document.querySelector('main'); if(!grid)return;
   grid.innerHTML='<p style="color:#d8d2c2;padding:20px">Carregando…</p>';
   try{const tok=(()=>{try{return JSON.parse(localStorage.getItem('ziezo-session')||'null')?.token}catch{return null}})();
    const res=await fetch('https://ziezo-backend-proprio.henzonline007.workers.dev/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({path:'tmdb',query:{action:'browse',mode,type,genre,page:1}})});
    const d=await res.json();const items=d.items||[];
    grid.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;padding:8px">${items.map(i=>`<button data-t="${i.title.replace(/"/g,'')}" style="background:none;border:0;cursor:pointer;text-align:left;color:#f5efe0;padding:0"><img src="${i.poster}" style="width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:12px"><div style="font-size:13px;margin-top:6px">${i.title}</div><div style="color:#8f8a7d;font-size:12px">${i.year||''} · ★${Number(i.rating||0).toFixed(1)}</div></button>`).join('')}</div>`;
    grid.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const sb=[...document.querySelectorAll('button')].find(e=>/buscar/i.test(e.getAttribute('aria-label')||''));if(sb)sb.click();setTimeout(()=>{const i2=document.querySelector('input[type="search"],input[placeholder*="uscar" i]');if(i2){Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(i2,x.dataset.t);i2.dispatchEvent(new Event('input',{bubbles:true}));}},500);});
   }catch{grid.innerHTML='<p style="color:#e8c877;padding:20px">Não consegui carregar.</p>';}
 }
 const fix=()=>{
   const sels=[...document.querySelectorAll('select')].filter(e=>!e.dataset.zoFiltro);
   const sort=sels.find(e=>/seleção do catálogo|ordenar/i.test(e.textContent+e.getAttribute('aria-label')||''));
   if(!sort||document.querySelector('[data-zo-filtro-sel]'))return;
   const h=(document.querySelector('h1')?.textContent||'').toLowerCase();
   const type=/série|serie/.test(h)?'tv':'movie';
   const f=document.createElement('select');f.dataset.zoFiltroSel='1';f.setAttribute('aria-label','Filtro');
   f.className=sort.className; f.style.cssText=sort.style.cssText;
   f.innerHTML=`<optgroup label="Ordenar"><option value="popular|0">Seleção do catálogo</option><option value="now_playing|0">Mais recentes</option><option value="top_rated|0">Melhor avaliação</option></optgroup>
   <optgroup label="Gênero">${GEN.map(g=>`<option value="popular|${g[1]}">${g[0]}</option>`).join('')}</optgroup>`;
   f.onchange=()=>{const [mode,genre]=f.value.split('|');apply(mode,Number(genre),type);};
   sort.after(f); sort.style.display='none';
 };
 setInterval(fix,1000);fix();
})();
