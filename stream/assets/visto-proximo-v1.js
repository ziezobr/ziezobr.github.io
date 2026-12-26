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
  const btn=document.createElement('button');btn.className='zo-next';btn.textContent='Próximo episódio ›';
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