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
  const key = select.value;
  if (key === currentKey) return;
  const sameTitle = true;
  currentKey = key;
  if (!sameTitle) { switches = 0; engaged = false; }
  cancel();
  if (engaged || switches >= ORDER.length - 1) return;
  timer = null; if(false) setTimeout(() => {
    if (engaged || !document.querySelector('iframe.embed-video')) return;
    const sel = document.querySelector('select[aria-label="Escolher player"]');
    if (!sel) return;
    const opts=[...sel.options].filter(o=>!o.disabled);
    const idx=opts.findIndex(o=>o.value===sel.value);
    const opt=opts[idx+1]; if(!opt) return;
    const next=opt.value;
    switches++;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, next);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    toast(`O vídeo não iniciou — trocando de player…`);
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
ping();setInterval(ping,300000);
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
    <div style="color:#d8d2c2;font-size:14px;line-height:1.7">${fmt(d.online.length)} pessoa(s) nos últimos 5 min</div>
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
  if(myEmail().toLowerCase()!=='henzonline007@gmail.com')return;
  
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

/* ZIEZO Stream — Filtro do catálogo (módulo injetado, substitui os blocos
   "Categorias", openFilter e "Filtros refeitos" do player-auto-switch-v1.js)
   Um botão só, no lugar do "Seleção do catálogo", menu suspenso embutido.
   Filmes/Séries: tipo travado na aba. Busca (lupa): filtro completão. */
(() => {
'use strict';
const BACKEND = 'https://ziezo-backend-proprio.henzonline007.workers.dev';
const GENRES = [['Ação',28],['Aventura',12],['Animação',16],['Comédia',35],['Crime',80],
  ['Documentário',99],['Drama',18],['Família',10751],['Fantasia',14],['Ficção científica',878],
  ['Guerra',10752],['História',36],['Mistério',9648],['Música',10402],['Romance',10749],
  ['Terror',27],['Thriller',53],['Doramas',999001]];
/* gêneros de série têm ids próprios no TMDB */
const GENRES_TV = {28:10759,12:10759,14:10765,878:10765,27:9648,53:9648,10752:10768,36:10768,10402:0,99:99};
const SORTS = [['Seleção do catálogo','popular'],['Mais recentes','now_playing'],['Melhor avaliação','top_rated']];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const token = () => { try { return JSON.parse(localStorage.getItem('ziezo-session') || 'null')?.token || null; } catch { return null; } };

const css = document.createElement('style');
css.textContent = `
.zo-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.zo-filter{position:relative;margin-left:auto}
.zo-filter-btn{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 14px;
  background:#17171d;color:#f5efe0;border:1px solid #ffffff24;border-radius:12px;
  font:600 14px/1 system-ui;cursor:pointer;white-space:nowrap}
.zo-filter-btn:hover{border-color:#e8c87788}
.zo-filter-btn .zo-dot{width:7px;height:7px;border-radius:50%;background:#e8c877;display:none}
.zo-filter-btn.ativo .zo-dot{display:block}
.zo-filter-btn svg{opacity:.7;transition:transform .18s}
.zo-filter-btn[aria-expanded="true"] svg{transform:rotate(180deg)}
.zo-menu{position:absolute;top:calc(100% + 8px);right:0;z-index:9999;width:min(300px,88vw);
  max-height:min(70vh,560px);overflow:auto;background:#14141a;border:1px solid #ffffff26;
  border-radius:16px;padding:14px;box-shadow:0 24px 60px rgba(0,0,0,.55)}
.zo-menu h4{margin:14px 2px 8px;color:#8f8a7d;font:700 11px system-ui;letter-spacing:.1em;text-transform:uppercase}
.zo-menu h4:first-child{margin-top:2px}
.zo-chips{display:flex;flex-wrap:wrap;gap:7px}
.zo-chip{background:#1d1d24;color:#e9e2d0;border:1px solid #ffffff1f;border-radius:999px;
  padding:8px 13px;font:600 13px system-ui;cursor:pointer}
.zo-chip:hover{border-color:#e8c87777}
.zo-chip[aria-pressed="true"]{background:#e8c877;color:#1a1205;border-color:#e8c877}
.zo-menu-foot{display:flex;gap:8px;margin-top:16px}
.zo-menu-foot button{flex:1;height:40px;border-radius:11px;font:700 14px system-ui;cursor:pointer}
.zo-clear{background:transparent;color:#d8d2c2;border:1px solid #ffffff2a}
.zo-apply{background:linear-gradient(135deg,#f0d48a,#d9a93f);color:#1a1205;border:0}
.zo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px;padding:6px 0 24px}
.zo-card{background:none;border:0;padding:0;cursor:pointer;text-align:left;color:#f5efe0;font-family:system-ui}
.zo-card img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:14px;background:#1c1c22;display:block}
.zo-card:hover img{outline:2px solid #e8c87766;outline-offset:-2px}
.zo-card b{display:block;font-size:13.5px;font-weight:600;margin:8px 2px 2px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zo-card span{color:#8f8a7d;font-size:12px;margin:0 2px}
.zo-skel{aspect-ratio:2/3;border-radius:14px;background:linear-gradient(100deg,#1a1a20 40%,#23232c 50%,#1a1a20 60%);
  background-size:200% 100%;animation:zo-sh 1.2s infinite}
@keyframes zo-sh{to{background-position:-200% 0}}
.zo-msg{color:#d8d2c2;font:500 15px system-ui;padding:28px 4px}
.zo-more{display:block;margin:4px auto 28px;height:42px;padding:0 26px;border-radius:999px;
  background:#1d1d24;color:#f5efe0;border:1px solid #ffffff2a;font:700 14px system-ui;cursor:pointer}
@media (max-width:640px){.zo-grid{grid-template-columns:repeat(3,1fr);gap:14px 10px}
  .zo-filter{margin-left:0}.zo-filter-btn{height:40px}}
@media (prefers-reduced-motion:reduce){.zo-skel{animation:none}.zo-filter-btn svg{transition:none}}`;
document.head.appendChild(css);

/* ---------- estado por tela ---------- */
let state = null; // {kind:'movie'|'tv'|'search', type, mode, genre, page, items, grid, original, btn, menu}
const isDefault = s => s.mode === 'popular' && !s.genre && (s.kind !== 'search' || s.type === 'all');

function label(s) {
  if (isDefault(s)) return 'Filtro';
  const parts = [];
  if (s.kind === 'search' && s.type !== 'all') parts.push(s.type === 'movie' ? 'Filmes' : 'Séries');
  const g = GENRES.find(x => x[1] === s.genre);
  if (g) parts.push(g[0]);
  if (s.mode !== 'popular') parts.push(SORTS.find(x => x[1] === s.mode)[0]);
  return parts.join(' · ') || 'Filtro';
}

async function browse(type, mode, genre, page) {
  const gid = type === 'tv' ? (GENRES_TV[genre] ?? genre) : genre;
  const r = await fetch(BACKEND + '/api', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
    body: JSON.stringify({ path: 'tmdb', query: { action: 'browse', mode, type, genre: gid, page } }) });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).items || [];
}

function card(i) {
  return `<button class="zo-card" data-t="${esc(i.title)}">
    <img src="${esc(i.poster)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
    <b>${esc(i.title)}</b><span>${esc(i.year || '')}${i.year ? ' · ' : ''}★ ${Number(i.rating || 0).toFixed(1)}</span></button>`;
}

async function apply(append = false) {
  const s = state; if (!s) return;
  s.btn.querySelector('.zo-label').textContent = label(s);
  s.btn.classList.toggle('ativo', !isDefault(s));
  if (isDefault(s) && !append) { restore(); return; }
  if (!append) { s.page = 1; s.items = []; showGrid(); s.grid.innerHTML =
    Array.from({length: 12}, () => '<div class="zo-skel"></div>').join(''); }
  try {
    let items;
    if (s.type === 'all') { // busca completão: filmes + séries mesclados
      const [a, b] = await Promise.all([browse('movie', s.mode, s.genre, s.page),
                                        browse('tv', s.mode, s.genre, s.page)]);
      items = [...a, ...b].sort((x, y) => (y.rating || 0) - (x.rating || 0));
    } else items = await browse(s.type, s.mode, s.genre, s.page);
    if (state !== s) return; // trocou de aba no meio
    s.items = append ? [...s.items, ...items] : items;
    s.grid.innerHTML = s.items.length ? s.items.map(card).join('')
      : '<p class="zo-msg">Nada encontrado com esse filtro. Tente outro gênero.</p>';
    s.more.style.display = items.length >= 18 ? '' : 'none';
    s.grid.querySelectorAll('.zo-card').forEach(c => c.onclick = () => openTitle(c.dataset.t));
  } catch {
    if (state === s) s.grid.innerHTML =
      '<p class="zo-msg">Não consegui carregar. Confira sua conexão e toque em Aplicar de novo.</p>';
  }
}

function showGrid() {
  const s = state;
  if (s.original) s.original.style.display = 'none';
  s.wrap.style.display = '';
}
function restore() { // volta à grade original do site, sem destruir o React
  const s = state; if (!s) return;
  s.wrap.style.display = 'none';
  if (s.original) s.original.style.display = '';
}

function openTitle(title) {
  const sb = [...document.querySelectorAll('button')]
    .find(e => /buscar/i.test(e.getAttribute('aria-label') || ''));
  if (sb) sb.click();
  setTimeout(() => {
    const inp = document.querySelector('input[type="search"],input[placeholder*="uscar" i]');
    if (!inp) return;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(inp, title);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }, 500);
}

/* ---------- menu ---------- */
function chip(text, pressed, fn) {
  const b = document.createElement('button');
  b.className = 'zo-chip'; b.type = 'button'; b.textContent = text;
  b.setAttribute('aria-pressed', String(!!pressed));
  b.onclick = () => { fn(); paintMenu(); };
  return b;
}
function paintMenu() {
  const s = state, m = s.menu; m.innerHTML = '';
  const sec = (title, chips) => {
    const h = document.createElement('h4'); h.textContent = title; m.appendChild(h);
    const row = document.createElement('div'); row.className = 'zo-chips';
    chips.forEach(c => row.appendChild(c)); m.appendChild(row);
  };
  if (s.kind === 'search') sec('Tipo', [
    chip('Tudo', s.type === 'all', () => s.type = 'all'),
    chip('Filmes', s.type === 'movie', () => s.type = 'movie'),
    chip('Séries', s.type === 'tv', () => s.type = 'tv')]);
  sec('Ordenar', SORTS.map(([t, v]) => chip(t, s.mode === v, () => s.mode = v)));
  sec('Gênero', [chip('Todos', !s.genre, () => s.genre = 0),
    ...GENRES.map(([t, v]) => chip(t, s.genre === v, () => s.genre = v))]);
  const foot = document.createElement('div'); foot.className = 'zo-menu-foot';
  const clear = document.createElement('button'); clear.className = 'zo-clear'; clear.textContent = 'Limpar';
  clear.onclick = () => { s.mode = 'popular'; s.genre = 0; if (s.kind === 'search') s.type = 'all';
    closeMenu(); apply(); };
  const ok = document.createElement('button'); ok.className = 'zo-apply'; ok.textContent = 'Aplicar';
  ok.onclick = () => { closeMenu(); apply(); };
  foot.append(clear, ok); m.appendChild(foot);
}
function closeMenu() {
  if (!state) return;
  state.menu.remove(); state.btn.setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', e => {
  if (state && !e.target.closest('.zo-filter')) closeMenu();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ---------- montagem na barra ---------- */
function mount(anchor, kind) {
  const bar = anchor.parentElement;
  bar.classList.add('zo-toolbar');
  const wrap = document.createElement('div'); wrap.className = 'zo-filter'; wrap.dataset.zoFiltro = '1';
  const btn = document.createElement('button');
  btn.className = 'zo-filter-btn'; btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Filtro do catálogo');
  btn.innerHTML = `<span class="zo-dot"></span><span class="zo-label">Filtro</span>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>`;
  wrap.appendChild(btn);
  anchor.after(wrap);

  const gridWrap = document.createElement('div'); gridWrap.style.display = 'none';
  const grid = document.createElement('div'); grid.className = 'zo-grid';
  const more = document.createElement('button'); more.className = 'zo-more';
  more.textContent = 'Carregar mais'; more.style.display = 'none';
  gridWrap.append(grid, more);
  const original = document.querySelector('main [class*="grid"]');
  (original?.parentElement || document.querySelector('main')).appendChild(gridWrap);

  state = { kind, type: kind === 'search' ? 'all' : kind, mode: 'popular', genre: 0,
            page: 1, items: [], btn, menu: null, wrap: gridWrap, grid, more, original };
  more.onclick = () => { state.page++; apply(true); };
  btn.onclick = () => {
    if (state.menu?.isConnected) { closeMenu(); return; }
    state.menu = document.createElement('div'); state.menu.className = 'zo-menu';
    state.menu.setAttribute('role', 'dialog'); state.menu.setAttribute('aria-label', 'Filtro');
    wrap.appendChild(state.menu); btn.setAttribute('aria-expanded', 'true'); paintMenu();
  };
}

function sync() {
  if (document.querySelector('[data-zo-filtro]')) return;
  const h = (document.querySelector('h1')?.textContent || '').toLowerCase();
  const sort = [...document.querySelectorAll('select')]
    .find(e => /seleção do catálogo|ordenar/i.test(e.textContent + (e.getAttribute('aria-label') || '')));
  if (sort && /filme|série|serie/.test(h)) {
    /* esconde categoria + ordenação antigas; Atualizar fica */
    [...document.querySelectorAll('select')].forEach(e => { e.style.display = 'none'; });
    mount(sort, /série|serie/.test(h) ? 'tv' : 'movie');
    return;
  }
  const search = document.querySelector('input[type="search"],input[placeholder*="uscar" i]');
  if (search && /busca|pesquis/.test(h)) mount(search, 'search');
}
new MutationObserver(() => { if (!document.querySelector('[data-zo-filtro]')) { state = null; sync(); } })
  .observe(document.documentElement, { childList: true, subtree: true });
sync();
})();

