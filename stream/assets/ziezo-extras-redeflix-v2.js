/*!
 * ZIEZO Stream · extras v2 (ziezo-extras-redeflix-v2.js)
 * Substituto enxuto do player-auto-switch-v1.js, sem nada de provedor de vídeo.
 * Mantém: presença + Admin (botão/painel), selo DUBLADO na janela do player,
 * limpeza da janela do player, homenagem Atreus e Fiona, correções de busca e
 * detalhes (fetch) e temporada lembrada por título.
 */

/* Presença + botão/painel Admin (senha no backend) */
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
    <div style="display:flex;align-items:flex-end;gap:6px;height:90px">${d.porDia.map(x=>`<div title="${x.d}: ${x.n}" style="flex:1;background:linear-gradient(#dabe83,#9c8150);border-radius:6px 6px 0 0;height:${Math.max(4,x.n/max*100)}%"></div>`).join('')||'<span style="color:#8f8a7d">Sem cadastros no período</span>'}</div>
    <h3 style="color:#f5efe0;margin:22px 0 8px">Online agora</h3>
    <div style="color:#d8d2c2;font-size:14px;line-height:1.7">${fmt(d.online.length)} pessoa(s) nos últimos 5 min</div>
    <h3 style="color:#f5efe0;margin:22px 0 8px">Cadastros recentes</h3>
    <div style="color:#d8d2c2;font-size:14px;line-height:1.7">${d.recentes.map(u=>`${u.email} <span style="color:#8f8a7d">· ${String(u.created_at).slice(0,16)}${u.legacy?' · antigo':''}</span>`).join('<br>')}</div>
    <p style="color:#8f8a7d;font-size:12px;margin-top:18px">Atualiza sozinho a cada 10 segundos · ${new Date().toLocaleTimeString('pt-BR')}</p>`;
  }catch{sessionStorage.removeItem('ziezo-admin-pw');body.innerHTML='<p style="color:#ff6474">Senha errada ou sem acesso. Feche e tente de novo.</p>';}
}
function open(){
  if(panel){panel.remove();panel=null;clearInterval(timer);return;}
  panel=document.createElement('div');
  panel.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(5,5,8,.82);backdrop-filter:blur(8px);overflow:auto;padding:24px 16px';
  panel.innerHTML=`<div style="max-width:980px;margin:0 auto;background:#101014;border:1px solid #ffffff22;border-radius:22px;padding:22px">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="color:#f5efe0;margin:0">Admin · ZIEZO Stream</h2>
    <button data-close style="background:#dabe83;color:#17130b;border:0;border-radius:999px;padding:9px 18px;font-weight:700;cursor:pointer">Fechar</button></div>
    <div data-body style="margin-top:18px;color:#d8d2c2">Carregando…</div></div>`;
  panel.querySelector('[data-close]').onclick=open;
  document.body.appendChild(panel);load();timer=setInterval(load,10000);
}
function myEmail(){try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');if(s?.user?.email)return s.user.email;const t=token();if(!t)return '';return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email||''}catch{return ''}}
function isAdmin(){return myEmail().toLowerCase()==='henzonline007@gmail.com';}
function askAndOpen(){if(!isAdmin())return;if(!panel&&!sessionStorage.getItem('ziezo-admin-pw')){const pw=prompt('Senha do Admin:');if(!pw)return;sessionStorage.setItem('ziezo-admin-pw',pw.trim());}open();}
function ensureAdminButton(){
  if(!document.body)return;
  const ok=isAdmin();
  let b=document.querySelector('[data-zo-admin]');
  if(!ok){ if(b) b.style.display='none'; return; }
  if(!b){
    b=document.createElement('button');b.textContent='Admin';b.dataset.zoAdmin='1';
    b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:9998;background:rgba(17,20,27,.92);color:#f7f7f8;border:1px solid rgba(218,190,131,.55);border-radius:999px;padding:10px 18px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);backdrop-filter:blur(8px)';
    b.onclick=()=>window.dispatchEvent(new Event('zo-admin-open'));
    document.body.appendChild(b);
  }
  b.style.display='';
}
setInterval(ensureAdminButton,1500);ensureAdminButton();
window.addEventListener('zo-admin-open',askAndOpen);
})();

/* Maintenance gate: the public release stays paused until the owner confirms
 * the catalog update. Use ?admin=1 for the owner's review session. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.get('admin') === '1') return;
  const gate = document.createElement('div');
  gate.id = 'ziezo-maintenance-gate';
  gate.innerHTML = `
    <div class="ziezo-maintenance-card" role="dialog" aria-modal="true" aria-labelledby="ziezo-maintenance-title">
      <img src="/stream/maintenance.png" alt="Opa, já já voltamos! Estamos em manutenção." />
      <h1 id="ziezo-maintenance-title">Acesso temporariamente pausado</h1>
      <p>Estamos validando uma atualização do catálogo. Tente novamente em alguns minutos.</p>
      <button type="button" class="ziezo-maintenance-retry">Tentar novamente</button>
    </div>`;
  const style = document.createElement('style');
  style.textContent = `
    #ziezo-maintenance-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:auto;padding:18px;background:#080808;color:#f7f7f7;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
    #ziezo-maintenance-gate .ziezo-maintenance-card{width:min(860px,100%);display:grid;justify-items:center;text-align:center;gap:12px}
    #ziezo-maintenance-gate img{display:block;width:min(100%,820px);height:auto;border-radius:18px;box-shadow:0 18px 70px #000}
    #ziezo-maintenance-gate h1{margin:4px 0 0;font-size:clamp(20px,4vw,30px)}
    #ziezo-maintenance-gate p{margin:0;color:#bdbdbd;font-size:15px}
    #ziezo-maintenance-gate button{border:0;border-radius:999px;background:#ffc400;color:#111;font-weight:800;font-size:16px;padding:14px 26px;cursor:pointer;box-shadow:0 8px 24px #ffc40033}
    #ziezo-maintenance-gate button:focus-visible{outline:3px solid #fff;outline-offset:3px}
    @media(max-width:600px){#ziezo-maintenance-gate{padding:12px}#ziezo-maintenance-gate img{border-radius:12px}#ziezo-maintenance-gate p{font-size:14px}}
  `;
  (document.head || document.documentElement).appendChild(style);
  const mount = () => {
    document.body.prepend(gate);
    document.body.style.overflow = 'hidden';
    gate.querySelector('.ziezo-maintenance-retry')?.addEventListener('click', () => location.reload());
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();

/* Selo RedeMuvi na janela do player (preserva escolha de idioma do usuário dentro do player) */

/* Janela do player limpa: esconde botões redundantes */
(() => {
'use strict';
const st=document.createElement('style');
st.textContent='.player-modal .embed-tools .rotate-player span{display:none!important}';
(document.head||document.documentElement).appendChild(st);
const KEEP=/voltar ao catálogo|trocar episódio/i;
const clean=()=>{document.querySelectorAll('.player-modal .embed-access .secondary').forEach(b=>{if(KEEP.test(b.textContent)){if(b.getAttribute('data-rf-keep')!=='1')b.setAttribute('data-rf-keep','1');b.style.removeProperty('display');}else if(b.getAttribute('data-rf-keep')!=='1'){b.style.setProperty('display','none','important');}});const n=document.querySelector('.player-modal .embed-notes');if(n)n.style.setProperty('display','none','important');const acc=document.querySelector('.player-modal .embed-access');if(acc){const vis=[...acc.children].some(c=>c.hasAttribute('data-rf-keep')||getComputedStyle(c).display!=='none');if(vis)acc.style.removeProperty('display');else acc.style.setProperty('display','none','important');}};
new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true});clean();
})();

/* Homenagem Atreus e Fiona — imagem + contador no backend próprio, sem polling.
   Insere o cartão UMA vez (não briga com o banner do Pix pela mesma âncora). */
(() => {
'use strict';
const BACKEND='https://ziezo-backend-proprio.henzonline007.workers.dev';
let root=document.getElementById('root');
let card,button,number,status,busy=false,total=1200,created=false,fetched=false;
const liked=()=>{try{return !!localStorage.getItem('ziezo-memorial-like')}catch{return false}};
const paint=()=>{if(!card)return;number.textContent=total.toLocaleString('pt-BR');button.setAttribute('aria-pressed',String(liked()));};
async function refresh(){if(fetched)return;fetched=true;try{const r=await fetch(BACKEND+'/memorial');const d=await r.json();if(d.total)total=d.total;}catch{}paint();}
async function vote(){if(busy||liked())return;busy=true;
 try{const s=JSON.parse(localStorage.getItem('ziezo-session')||'null');
  if(!s?.token){status.textContent='Entre na sua conta para curtir.';return;}
  const r=await fetch(BACKEND+'/memorial/like',{method:'POST',headers:{Authorization:'Bearer '+s.token}});
  const d=await r.json();if(!r.ok)throw 0;total=d.total;
  try{localStorage.setItem('ziezo-memorial-like','1')}catch{}
  status.textContent='Obrigado pelo carinho!';
 }catch{status.textContent='Não foi possível registrar. Tente novamente.'}
 finally{busy=false;paint();}}
function create(){const a=document.createElement('aside');a.className='zo-memorial';a.setAttribute('aria-label','Homenagem a Atreus e Fiona');
 a.innerHTML='<button class="zo-memorial-button" type="button" aria-pressed="false"><img src="/stream/assets/fiona-atreus-v1.svg" alt="" width="100" height="72" draggable="false"><span class="zo-memorial-text">Em memória de Atreus e Fiona</span><span class="zo-memorial-like"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/></svg><span class="zo-memorial-number" aria-live="polite">1.200</span></span></button><span class="zo-memorial-status" role="status"></span>';
 button=a.querySelector('button');number=a.querySelector('.zo-memorial-number');status=a.querySelector('[role=status]');
 button.addEventListener('click',vote);return a;}
function sync(){if(!root||!root.isConnected)root=document.getElementById('root');if(!root)return;
 if(card&&!card.isConnected)card=null;
 if(card){return;} // já inserido: nunca reposiciona (evita loop com apoio-pix)
 let anchor=null;const heads=root.querySelectorAll('h2,h3');
 for(const h of heads){if(/continue de onde parou/i.test(h.textContent)){anchor=h.closest('section')||h.parentElement;break;}}
 anchor=anchor||root.querySelector('.premium-home:not(.tv-mode) .home-content .section')||root.querySelector('.premium-home:not(.tv-mode) .home-content');
 if(!anchor)return;
 card=create();anchor.before(card);paint();refresh();created=true;}
const start=()=>{root=document.getElementById('root');if(!root)return;
 new MutationObserver(()=>{if(!card||!card.isConnected)sync();}).observe(root,{childList:true,subtree:true});
 setInterval(sync,1500);sync();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Correções: rolagem liberada fora de modal, busca com apelido, detalhes filme↔série */
(() => {
'use strict';
const st=document.createElement('style');
st.textContent='html,body{overflow-y:auto!important;height:auto!important;max-height:none!important}';
(document.head||document.documentElement).appendChild(st);
const origFetch=window.fetch.bind(window);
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

/* Temporada lembrada por título (localStorage zo-season:) */
(() => {
  if (window.__zoSeasonFix) return;
  window.__zoSeasonFix = 1;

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
      cursor:pointer;
      position:relative;
      z-index:2;
    }`;
  document.head.appendChild(st);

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
      localStorage.setItem(titleKey(sel), JSON.stringify({ v: sel.value, t: Date.now() }));
    } catch {}
  };

  const isSeasonSelect = (el) =>
    el instanceof HTMLSelectElement &&
    (el.getAttribute('aria-label') === 'Selecionar temporada' ||
     [...el.options].some(o => /temporada|especiais/i.test(o.textContent)));

  const nativeSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  const applyValue = (sel, value) => {
    if (nativeSetter) nativeSetter.call(sel, value);
    else sel.value = value;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };

  let lastUserTouch = 0;
  document.addEventListener('pointerdown', (e) => {
    if (isSeasonSelect(e.target)) lastUserTouch = Date.now();
  }, true);
  document.addEventListener('change', (e) => {
    if (isSeasonSelect(e.target)) save(e.target);
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.episode-list')) return;
    const sel = document.querySelector('select[aria-label="Selecionar temporada"]');
    if (sel) save(sel);
  }, true);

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
      if (sel.value === saved) return;
      if (Date.now() - lastUserTouch < 3000) return;
      if (Date.now() - born > 2500) return;
      applyValue(sel, saved);
      setTimeout(attempt, 350);
    };
    attempt();
  };

  const scan = () => document.querySelectorAll('select').forEach(sel => { if (isSeasonSelect(sel)) restore(sel); });
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();

