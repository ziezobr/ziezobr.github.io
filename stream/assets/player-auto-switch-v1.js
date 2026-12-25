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
window.addEventListener('blur', () => { if (document.activeElement?.classList?.contains('embed-video')) { engaged = true; cancel(); } });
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
  }, 10000);
}
new MutationObserver(arm).observe(document.documentElement, { childList: true, subtree: true });
arm();
})();
/* Preferência dublado: selo na janela do player */
(() => { const add=()=>{const h=document.querySelector('.player-modal .embed-heading .eyebrow'); if(h&&!h.dataset.dub){h.dataset.dub='1'; h.textContent+=' · DUBLADO (se abrir legendado, troque o áudio no player)';}}; new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true}); add(); })();
/* Janela do player limpa: esconde botões redundantes */
(() => { const KEEP=/voltar ao catálogo|trocar episódio/i; const clean=()=>{document.querySelectorAll('.player-modal .embed-access .secondary').forEach(b=>{ if(!KEEP.test(b.textContent)) b.style.display='none'; }); const n=document.querySelector('.player-modal .embed-notes'); if(n) n.style.display='none';}; new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true}); clean(); })();