/* Layout refeito 10 agentes: tokens+cabecalho+home+mobile */
(() => { const st=document.createElement('style');st.id='zo-layout-v2';
st.textContent=`/* ZIEZO Stream — HOME refeita (proposta, não publicada)
   Princípio: uma coluna, um ritmo. Nada flutua, nada compete.
   Ordem: hero enxuto → memorial (faixa fina) → Continue → fileiras.
   Dark sólido + dourado só em ação/destaque. Sem glow, sem gradiente decorativo. */

:root{
  --zo-bg:#0b0b0e; --zo-surface:#141419; --zo-surface-2:#1b1b22;
  --zo-text:#f5efe0; --zo-muted:#a49d8c; --zo-faint:#6f6a5e;
  --zo-gold:#e8c877; --zo-gold-strong:#d9a93f; --zo-on-gold:#1a1205;
  --zo-line:rgba(255,255,255,.08);
  --zo-page-x:clamp(16px,4vw,56px);      /* respiro lateral único da página */
  --zo-section-gap:40px;                  /* entre blocos */
  --zo-row-gap:14px;                      /* entre cards da fileira */
  --zo-radius:14px;
}

/* ---------- estrutura ---------- */
.premium-home .home-content{
  max-width:1440px; margin:0 auto;
  padding:0 var(--zo-page-x) 72px;
  display:flex; flex-direction:column; gap:var(--zo-section-gap);
}
.premium-home section{margin:0} /* o gap do pai manda; sem margem dupla */

/* ---------- títulos de fileira ---------- */
.premium-home h2{
  font-size:20px; line-height:1.2; font-weight:800; letter-spacing:-.01em;
  color:var(--zo-text); margin:0 0 14px;
}
.premium-home h2 + p{color:var(--zo-muted);font-size:14px;margin:-8px 0 14px}

/* ---------- memorial: faixa fina integrada, não card solto ---------- */
.zo-memorial{width:100%}
.zo-memorial-button{
  width:100%; display:flex; align-items:center; gap:16px;
  padding:12px 18px; text-align:left; cursor:pointer;
  background:var(--zo-surface); border:1px solid var(--zo-line);
  border-radius:var(--zo-radius); color:var(--zo-text);
  transition:border-color .18s ease, background .18s ease;
}
.zo-memorial-button:hover{border-color:rgba(232,200,119,.45);background:var(--zo-surface-2)}
.zo-memorial-button img{width:72px;height:52px;object-fit:cover;border-radius:9px;flex:none}
.zo-memorial-text{font-size:15px;font-weight:700;flex:1;min-width:0}
.zo-memorial-like{
  display:inline-flex;align-items:center;gap:7px;flex:none;
  color:var(--zo-gold);font-weight:800;font-size:15px;
  padding:8px 14px;border:1px solid rgba(232,200,119,.4);border-radius:999px;
}
.zo-memorial-button[aria-pressed="true"] .zo-memorial-like{
  background:var(--zo-gold);color:var(--zo-on-gold);border-color:var(--zo-gold);
}
.zo-memorial-status{display:block;color:var(--zo-muted);font-size:13px;margin-top:8px}
.zo-memorial-status:empty{display:none}

/* ---------- fileiras de pôsteres ---------- */
/* Card 2:3 fixo por breakpoint; fileira rola na horizontal com snap,
   sem barra visível e sem cortar a sombra do hover. */
.premium-home .rail,
.premium-home [class*="row"]{
  display:flex; gap:var(--zo-row-gap);
  overflow-x:auto; scroll-snap-type:x proximity;
  padding:4px 2px 10px; scrollbar-width:none;
}
.premium-home .rail::-webkit-scrollbar{display:none}
.premium-home .title-card{
  flex:0 0 168px; scroll-snap-align:start; /* desktop */
}
@media (max-width:900px){.premium-home .title-card{flex-basis:140px}}
@media (max-width:560px){
  :root{--zo-section-gap:30px;--zo-row-gap:10px}
  .premium-home .title-card{flex-basis:118px}
  .premium-home h2{font-size:18px}
  .zo-memorial-button{gap:12px;padding:10px 14px}
  .zo-memorial-button img{width:56px;height:42px}
  .zo-memorial-text{font-size:14px}
}
.premium-home .title-card img{
  width:100%; aspect-ratio:2/3; object-fit:cover; display:block;
  border-radius:var(--zo-radius); background:var(--zo-surface-2);
}
.premium-home .title-card{transition:transform .18s ease}
.premium-home .title-card:hover{transform:translateY(-3px)}
.premium-home .title-card:focus-visible{outline:2px solid var(--zo-gold);outline-offset:3px;border-radius:var(--zo-radius)}

/* título/ano sob o pôster: 2 linhas no máximo, sem empurrar a fileira */
.premium-home .title-card .title{
  margin-top:8px;font-size:13.5px;font-weight:650;line-height:1.3;color:var(--zo-text);
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
}
.premium-home .title-card .meta{margin-top:2px;font-size:12px;color:var(--zo-faint)}

/* Continue: card deitado 16:9, maior que pôster — é o que a pessoa veio fazer */
.premium-home .landscape-card{flex:0 0 min(320px,82vw)}
.premium-home .landscape-card img{aspect-ratio:16/9}
/* barra de progresso fina dourada, colada na base da thumb */
.premium-home .landscape-card .progress{height:3px;background:rgba(255,255,255,.18);border-radius:0 0 var(--zo-radius) var(--zo-radius)}
.premium-home .landscape-card .progress > i{display:block;height:100%;background:var(--zo-gold)}

/* ---------- regras anti-bagunça ---------- */
/* 1. Nenhum botão fixed na home (Admin vai pro rodapé, Apoiar/Comunidade no header).
   2. Dourado preenchido só no Apoiar e no estado curtido do memorial.
   3. Sem box-shadow colorida, sem backdrop-blur em conteúdo, sem marquee/selo.
   4. Um tamanho de título de seção (20px) e um respiro lateral pra página toda. */
@media (prefers-reduced-motion:reduce){
  .premium-home .title-card,.zo-memorial-button{transition:none}
  .premium-home .title-card:hover{transform:none}
}

header{position:sticky;top:0;z-index:900;background:rgba(10,10,13,.96);border-bottom:1px solid #ffffff14}
@media(max-width:768px){header nav{overflow-x:auto;scrollbar-width:none}main{padding-bottom:calc(76px + env(safe-area-inset-bottom))}main [class*="grid"]{grid-template-columns:repeat(3,1fr)!important;gap:10px!important}}
:focus-visible{outline:2px solid #e8c877;outline-offset:2px}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.appendChild(st);
const fix=()=>{
 document.querySelectorAll('[data-zo-apoio],[data-zo-cats],[data-zo-filter]').forEach(e=>e.remove());
 const head=document.querySelector('header'); if(!head)return;
 const bs=[...head.querySelectorAll('button,a')];
 const ap=bs.find(e=>/apoiar/i.test(e.textContent));
 if(ap)ap.style.cssText='background:linear-gradient(135deg,#f0d48a,#d9a93f);color:#1a1205;border:0;border-radius:12px;padding:10px 18px;font-weight:900;cursor:pointer;box-shadow:0 6px 20px rgba(217,169,63,.4);white-space:nowrap';
 const star=bs.find(e=>/avaliar|comunidade/i.test(e.getAttribute('aria-label')||''));
 if(star){ if(!/comunidade/i.test(star.textContent))star.innerHTML='☆ Comunidade';
  star.style.cssText='background:transparent;color:#b9b3a4;border:1px solid #ffffff26;border-radius:12px;padding:10px 16px;font-weight:600;cursor:pointer;white-space:nowrap;width:auto;height:auto'; }
};
fix(); })();

/* Inovação visual: cinema premium */
(() => { const st=document.createElement('style');st.id='zo-inova';
st.textContent=`
body{background:radial-gradient(1200px 600px at 80% -10%,rgba(232,200,119,.10),transparent 60%),radial-gradient(900px 500px at 0% 0%,rgba(120,90,255,.08),transparent 55%),#08090b!important}
header{backdrop-filter:blur(16px) saturate(1.4);background:rgba(10,10,13,.72)!important}
main h2{letter-spacing:-.02em}
main img{border-radius:14px;transition:transform .25s ease,box-shadow .25s ease}
@media(hover:hover){main button:hover img,main a:hover img{transform:translateY(-4px) scale(1.02);box-shadow:0 18px 36px rgba(0,0,0,.55),0 0 0 1px rgba(232,200,119,.35)}}
.zo-memorial{border:1px solid rgba(232,200,119,.28)!important;background:linear-gradient(90deg,rgba(232,200,119,.10),rgba(255,255,255,.03))!important;border-radius:18px!important}
select,button{transition:filter .15s,transform .15s}
button:active{transform:scale(.98)}
::-webkit-scrollbar{width:10px;height:8px}::-webkit-scrollbar-thumb{background:#2a2a33;border-radius:99px}::-webkit-scrollbar-thumb:hover{background:#e8c877}
`;
document.head.appendChild(st); })();

/* EmbedMovies primeiro: é o que toca */
(() => { let done=''; const fix=()=>{ const sel=document.querySelector('select[aria-label="Escolher player"]'); if(!sel)return;
 const opt=[...sel.options].find(o=>/embedmovies/i.test(o.textContent)); if(!opt)return;
 const key=location.href+document.querySelector('iframe')?.title;
 if(done===key)return; done=key;
 if(sel.value!==opt.value){ const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
  setter.call(sel,opt.value); sel.dispatchEvent(new Event('change',{bubbles:true})); } };
 new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true}); fix(); })();

/* Menos cheguei: discreto */
(() => { const st=document.createElement('style');st.id='zo-discreto';
st.textContent=`
body{background:#0b0b0e!important}
header{background:rgba(11,11,14,.94)!important;backdrop-filter:none}
main button:hover img,main a:hover img{transform:none;box-shadow:none}
.zo-memorial{background:#121218!important;border-color:#ffffff1a!important}
`;
document.head.appendChild(st); })();

/* Apoiar bonito + memorial nao some no hover */
(() => { const st=document.createElement('style');st.id='zo-apoiar2';
st.textContent=`
.zo-memorial,.zo-memorial:hover,.zo-memorial button,.zo-memorial button:hover{opacity:1!important;visibility:visible!important;transform:none!important}
`;
document.head.appendChild(st);
const fix=()=>{const head=document.querySelector('header');if(!head)return;
 const ap=[...head.querySelectorAll('button,a')].find(e=>/apoiar/i.test(e.textContent));
 if(ap)ap.style.cssText='background:#e8c877;color:#171106;border:0;border-radius:999px;padding:9px 18px;font-weight:800;font-size:14px;cursor:pointer;white-space:nowrap;box-shadow:none;display:inline-flex;align-items:center;gap:6px;height:40px';};
fix(); })();

/* Tela cheia no celular */
(() => { const fix=()=>{ document.querySelectorAll('iframe').forEach(f=>{
 f.setAttribute('allowfullscreen',''); f.setAttribute('allow',(f.getAttribute('allow')||'')+'; fullscreen; autoplay; encrypted-media'); });
 document.querySelectorAll('button').forEach(b=>{ if(/tela cheia/i.test(b.textContent+b.getAttribute('aria-label')||'')&&!b.dataset.zoFs){
  b.dataset.zoFs='1'; b.addEventListener('click',()=>{ const w=b.closest('.player-modal')||document.querySelector('iframe')?.parentElement;
   const el=document.querySelector('iframe')||w; if(el&&!document.fullscreenElement){ (el.requestFullscreen||el.webkitRequestFullscreen)?.call(el); } },true); } }); };
 new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true}); fix(); })();

/* Apoiar e Comunidade como era antes */
(() => { const fix=()=>{const head=document.querySelector('header');if(!head)return;
 const bs=[...head.querySelectorAll('button,a')];
 const ap=bs.find(e=>/apoiar/i.test(e.textContent));
 if(ap)ap.style.cssText='background:rgba(232,200,119,.08);color:#e8c877;border:1px solid rgba(232,200,119,.55);border-radius:12px;padding:9px 16px;font-weight:700;cursor:pointer;white-space:nowrap;height:auto;display:inline-flex;align-items:center;gap:6px';
 const star=bs.find(e=>/avaliar|comunidade/i.test(e.getAttribute('aria-label')||''));
 if(star){star.style.cssText='background:transparent;color:#b9b3a4;border:1px solid #ffffff26;border-radius:12px;padding:9px 16px;font-weight:600;cursor:pointer;white-space:nowrap;width:auto;height:auto;display:inline-flex;align-items:center;gap:6px';
  if(!/comunidade/i.test(star.textContent))star.innerHTML='☆ Comunidade';}};
fix(); })();

/* Cabecalho estreito nao quebra */
(() => { const st=document.createElement('style');
st.textContent=`header button,header a{flex:none}
@media(max-width:900px){header{overflow-x:auto;scrollbar-width:none}}`;
document.head.appendChild(st); })();

/* Memorial hover + Apoiar original */
(() => { const st=document.createElement('style');
st.textContent=`
.zo-memorial button:hover{background:#17171d!important;color:#f5efe0!important}
.zo-memorial button:hover *{color:#f5efe0!important;fill:none!important}
.zo-memorial-like,.zo-memorial-number{color:#e8c877!important}
.zo-memorial button:hover .zo-memorial-like,.zo-memorial button:hover .zo-memorial-number{color:#e8c877!important}
`;
document.head.appendChild(st);
const fix=()=>{const head=document.querySelector('header');if(!head)return;
 const ap=[...head.querySelectorAll('button,a')].find(e=>/apoiar/i.test(e.textContent));
 if(ap)ap.style.cssText='background:transparent;color:#e8c877;border:1px solid rgba(232,200,119,.55);border-radius:12px;padding:9px 16px;font-weight:700;cursor:pointer;white-space:nowrap;height:auto;width:auto;display:inline-flex;align-items:center;gap:6px;box-shadow:none';};
fix(); })();

/* Admin visivel no rodape */
(() => { const fix=()=>{ let b=document.querySelector('[data-zo-admin]');
 const f=document.querySelector('footer'); if(!f)return;
 if(!b){b=document.createElement('button');b.textContent='Admin';b.dataset.zoAdmin='1';
  b.onclick=()=>window.dispatchEvent(new Event('zo-admin-open'));}
 b.style.cssText='background:transparent;color:#e8c877;border:1px solid rgba(232,200,119,.45);border-radius:999px;padding:8px 16px;font-weight:700;cursor:pointer;margin:8px;display:inline-block';
 if(b.parentElement!==f)f.appendChild(b); };
 fix(); })();

/* Memorial sempre visivel */
(() => { const st=document.createElement('style');
st.textContent=`.zo-memorial{display:block!important;opacity:1!important;visibility:visible!important;position:relative!important;z-index:5}
.zo-memorial-button{display:flex!important;align-items:center;gap:14px;width:100%;background:#121218;color:#f5efe0;border:1px solid #ffffff1f;border-radius:16px;padding:12px 16px;cursor:pointer;text-align:left}
.zo-memorial-button:hover{background:#17171f!important;color:#f5efe0!important}
.zo-memorial-text{flex:1;font-weight:700}
.zo-memorial-like{display:inline-flex;align-items:center;gap:6px;color:#e8c877!important;font-weight:800}`;
document.head.appendChild(st); })();

/* Apoiar estatico, sem piscar */
(() => { const st=document.createElement('style');
st.textContent=`header button,header a{transition:none!important}`;
document.head.appendChild(st); })();

/* Memorial curtido legivel */
(() => { const st=document.createElement('style');
st.textContent=`.zo-memorial-button[aria-pressed="true"] .zo-memorial-like{background:#e8c877!important;color:#171106!important;border-radius:999px;padding:8px 14px}
.zo-memorial-button[aria-pressed="true"] .zo-memorial-number{color:#171106!important}
.zo-memorial-button[aria-pressed="false"] .zo-memorial-like{background:transparent;color:#e8c877!important;border:1px solid rgba(232,200,119,.45);border-radius:999px;padding:8px 14px}`;
document.head.appendChild(st); })();

/* Memorial sem mudanca no hover */
(() => { const st=document.createElement('style');
st.textContent=`.zo-memorial,.zo-memorial:hover{background:#121218!important;border-color:#ffffff1a!important}
.zo-memorial-button,.zo-memorial-button:hover{background:transparent!important;color:#f5efe0!important;box-shadow:none!important;transform:none!important}
.zo-memorial-button:hover .zo-memorial-like{color:inherit!important}`;
document.head.appendChild(st); })();

/* Admin so no email do Henzo */
(() => { const email=()=>{try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');if(s?.user?.email)return s.user.email;
for(let i=0;i<localStorage.length;i++){const v=localStorage.getItem(localStorage.key(i))||'';const ms=v.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g)||[];for(const m of ms){try{const pl=JSON.parse(atob(m.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(pl.email)return pl.email}catch{}}}}catch{}return ''};
const gate=()=>{const ok=email().toLowerCase()==='henzonline007@gmail.com';
document.querySelectorAll('[data-zo-admin]').forEach(b=>b.style.display=ok?'':'none');};
setInterval(gate,1500);gate(); })();

/* Memorial contido, sem esticar */
(() => { const st=document.createElement('style');
st.textContent=`.zo-memorial{max-width:760px!important;margin:14px auto!important}
.zo-memorial-button img{width:72px!important;height:52px!important;object-fit:cover!important;flex:none!important}
.zo-memorial-text{flex:1!important;text-align:left!important}`;
document.head.appendChild(st); })();

/* Memorial largura certa */
(() => { const st=document.createElement('style');
st.textContent=`.zo-memorial{width:min(760px,calc(100% - 32px))!important;max-width:760px!important;margin:14px auto!important;box-sizing:border-box!important;overflow:hidden!important}
.zo-memorial-button{width:100%!important;box-sizing:border-box!important}
.zo-memorial-like{flex:none!important;margin-left:auto!important}`;
document.head.appendChild(st); })();

/* ============================================================
   ZIEZO STREAM — Correção: temporada não reseta / clique no celular
   (arquivo de preparação — NÃO publicado)

   PROBLEMA
   1) Ao sair do player ("Trocar episódio ou temporada") a tela de
      detalhes remonta e o estado React da temporada volta pra 1ª
      (useState("") + effect que escolhe a primeira season_number>0).
   2) A correção v43 tentava restaurar com `sel.value = saved` +
      dispatchEvent('change'). Num <select> CONTROLADO pelo React
      isso não funciona: a atribuição direta atualiza o "value
      tracker" interno do React, que então enxerga o evento como
      "sem mudança" e ignora o onChange. Resultado: continua na T1.
   3) A chave da v43 era pathname+search — numa SPA isso é igual
      pra todas as séries, então a temporada de uma vazava pra outra.
   4) No celular o alvo de toque era pequeno (min-height 36–44px,
      fonte <16px em algumas regras = zoom automático no iOS e
      clique impreciso).

   CORREÇÃO (este arquivo)
   - Restaura usando o setter NATIVO do HTMLSelectElement (bypassa
     o value tracker) + eventos input/change — o React aceita.
   - Chave por título (h1 da página + assinatura das opções), em
     localStorage com validade de 30 dias: voltar do player ou
     reabrir a série mantém a temporada escolhida, sem vazar
     entre séries diferentes.
   - Salva também ao clicar num episódio (garante a temporada do
     episódio assistido mesmo se o change não tiver sido ouvido).
   - MutationObserver (sem setInterval): só age quando o seletor
     (re)aparece; retenta por até ~2,5s se o React reverter, e
     para na hora se o usuário tocar/mudar manualmente.
   - CSS: alvo de toque ≥48px, fonte 16px (sem zoom no iOS),
     pointer-events/touch-action explícitos, largura contida.

   COMO INTEGRAR (quando o Henzo aprovar publicar)
   1) Em publish/stream/assets/player-auto-switch-v1.js, APAGAR o
      bloco final "Temporada nao reseta ao voltar do player"
      (a v43) e colar o conteúdo deste arquivo no lugar.
      (Alternativa: salvar como assets/fix-temporada-v1.js e
      adicionar <script src="/stream/assets/fix-temporada-v1.js?v=1">
      no index.html ANTES do bundle module — mas colar no script
      injetado existente é menos um request e segue o padrão atual.)
   2) Subir a versão no index.html: player-auto-switch-v1.js?v=44
   3) Publicar pelo fluxo normal (branch + PR em
      ziezobr/ziezobr.github.io, só pasta stream/).
   4) Testar: Teen Wolf T4 → abrir episódio → "Trocar episódio ou
      temporada" → tem que voltar na T4; trocar pra T2, sair e
      voltar → T2; abrir outra série → temporada dela, sem herdar;
      no celular, tocar no seletor abre a lista nativa e aplica.
   ============================================================ */
(() => {
  if (window.__zoSeasonFix) return;
  window.__zoSeasonFix = 1;

  /* ---------- CSS: clique/toque confiável no celular ---------- */
  const st = document.createElement('style');
  st.textContent = `
    .tmdb-details .episode-head{position:relative}
    select[aria-label="Selecionar temporada"]{
      pointer-events:auto!important;
      touch-action:manipulation;
      -webkit-tap-highlight-color:transparent;
      min-height:48px!important;
      font-size:16px!important;
      max-width:100%!important;
      padding:12px 36px 12px 14px!important;
      cursor:pointer;
      position:relative;
      z-index:2;
    }`;
  document.head.appendChild(st);

  /* ---------- armazenamento por título ---------- */
  const PREFIX = 'zo-season:';
  const TTL = 30 * 24 * 60 * 60 * 1000;

  const titleKey = (sel) => {
    const h = document.querySelector('h1')?.textContent?.trim().toLowerCase() || '';
    const sig = [...sel.options].map(o => o.value).join(',');
    return PREFIX + h + '|' + sig;
  };
  const load = (sel) => {
    try {
      const raw = localStorage.getItem(titleKey(sel));
      if (!raw) return null;
      const { v, t } = JSON.parse(raw);
      if (!v || Date.now() - t > TTL) return null;
      return String(v);
    } catch { return null; }
  };
  const save = (sel) => {
    try {
      localStorage.setItem(titleKey(sel),
        JSON.stringify({ v: sel.value, t: Date.now() }));
    } catch {}
  };

  const isSeasonSelect = (el) =>
    el instanceof HTMLSelectElement &&
    (el.getAttribute('aria-label') === 'Selecionar temporada' ||
     [...el.options].some(o => /temporada|especiais/i.test(o.textContent)));

  /* ---------- aplicar valor num select controlado pelo React ---------- */
  const nativeSetter =
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  const applyValue = (sel, value) => {
    if (nativeSetter) nativeSetter.call(sel, value);
    else sel.value = value;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };

  /* ---------- salvar escolha do usuário ---------- */
  let lastUserTouch = 0;
  document.addEventListener('pointerdown', (e) => {
    if (isSeasonSelect(e.target)) lastUserTouch = Date.now();
  }, true);
  document.addEventListener('change', (e) => {
    if (isSeasonSelect(e.target)) save(e.target);
  }, true);
  // Clicar num episódio também grava a temporada atual (a do episódio).
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.episode-list')) return;
    const sel = document.querySelector('select[aria-label="Selecionar temporada"]');
    if (sel) save(sel);
  }, true);

  /* ---------- restaurar quando o seletor (re)aparece ---------- */
  const handled = new WeakSet();
  const restore = (sel) => {
    if (handled.has(sel)) return;
    handled.add(sel);
    const saved = load(sel);
    if (!saved || sel.value === saved) return;
    if (![...sel.options].some(o => o.value === saved)) return;
    const born = Date.now();
    const attempt = () => {
      if (!sel.isConnected) return;
      if (sel.value === saved) return;               // já aplicou
      if (Date.now() - lastUserTouch < 3000) return;  // usuário mexeu: não brigar
      if (Date.now() - born > 2500) return;           // janela de restauração acabou
      applyValue(sel, saved);
      setTimeout(attempt, 350);                       // React pode reverter 1x
    };
    attempt();
  };

  const scan = () =>
    document.querySelectorAll('select').forEach(sel => {
      if (isSeasonSelect(sel)) restore(sel);
    });

  new MutationObserver(scan).observe(document.documentElement,
    { childList: true, subtree: true });
  scan();
})();

;(()=>{const st=document.createElement('style');st.textContent='/* Correção 2 — seletor de temporada tocável no celular (360–430px)\n   Preparado, NÃO publicado. Classes reais do bundle:\n   .series-episodes > .episode-head > h3 + select[aria-label="Selecionar temporada"]\n   Problema alvo: alvo de toque pequeno / sobreposição de camadas\n   injetadas (player-auto-switch) por cima do select no mobile. */\n\n@media (max-width: 430px) {\n  /* Cabeçalho empilhado: título em cima, seletor embaixo, sem disputa de largura */\n  .series-episodes .episode-head {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 10px;\n    position: relative;\n    z-index: 2;\n  }\n\n  .series-episodes .episode-head h3 {\n    margin: 0;\n    min-width: 0;\n  }\n\n  /* Alvo de toque confortável: largura total, 48px de altura,\n     fonte 16px (evita zoom automático do iOS ao focar) */\n  .series-episodes .episode-head select[aria-label="Selecionar temporada"],\n  .series-episodes select {\n    display: block;\n    width: 100%;\n    max-width: 100%;\n    min-height: 48px;\n    padding: 12px 40px 12px 14px;\n    font-size: 16px;\n    line-height: 1.25;\n    border-radius: 12px;\n    box-sizing: border-box;\n\n    /* Tocável de verdade: nada por cima interceptando o toque */\n    position: relative;\n    z-index: 3;\n    pointer-events: auto;\n    touch-action: manipulation;\n    -webkit-tap-highlight-color: transparent;\n\n    /* Aparência nativa preservada (setinha do sistema continua visível) */\n    -webkit-appearance: menulist;\n    appearance: auto;\n    color: #f2f2f2;\n    background-color: #131519;\n    border: 1px solid rgba(255, 255, 255, .18);\n  }\n\n  .series-episodes .episode-head select:focus-visible {\n    outline: 3px solid #e6d3aa;\n    outline-offset: 2px;\n  }\n\n  /* Card sem vazamento lateral em telas estreitas */\n  .detail-series .series-episodes,\n  .series-episodes {\n    max-width: 100%;\n    box-sizing: border-box;\n    overflow-x: clip;\n  }\n\n  /* Lista de episódios nunca sobe por cima do seletor */\n  .series-episodes .episode-list {\n    position: relative;\n    z-index: 1;\n  }\n}\n\n/* Faixa alvo explícita 360–430px: respiro lateral proporcional */\n@media (min-width: 360px) and (max-width: 430px) {\n  .detail-series .series-episodes {\n    padding: 16px;\n    border-radius: 14px;\n  }\n}\n';document.head.appendChild(st)})();

/* Episodios estilo novo: visto marcado + cartoes */
(()=>{const css=`.series-episodes .episode-list{display:flex;flex-direction:column;gap:10px}
.episode-list>*,.series-episodes article,.tmdb-details article{border:1px solid rgba(212,175,55,.18);border-radius:14px;padding:12px;background:rgba(255,255,255,.03)}
.zo-visto{opacity:.55}.zo-visto::after{content:"✓ Visto";color:#d4af37;font-weight:700;font-size:12px;margin-left:8px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const key='zo-vistos';const get=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return{}}};
const title=()=> (document.querySelector('.tmdb-details h1,.modal h1')?.textContent||'').trim();
const mark=()=>{const v=get();document.querySelectorAll('.episode-list>*,.series-episodes article,.tmdb-details article').forEach(el=>{
 const t=el.textContent.trim().slice(0,80);const id=t;
 el.classList.toggle('zo-visto',!!v[id]);
 if(!el.dataset.zoV){el.dataset.zoV='1';el.addEventListener('click',()=>{const vv=get();vv[id]=1;try{localStorage.setItem(key,JSON.stringify(vv))}catch{} el.classList.add('zo-visto');});}
});};
new MutationObserver(()=>mark()).observe(document.body,{childList:true,subtree:true});mark();})();

/* Visto captura */
(()=>{document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!/Assistir episódio/.test(b.textContent))return;
 const card=b.closest('.episode-list>*')||b.parentElement; if(!card)return;
 const id=card.textContent.trim().slice(0,80);
 try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');v[id]=1;localStorage.setItem('zo-vistos',JSON.stringify(v))}catch{}
 card.classList.add('zo-visto');},true);})();

/* Detalhes em tela cheia - modelo novo */
(()=>{const st=document.createElement('style');st.textContent=`
.modal-shade{position:fixed!important;inset:0!important;z-index:1000!important;background:#070709!important;padding:0!important}
.modal-shade .modal,.modal.modal-wide{width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;margin:0!important;overflow-y:auto!important;background:#0b0b0f!important}
.tmdb-details{max-width:1180px;margin:0 auto;padding:28px 20px 60px}
.series-episodes .episode-list{display:flex;flex-direction:column;gap:12px;max-height:none!important;overflow:visible!important}
.series-episodes .episode-list>*{border:1px solid rgba(212,175,55,.22)!important;border-radius:16px!important;padding:14px!important;background:#121218!important}
@media(max-width:650px){.tmdb-details{padding:18px 14px 48px}}
`;document.head.appendChild(st);})();

/* Fullscreen forte + badge visto */
(()=>{const st=document.createElement('style');st.textContent=`
body .modal-shade,body .glass-cinema .modal-shade{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;z-index:9999!important;background:#070709!important;padding:0!important;display:block!important}
body .modal-shade .modal,body .modal.modal-wide,body .glass-cinema .modal{width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;margin:0!important;overflow-y:auto!important}
.zo-badge{background:#d4af37;color:#111;font-weight:800;border-radius:999px;padding:2px 10px;font-size:12px;display:inline-block;margin:6px}
`;document.head.appendChild(st);
const badge=()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');
document.querySelectorAll('.episode-list>*').forEach(el=>{const id=el.textContent.trim().slice(0,80);
 if(v[id]&&!el.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';el.prepend(b);el.style.opacity='.6';}});}catch{}};
new MutationObserver(badge).observe(document.body,{childList:true,subtree:true});badge();})();

/* Dialog fullscreen */
(()=>{const st=document.createElement('style');st.textContent=`
dialog, dialog.modal, .modal{position:fixed!important;inset:0!important;width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;border:0!important;border-radius:0!important}
dialog::backdrop{background:#070709!important}
`;document.head.appendChild(st);})();

/* Visto v53 */
document.addEventListener('DOMContentLoaded',()=>{
 const idOf=el=>{const m=el.textContent.match(/\d+\.\s*[^\n]{1,60}/);return m?m[0]:el.textContent.trim().slice(0,60)};
 const badge=()=>{try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');
  document.querySelectorAll('article').forEach(el=>{if(v[idOf(el)]&&!el.querySelector('.zo-badge')){const b=document.createElement('span');b.className='zo-badge';b.textContent='✓ Visto';el.prepend(b);el.style.opacity='.6';}});}catch{}};
 new MutationObserver(badge).observe(document.body,{childList:true,subtree:true});badge();
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const card=b.closest('article');if(!card)return;
  try{const v=JSON.parse(localStorage.getItem('zo-vistos')||'{}');v[idOf(card)]=1;localStorage.setItem('zo-vistos',JSON.stringify(v))}catch{}},true);
});
