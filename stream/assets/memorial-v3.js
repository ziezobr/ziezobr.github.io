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
