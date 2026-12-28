/* ZIEZO Stream: novelinhas removidas (2026-12-28). Stub limpa residuos de HTML/JS em cache. */
(function () {
  try {
    var b = document.body;
    if (b) {
      b.classList.remove('rf-reels-open', 'rf-reels-modal-open');
      b.removeAttribute('data-rf-reels');
    }
    var ids = ['rf-reels-page', 'rf-reels-modal', 'rf-reels-style'];
    for (var i = 0; i < ids.length; i++) {
      var e = document.getElementById(ids[i]);
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
    var bs = document.querySelectorAll('[data-rf-nav="reels"]');
    for (var j = 0; j < bs.length; j++) {
      if (bs[j].parentNode) bs[j].parentNode.removeChild(bs[j]);
    }
    try { window.ZiezoNovelinhas = undefined; } catch (e2) {}
  } catch (e3) {}
})();
