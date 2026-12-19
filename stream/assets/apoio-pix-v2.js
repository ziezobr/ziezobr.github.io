(() => {
  'use strict';
  const key = '3e22623c-1bd2-49d4-b3aa-fd81922987e1';
  const seenKey = 'ziezo.stream.apoio-pix.v1';
  const root = document.getElementById('root');
  if (!root) return;
  try { if (localStorage.getItem(seenKey)) return; } catch {}
  let banner, observed, seen = false, queued = false;
  const route = () => /^\/stream\/(?:index\.html)?$/.test(location.pathname) &&
    (!location.hash || location.hash === '#') && !location.search;
  const remember = () => {
    if (seen) return;
    seen = true;
    try { localStorage.setItem(seenKey, '1'); } catch {}
    observed?.disconnect();
  };
  const close = () => {
    remember();
    banner?.remove();
    watcher.disconnect();
  };
  const create = () => {
    const el = document.createElement('aside');
    el.className = 'zo-pix';
    el.setAttribute('aria-label', 'Apoie o ZIEZO Stream');
    el.innerHTML = `<div class="zo-pix-line">
      <span class="zo-pix-heart" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/></svg></span>
      <div class="zo-pix-copy"><strong>Curte o ZIEZO Stream?</strong><span>Um Pix de qualquer valor ajuda a manter o projeto no ar.</span></div>
      <button type="button" class="zo-pix-action" aria-expanded="false" aria-controls="zo-pix-details"><span class="zo-pix-brand" aria-hidden="true"><img src="/stream/assets/pix-marca-v1.png" width="224" height="79" alt=""></span><span>Apoiar via Pix</span></button>
      <button type="button" class="zo-pix-close" aria-label="Fechar aviso de apoio">×</button>
    </div>
    <div id="zo-pix-details" class="zo-pix-details" hidden>
      <p>No app do seu banco, escolha <strong>Pix por chave aleatória</strong>, cole a chave e confira o destinatário antes de confirmar.</p>
      <div class="zo-pix-keyrow"><input readonly aria-label="Chave Pix aleatória" spellcheck="false"><button type="button" class="zo-pix-copykey">Copiar chave Pix</button></div>
      <div class="zo-pix-status" role="status"></div>
    </div>`;
    const action = el.querySelector('.zo-pix-action');
    const panel = el.querySelector('.zo-pix-details');
    const input = el.querySelector('input');
    const status = el.querySelector('[role=status]');
    input.value = key;
    action.addEventListener('click', () => {
      remember();
      panel.hidden = !panel.hidden;
      action.setAttribute('aria-expanded', String(!panel.hidden));
      if (panel.hidden) status.textContent = '';
    });
    el.querySelector('.zo-pix-close').addEventListener('click', close);
    el.querySelector('.zo-pix-copykey').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(key);
        status.textContent = 'Chave copiada.';
      } catch {
        input.focus();
        input.select();
        status.textContent = 'Chave selecionada. Use a opção Copiar do seu aparelho.';
      }
    });
    return el;
  };
  const sync = () => {
    queued = false;
    const anchor = route() && root.querySelector('.premium-home:not(.tv-mode) main > .home-content');
    if (!anchor) {
      banner?.remove();
      observed?.disconnect();
      if (seen) watcher.disconnect();
      return;
    }
    if (seen && !banner?.isConnected) return;
    if (!banner) banner = create();
    if (banner.nextElementSibling === anchor && banner.parentElement === anchor.parentElement) return;
    anchor.before(banner);
    if (!seen && 'IntersectionObserver' in window) {
      observed ??= new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)) remember();
      }, { threshold: 0.5 });
      observed.observe(banner);
    } else if (!seen) remember();
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  };
  const watcher = new MutationObserver(records => {
    if (records.some(r => r.type === 'attributes' ?
      r.target === root.firstElementChild : (!banner || !banner.contains(r.target)))) schedule();
  });
  watcher.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('popstate', schedule);
  window.addEventListener('hashchange', schedule);
  sync();
})();
