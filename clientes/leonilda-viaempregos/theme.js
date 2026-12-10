(() => {
  'use strict';
  const key='viaEmpregos.theme', system=matchMedia('(prefers-color-scheme: dark)');
  function pref(){try{return localStorage.getItem(key);}catch{return null;}}
  let explicit=pref(), current;
  const valid=v=>v==='dark'||v==='light';
  function paint(){
    current=valid(explicit)?explicit:system.matches?'dark':'light';
    document.documentElement.dataset.theme=current;
    const c=document.querySelector('meta[name=theme-color]');
    if(c)c.content=current==='dark'?'#101827':'#eef5ff';
    for(const b of document.querySelectorAll('[data-theme-toggle]')){
      const caption=current==='dark'?'Claro':'Escuro';
      b.setAttribute('aria-label','Ativar modo '+caption.toLowerCase());
      b.setAttribute('title','Ativar modo '+caption.toLowerCase());
      b.querySelector('.theme-caption').textContent=caption;
    }
  }
  paint();
  document.addEventListener('DOMContentLoaded',()=>{
    paint();
    for(const b of document.querySelectorAll('[data-theme-toggle]'))b.addEventListener('click',()=>{
      explicit=current==='dark'?'light':'dark';
      try{localStorage.setItem(key,explicit);}catch{}
      paint();
    });
  });
  system.addEventListener('change',()=>{if(!valid(explicit))paint();});
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){explicit=pref();paint();}});
  window.addEventListener('pageshow',()=>{explicit=pref()||explicit;paint();});
})();
