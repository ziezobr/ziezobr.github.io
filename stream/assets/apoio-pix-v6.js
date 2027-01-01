(() => {
  'use strict';
  const key = '3e22623c-1bd2-49d4-b3aa-fd81922987e1';
  const pixCopyPaste = '00020126580014br.gov.bcb.pix01363e22623c-1bd2-49d4-b3aa-fd81922987e15204000053039865802BR5915Henzo Rodrigues6005ZIEZO62070503***6304151A';
  const seenKey = 'ziezo.stream.apoio-pix.v2';
  const root = document.getElementById('root');
  if (!root) return;
  let banner, shortcut, tvButton, tvPanel, observed, seen = false, queued = false;
  try { seen = !!localStorage.getItem(seenKey); } catch {}
  const route = () => /^\/stream\/(?:index\.html)?$/.test(location.pathname) &&
    (!location.hash || location.hash === '#') &&
    Array.from(new URLSearchParams(location.search).keys()).every(k => /^(?:utm_[a-z_]+|fbclid|gclid)$/i.test(k));
  const remember = () => {
    if (seen) return;
    seen = true;
    try { localStorage.setItem(seenKey, '1'); } catch {}
    observed?.disconnect();
  };
  const close = () => {
    remember();
    banner?.remove();
    if (shortcut?.getClientRects().length) shortcut.focus({preventScroll:true});
  };
  const qr = '/stream/assets/apoio-pix-qr-v2.svg';
  const syncTv = () => {
    const header = route() && root.querySelector('.premium-home.tv-mode > .tv-header');
    if (!header) { tvPanel?.remove(); tvPanel = null; tvButton?.remove(); return; }
    if (!tvButton) {
      tvButton = document.createElement('button');
      tvButton.type = 'button';
      tvButton.className = 'ziezo-tv-exit zo-pix-tv';
      tvButton.textContent = '♡ Apoiar via Pix';
      tvButton.setAttribute('aria-haspopup', 'dialog');
      tvButton.addEventListener('click', () => {
        if (tvPanel) return;
        const panel = document.createElement('div');
        panel.className = 'zo-pix-tv-screen';
        panel.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="zo-pix-tv-title">
          <h2 id="zo-pix-tv-title">Apoiar via Pix</h2>
          <img src="${qr}" alt="QR Code Pix para apoiar o ZIEZO Stream" width="252" height="252">
          <p>Meta do player premium: <strong>R$ 100,00</strong>. Contribuição sugerida: <strong>R$ 5</strong>. Escaneie pelo app do seu banco e confira se o destinatário é <strong>Henzo Rodrigues</strong>.</p>
          <button type="button">Fechar</button>
        </section>`;
        const button = panel.querySelector('button');
        const dismiss = () => { panel.remove(); tvPanel = null; tvButton.focus(); };
        button.addEventListener('click', dismiss);
        panel.addEventListener('click', event => { if (event.target === panel) dismiss(); });
        panel.addEventListener('keydown', event => {
          event.stopPropagation();
          if (event.key === 'Escape' || event.key === 'Backspace' || event.key === 'GoBack') {
            event.preventDefault(); dismiss();
          } else if (event.key === 'Tab') { event.preventDefault(); button.focus(); }
        });
        tvPanel = panel;
        header.after(panel);
        button.focus({preventScroll:true});
      });
    }
    if (tvButton.parentElement !== header) header.append(tvButton);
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
      <div class="zo-pix-qr"><img src="${qr}" alt="QR Code Pix para apoiar o ZIEZO Stream" width="144" height="144" loading="lazy"><p><strong>Meta do player premium: R$ 100,00</strong><br>Contribuição sugerida: <strong>R$ 5</strong><br>Escaneie pelo app do seu banco e confira se o destinatário é <strong>Henzo Rodrigues</strong>.</p></div>
      <p>As contribuições são voluntárias e serão usadas para contratar um player premium, sem anúncios e com maior estabilidade. Depois que a meta de R$ 100,00 for atingida e o player for contratado, poderá ser iniciada uma mensalidade de R$ 5 para mantê-lo ativo.</p>
      <p>No app do seu banco, escolha <strong>Pix por chave aleatória</strong>, cole a chave ou use o código Pix copia e cola, e confira se o destinatário é <strong>Henzo Rodrigues</strong> antes de confirmar.</p>
      <div class="zo-pix-keyrow"><input readonly aria-label="Chave Pix aleatória" spellcheck="false"><button type="button" class="zo-pix-copykey">Copiar chave Pix</button></div>
      <div class="zo-pix-copyrow"><textarea readonly aria-label="Pix copia e cola" spellcheck="false"></textarea><button type="button" class="zo-pix-copypaste">Copiar Pix copia e cola</button></div>
      <div class="zo-pix-status" role="status"></div>
    </div>`;
    const action = el.querySelector('.zo-pix-action');
    const panel = el.querySelector('.zo-pix-details');
    const input = el.querySelector('input');
    const copyPaste = el.querySelector('textarea');
    const status = el.querySelector('[role=status]');
    input.value = key;
    copyPaste.value = pixCopyPaste;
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
    el.querySelector('.zo-pix-copypaste').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pixCopyPaste);
        status.textContent = 'Pix copia e cola copiado.';
      } catch {
        copyPaste.focus();
        copyPaste.select();
        status.textContent = 'Código selecionado. Use a opção Copiar do seu aparelho.';
      }
    });
    return el;
  };
  const mountShortcut = () => {
    const actions = root.querySelector('.premium-home:not(.tv-mode) .glass-header-actions');
    if (!actions) { shortcut?.remove(); return; }
    if (!shortcut) {
      shortcut = document.createElement('button');
      shortcut.type = 'button';
      shortcut.className = 'zo-pix-shortcut';
      shortcut.innerHTML = '<span aria-hidden="true">♡</span> <span>Apoiar</span>';
      shortcut.setAttribute('aria-label', 'Apoiar o ZIEZO Stream via Pix');
      shortcut.addEventListener('click', () => {
        const section = root.querySelector('.premium-home:not(.tv-mode) main > .home-content');
        if (!section || !route()) return;
        banner ??= create();
        if (banner.nextElementSibling !== section) section.before(banner);
        const action = banner.querySelector('.zo-pix-action');
        if (action.getAttribute('aria-expanded') !== 'true') action.click();
        banner.scrollIntoView({block:'start', behavior:'auto'});
        action.focus({preventScroll:true});
      });
    }
    if (shortcut.parentElement !== actions) actions.prepend(shortcut);
  };
  const sync = () => {
    queued = false;
    syncTv();
    const anchor = route() && root.querySelector('.premium-home:not(.tv-mode) main > .home-content');
    if (!anchor) {
      banner?.remove();
      observed?.disconnect();
      shortcut?.remove();
      return;
    }
    mountShortcut();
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