/* Capas em trilhos: lazy não dispara para cards fora da tela na horizontal; carrega já */
(() => {
'use strict';
const fix = () => document.querySelectorAll('.rail img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
fix();
})();

/* Homenagem visível no layout RedeFlix (o tema a oculta em rf-mode) */
(() => {
'use strict';
const style = 'body.rf-mode #root .premium-stream:not(.tv-mode) aside.zo-memorial{display:flex!important;margin:14px auto 22px!important;padding:0 12px!important;max-width:var(--rf-container,1180px);min-height:70px;border:1px solid var(--rf-border,rgba(255,255,255,.08))!important;border-radius:14px!important;background:var(--rf-surface,#11141b)!important}'
 + 'body.rf-mode #root .premium-stream:not(.tv-mode) aside.zo-memorial::before,body.rf-mode #root .premium-stream:not(.tv-mode) aside.zo-memorial::after{display:none!important}'
 + 'body.rf-mode #root .premium-stream:not(.tv-mode) aside.zo-memorial .zo-memorial-like{color:var(--rf-red,#dabe83)!important}'
 + 'body.rf-mode #root .premium-stream:not(.tv-mode) aside.zo-memorial .zo-memorial-button{color:var(--rf-text,#f5f5f7)!important}';
const st = document.createElement('style');
st.textContent = style;
(document.head || document.documentElement).appendChild(st);
})();
