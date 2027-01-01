/*!
 * ziezo-support-pix-v1.js — modal "Apoiar" (Pix) no modo RedeFlix
 * ---------------------------------------------------------------------------
 * No body.rf-mode o banner .zo-pix fica oculto pelo tema, então o botão
 * "Apoiar" da barra (#rf-topbar [data-rf-action="support"]) não tinha efeito
 * visível. Este script intercepta o clique (fase de captura) e abre um modal
 * próprio com QR Code, chave Pix e botão de copiar.
 */
(function () {
  'use strict';
  if (window.__ziezoSupportPix) return;
  window.__ziezoSupportPix = 1;

  var ACTIONS = '[data-rf-action="support"]';
  var FALLBACK_KEY = '3e22623c-1bd2-49d4-b3aa-fd81922987e1';
  var PIX_COPY_PASTE = '00020126580014br.gov.bcb.pix01363e22623c-1bd2-49d4-b3aa-fd81922987e15204000053039865802BR5915Henzo Rodrigues6005ZIEZO62070503***6304151A';
  var QR_SRC = '/stream/assets/apoio-pix-qr-v2.svg';
  try {
    var self = document.currentScript || document.querySelector('script[src*="ziezo-support-pix"]');
    if (self && self.src) QR_SRC = new URL('apoio-pix-qr-v2.svg', self.src).href;
  } catch (e) {}

  var CSS = [
    '.rf-pix-shade{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,4,8,.84);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);overflow-y:auto;box-sizing:border-box;font-family:var(--rf-font,"Segoe UI",system-ui,-apple-system,sans-serif);color:#f7f7f8}',
    '.rf-pix-shade *{box-sizing:border-box}',
    '.rf-pix{position:relative;width:min(580px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;padding:22px 22px 16px;border:1px solid rgba(255,255,255,.14);border-radius:18px;background:linear-gradient(180deg,#151923,#0e1117);box-shadow:0 30px 80px rgba(0,0,0,.6);color:#f7f7f8;text-align:left;-webkit-overflow-scrolling:touch}',
    '.rf-pix-head{display:flex;align-items:center;gap:12px;padding-right:46px;margin:0 0 16px}',
    '.rf-pix-heart{flex:0 0 44px;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;background:rgba(218,190,131,.13);border:1px solid rgba(218,190,131,.35);color:var(--rf-red,#dabe83)}',
    '.rf-pix-eyebrow{margin:0 0 3px;font-size:10.5px;font-weight:800;letter-spacing:.14em;color:var(--rf-red,#dabe83)}',
    '.rf-pix h2{margin:0;font-size:20px;line-height:1.2;font-weight:800;color:#f7f7f8}',
    '.rf-pix-x{position:absolute;top:12px;right:12px;width:38px;height:38px;display:grid;place-items:center;padding:0;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:rgba(255,255,255,.05);color:#f7f7f8;cursor:pointer}',
    '.rf-pix-x:hover{background:rgba(218,190,131,.16);border-color:rgba(218,190,131,.5);color:#fff}',
    '.rf-pix-body{display:flex;gap:18px;align-items:flex-start}',
    '.rf-pix-qr{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:8px}',
    '.rf-pix-qr img{display:block;width:172px;height:172px;padding:10px;border-radius:14px;background:#fff}',
    '.rf-pix-qr span{font-size:11.5px;line-height:1.35;color:#a8afbd;text-align:center}',
    '.rf-pix-info{flex:1 1 auto;min-width:0}',
    '.rf-pix-info p{margin:0 0 12px;font-size:13.5px;line-height:1.55;color:#c9cfda}',
    '.rf-pix-info strong{color:#f7f7f8}',
    '.rf-pix-target{margin:0 0 14px!important;padding:11px 12px;border:1px solid rgba(218,190,131,.35);border-radius:10px;background:rgba(218,190,131,.08);color:#f3e4bd!important;font-size:13px!important;line-height:1.45!important}',
    '.rf-pix-keylabel{display:block;margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#a8afbd}',
    '.rf-pix-keybox{display:flex;flex-wrap:wrap;gap:8px}',
    '.rf-pix-copybox{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.rf-pix-shade .rf-pix-copybox textarea{flex:1 1 100%;min-width:0;min-height:66px;padding:10px 12px;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:#0b0d12;color:#f7f7f8;font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;resize:vertical}',
    '.rf-pix-shade .rf-pix-keybox input.rf-pix-key{flex:1 1 100%;min-width:0;width:100%;height:44px;min-height:44px;padding:0 12px;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:#0b0d12;color:#f7f7f8;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;font-size:12.5px!important;font-weight:600!important;line-height:44px!important;letter-spacing:.01em}',
    '.rf-pix-copy{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:0;border-radius:10px;background:linear-gradient(135deg,var(--rf-red,#dabe83),var(--rf-red-deep,#b89b62));color:var(--rf-on-accent,#17130b);font:800 13px/1 var(--rf-font,"Segoe UI",system-ui,-apple-system,sans-serif);cursor:pointer;white-space:nowrap}',
    '.rf-pix-copy:hover{filter:brightness(1.06)}',
    '.rf-pix-status{margin:8px 0 0;min-height:18px;font-size:12.5px;font-weight:700;color:var(--rf-red,#dabe83)}',
    '.rf-pix-status:empty{display:none}',
    '.rf-pix-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:16px;padding-top:14px;border-top:1px dashed rgba(255,255,255,.12)}',
    '.rf-pix-thanks{margin-right:auto;font-size:12px;color:#a8afbd}',
    '.rf-pix-close{min-height:40px;padding:0 18px;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:rgba(255,255,255,.05);color:#f7f7f8;font:700 13px/1 var(--rf-font,"Segoe UI",system-ui,-apple-system,sans-serif);cursor:pointer}',
    '.rf-pix-close:hover{background:rgba(255,255,255,.1)}',
    '.rf-pix-x:focus-visible,.rf-pix-copy:focus-visible,.rf-pix-close:focus-visible,.rf-pix-key:focus-visible{outline:2px solid var(--rf-red,#dabe83);outline-offset:2px}',
    '@media (max-width:640px){',
    '.rf-pix{padding:18px 16px 14px;border-radius:16px}',
    '.rf-pix h2{font-size:18px}',
    '.rf-pix-qr{display:none}',
    '.rf-pix-foot{flex-wrap:wrap}',
    '}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('rf-pix-style')) return;
    var s = document.createElement('style');
    s.id = 'rf-pix-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function currentKey() {
    var input = document.querySelector('.zo-pix-keyrow input');
    var v = input && input.value ? String(input.value).trim() : '';
    return v || FALLBACK_KEY;
  }

  var shade = null;
  var opener = null;
  var prevOverflow = '';

  var HEART = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 5.9a5.1 5.1 0 0 0-7.2 0L12 7.5l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l8.8 8 8.8-8a5.1 5.1 0 0 0 0-7.2Z"/></svg>';
  var X_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var COPY_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';

  function build() {
    var el = document.createElement('div');
    el.className = 'rf-pix-shade';
    el.innerHTML =
      '<section class="rf-pix" role="dialog" aria-modal="true" aria-labelledby="rf-pix-title" aria-describedby="rf-pix-desc" tabindex="-1">' +
        '<button type="button" class="rf-pix-x" aria-label="Fechar">' + X_ICON + '</button>' +
        '<div class="rf-pix-head">' +
          '<span class="rf-pix-heart">' + HEART + '</span>' +
          '<div>' +
            '<p class="rf-pix-eyebrow">APOIE O PROJETO</p>' +
            '<h2 id="rf-pix-title">Apoiar o ZIEZO Stream via Pix</h2>' +
          '</div>' +
        '</div>' +
        '<div class="rf-pix-body">' +
          '<div class="rf-pix-qr">' +
            '<img src="' + QR_SRC + '" alt="QR Code Pix para apoiar o ZIEZO Stream" width="172" height="172" loading="lazy">' +
            '<span>Escaneie com o app do banco</span>' +
          '</div>' +
          '<div class="rf-pix-info">' +
            '<p id="rf-pix-desc">Um Pix de qualquer valor ajuda a manter o ZIEZO Stream no ar. Escaneie o QR Code ou use a chave abaixo. Escolha o valor e confira se o destinatário é <strong>Henzo Rodrigues</strong> antes de confirmar.</p>' +
            '<p class="rf-pix-target"><strong>Meta do player premium: R$ 100,00 · contribuição sugerida: R$ 5</strong><br>As contribuições são voluntárias e serão usadas para contratar um player premium sem anúncios e mais estável. Depois que a meta for atingida e o player for contratado, poderá ser iniciada uma mensalidade de R$ 5 para mantê-lo ativo. Até lá, o catálogo usa as fontes disponíveis; a reprodução depende do provedor.</p>' +
            '<label class="rf-pix-keylabel" for="rf-pix-key">Chave Pix aleatória</label>' +
            '<div class="rf-pix-keybox">' +
              '<input id="rf-pix-key" class="rf-pix-key" readonly spellcheck="false" autocomplete="off" aria-label="Chave Pix aleatória">' +
              '<button type="button" class="rf-pix-copy">' + COPY_ICON + '<span>Copiar chave Pix</span></button>' +
            '</div>' +
            '<label class="rf-pix-keylabel" for="rf-pix-copy-paste">Pix copia e cola</label>' +
            '<div class="rf-pix-copybox"><textarea id="rf-pix-copy-paste" readonly spellcheck="false" aria-label="Pix copia e cola">' + PIX_COPY_PASTE + '</textarea><button type="button" class="rf-pix-copy rf-pix-copy-paste">Copiar Pix copia e cola</button></div>' +
            '<p class="rf-pix-status" role="status" aria-live="polite"></p>' +
          '</div>' +
        '</div>' +
        '<div class="rf-pix-foot">' +
          '<span class="rf-pix-thanks">Obrigado por apoiar o ZIEZO Stream.</span>' +
          '<button type="button" class="rf-pix-close">Fechar</button>' +
        '</div>' +
      '</section>';
    var input = el.querySelector('.rf-pix-key');
    var status = el.querySelector('.rf-pix-status');
    input.value = currentKey();
    input.addEventListener('focus', function () { try { input.select(); } catch (e) {} });
    input.addEventListener('click', function () { try { input.select(); } catch (e) {} });

    var copyPaste = el.querySelector('#rf-pix-copy-paste');
    el.querySelector('.rf-pix-copy-paste').addEventListener('click', function () {
      var val = PIX_COPY_PASTE;
      var done = function (msg) { status.textContent = msg; };
      var fallback = function () {
        try {
          copyPaste.focus({ preventScroll: true });
          copyPaste.select();
          if (document.execCommand && document.execCommand('copy')) { done('Pix copia e cola copiado.'); return; }
        } catch (e) {}
        done('Código selecionado. Use a opção Copiar do seu aparelho.');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(function () { done('Pix copia e cola copiado.'); }, fallback);
      else fallback();
    });

    el.querySelector('.rf-pix-copy').addEventListener('click', function () {
      var val = input.value;
      var done = function (msg) { status.textContent = msg; };
      var fallback = function () {
        try {
          input.focus({ preventScroll: true });
          input.select();
          input.setSelectionRange(0, val.length);
          if (document.execCommand && document.execCommand('copy')) { done('Chave copiada.'); return; }
        } catch (e) {}
        done('Chave selecionada. Use a opção Copiar do seu aparelho.');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done('Chave copiada.'); }, fallback);
      } else fallback();
    });

    el.querySelector('.rf-pix-x').addEventListener('click', close);
    el.querySelector('.rf-pix-close').addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    return el;
  }

  function focusables() {
    if (!shade) return [];
    var nodes = shade.querySelectorAll('button, input');
    var out = [];
    for (var i = 0; i < nodes.length; i++) if (!nodes[i].disabled) out.push(nodes[i]);
    return out;
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) return;
      var idx = f.indexOf(document.activeElement);
      var next = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx === -1 || idx >= f.length - 1 ? 0 : idx + 1);
      e.preventDefault();
      try { f[next].focus(); } catch (err) {}
    }
  }

  function open() {
    if (shade) return;
    injectCss();
    opener = document.activeElement;
    shade = build();
    document.body.appendChild(shade);
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
    var btn = shade.querySelector('.rf-pix-copy');
    if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }
  }

  function close() {
    if (!shade) return;
    document.removeEventListener('keydown', onKey, true);
    if (shade.parentNode) shade.parentNode.removeChild(shade);
    shade = null;
    document.documentElement.style.overflow = prevOverflow;
    var op = opener;
    opener = null;
    if (op && op.isConnected && typeof op.focus === 'function') {
      try { op.focus({ preventScroll: true }); } catch (e2) {}
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest(ACTIONS) : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    open();
  }, true);

  window.__ziezoOpenSupportPix = open;
})();
