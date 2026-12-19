(() => {
  'use strict';
  const root = document.getElementById('root');
  if (!root) return;
  let wasTv = false, exitToTop = false, frame = 0;
  const normalize = (s) => s.trim().toLowerCase();
  const toTop = (target) => {
    if (target) target.focus({preventScroll:true});
    window.scrollTo({top:0,left:0,behavior:'instant'});
  };
  const sync = () => {
    frame = 0;
    const app = root.firstElementChild;
    if (!app) return;
    const tv = app.classList.contains('tv-mode');
    const header = tv && app.querySelector(':scope > .tv-header');
    if (header) {
      if (!header.querySelector('.ziezo-tv-exit')) {
        const exit = document.createElement('button');
        exit.type = 'button';
        exit.className = 'ziezo-tv-exit';
        exit.textContent = 'Sair do modo TV';
        exit.addEventListener('click', () => {
          const control = Array.from(app.querySelectorAll(':scope > .site-footer button'))
            .find((button) => normalize(button.textContent) === 'desativar modo tv');
          if (control) { exitToTop = true; control.click(); }
        });
        header.append(exit);
      }
      if (!wasTv && !app.querySelector('[role="dialog"]')) {
        const active = document.activeElement;
        if (active === document.body || !app.contains(active) || active.closest('.site-footer')) {
          toTop(header.querySelector('nav button[aria-current="page"],nav button'));
        }
      }
    } else if (wasTv && exitToTop) {
      exitToTop = false;
      toTop(app.querySelector(':scope > .glass-header .glass-brand'));
    }
    wasTv = !!header;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
  new MutationObserver((records) => {
    const app = root.firstElementChild;
    if (records.some((r) => r.target === root || r.target === app || (r.type === 'childList' && r.target.classList?.contains('tv-header')))) schedule();
  }).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  sync();
})();
