(() => {
  const root = document.getElementById("root");
  if (!root) return;
  const render = () => {
    const card = root.querySelector(".apk-page .apk-download-card");
    if (!card || card.querySelector("[data-ziezo-novo-download]")) return;
    const link = document.createElement("a");
    link.className = "primary";
    link.dataset.ziezoNovoDownload = "";
    link.href = "/stream/downloads/novo/";
    link.textContent = "Instalar ZIEZO STREAM Novo";
    const oldLink = card.querySelector("a[download]");
    if (oldLink) {
      oldLink.classList.remove("primary");
      oldLink.classList.add("secondary");
      oldLink.textContent = "Baixar versão anterior";
      oldLink.before(link);
    } else card.append(link);
  };
  new MutationObserver(render).observe(root, { childList: true, subtree: true });
  render();
})();