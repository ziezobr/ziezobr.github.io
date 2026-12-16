const idPattern = /^[A-Za-z0-9_-]{10,128}$/;
const keyPattern = /^[A-Za-z0-9_-]{1,128}$/;

function parseDriveLink(value) {
  let url;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.origin !== "https://drive.google.com" || url.username || url.password) return null;
  const match = /^\/file\/d\/([A-Za-z0-9_-]+)(?:\/(?:view|preview))?\/?$/.exec(url.pathname);
  const id = match?.[1] ?? (url.pathname === "/open" ? url.searchParams.get("id") : null);
  const key = url.searchParams.get("resourcekey");
  if (!idPattern.test(id ?? "") || (key !== null && !keyPattern.test(key))) return null;
  return { id, key };
}

function drivePreview(id, key = null) {
  if (!idPattern.test(id ?? "") || (key !== null && !keyPattern.test(key))) return null;
  const url = new URL("https://drive.google.com/file/d/" + id + "/preview");
  if (key) url.searchParams.set("resourcekey", key);
  return url.href;
}

const project = "https://jxmkyzpscscajnnkerhd.supabase.co";
const publicKey = "sb_publishable_WOSBOFaeQdYlQ09_ip_bfw_00nnHY9N";
const storage = "sb-jxmkyzpscscajnnkerhd-auth-token";
const fields = "slot,title,drive_file_id,drive_resource_key,published";
const table = "/rest/v1/institutional_video_slots";
const find = id => document.getElementById(id);
const el = (tag, text) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
};
function accessToken() {
  try {
    const session = JSON.parse(localStorage.getItem(storage) ?? "null");
    return typeof session?.access_token === "string" && session.access_token.length < 12000
      ? session.access_token : "";
  } catch { return ""; }
}
async function request(path, token = "", options = {}) {
  const headers = new Headers(options.headers);
  headers.set("apikey", publicKey);
  if (token) headers.set("Authorization", "Bearer " + token);
  const res = await fetch(project + path, {...options,headers,cache:"no-store",redirect:"error"});
  if (!res.ok) throw new Error("Falha na solicitação");
  return res.json();
}
let chosen = null, published = [], editors = null;
const playerArea=find("player"), playerTitle=find("videoTitulo");
const playerBar=el("div"); playerBar.className="video-toolbar";
playerTitle.before(playerBar); playerBar.append(playerTitle);
const fullscreen=el("button","Tela cheia");
fullscreen.type="button";
fullscreen.className="video-expand";
fullscreen.setAttribute("aria-pressed","false");
playerBar.append(fullscreen);
const playerCSS=el("style");
playerCSS.textContent=`
.video-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0}
.video-toolbar h2{font-size:clamp(1rem,3.5vw,1.4rem);margin:0;overflow-wrap:anywhere}
.video-expand{flex:none}
html.ziezo-video-lock,html.ziezo-video-lock body{overflow:hidden;overscroll-behavior:none}
#player.ziezo-video-expanded,#player:fullscreen{display:flex;flex-direction:column;background:#060605;padding:8px max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));padding-top:max(8px,env(safe-area-inset-top));box-sizing:border-box;color:#f1ece1}
#player.ziezo-video-expanded{position:fixed;inset:0;z-index:9999}
#player.ziezo-video-expanded iframe,#player:fullscreen iframe{width:100%;min-height:0;height:0;flex:1;aspect-ratio:auto;border-radius:0}
#player.ziezo-video-expanded .video-toolbar,#player:fullscreen .video-toolbar{margin:0 0 8px}
`;
document.head.append(playerCSS);
const nativeExpanded=()=>document.fullscreenElement===playerArea || document.webkitFullscreenElement===playerArea;
const fallbackExpanded=()=>playerArea.classList.contains("ziezo-video-expanded");
function fallbackPlayer(on) {
  playerArea.classList.toggle("ziezo-video-expanded",on);
  document.documentElement.classList.toggle("ziezo-video-lock",on);
  updateFullscreen();
}
function updateFullscreen() {
  const expanded=nativeExpanded()||fallbackExpanded();
  fullscreen.textContent=expanded?"Sair da tela cheia":"Tela cheia";
  fullscreen.setAttribute("aria-pressed",String(expanded));
}
async function closeFullscreen() {
  fallbackPlayer(false);
  const exit=document.exitFullscreen||document.webkitExitFullscreen;
  if (nativeExpanded() && typeof exit==="function") {
    try { await exit.call(document); updateFullscreen(); } catch { /* Native exit remains available in browser. */ }
  }
}
fullscreen.addEventListener("click",async()=>{
  if(nativeExpanded()||fallbackExpanded()){await closeFullscreen();return}
  const request=playerArea.requestFullscreen||playerArea.webkitRequestFullscreen;
  if(typeof request==="function"){
    try {
      await request.call(playerArea);
      if(nativeExpanded()){updateFullscreen();return}
    } catch { /* iPhone can refuse fullscreen for an embedded player. */ }
  }
  fallbackPlayer(true);
});
document.addEventListener("fullscreenchange",updateFullscreen);
document.addEventListener("webkitfullscreenchange",updateFullscreen);
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&fallbackExpanded()){event.preventDefault();fallbackPlayer(false);}
});
window.addEventListener("pagehide",()=>fallbackPlayer(false));
function draw() {
  const state = find("estado");
  state.textContent = published.length ? "" : "Nenhum vídeo publicado.";
  const list = find("lista");
  list.replaceChildren();
  const frameArea = find("player");
  const current = published.find(row => row.slot === chosen);
  if (!current) {
    void closeFullscreen();
    frameArea.hidden = true;
    frameArea.querySelector("iframe")?.remove();
  }
  for (const row of published) {
    const button = el("button", row.title);
    button.type = "button";
    button.setAttribute("aria-pressed", String(row.slot === chosen));
    button.addEventListener("click", () => {
      const src = drivePreview(row.drive_file_id,row.drive_resource_key);
      if (!src) return;
      chosen = row.slot;
      const frame = el("iframe");
      frame.title = row.title;
      frame.referrerPolicy = "no-referrer";
      frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-presentation");
      frame.setAttribute("allow","fullscreen; encrypted-media");
      frame.allowFullscreen = true;
      frame.src = src;
      find("videoTitulo").textContent = row.title;
      frameArea.querySelector("iframe")?.remove();
      frameArea.append(frame);
      frameArea.hidden = false;
      for (const control of list.querySelectorAll("button")) control.setAttribute("aria-pressed",String(control===button));
    });
    list.append(button);
  }
}
function formFor(row) {
  const form = el("form");
  const title = el("input"); title.required = true; title.maxLength = 100; title.value = row.title;
  const titleLabel = el("label","Título"); titleLabel.append(title);
  const link = el("input"); link.type = "url"; link.maxLength = 2048; link.autocomplete = "off";
  link.placeholder = "https://drive.google.com/file/d/…/view";
  link.value = drivePreview(row.drive_file_id,row.drive_resource_key) ?? "";
  const linkLabel = el("label","Link do Google Drive"); linkLabel.append(link);
  const checkbox = el("input"); checkbox.type = "checkbox"; checkbox.checked = row.published;
  const show = el("label"," Exibir no site"); show.prepend(checkbox);
  const save = el("button","Salvar vídeo"); save.type = "submit";
  const state = el("p"); state.setAttribute("role","status");
  form.append(el("h3","Vídeo " + row.slot),titleLabel,linkLabel,show,save,state);
  form.addEventListener("submit",async event => {
    event.preventDefault();
    const parsed = link.value.trim() ? parseDriveLink(link.value) : null;
    if (!title.value.trim() || (!parsed && (link.value.trim() || checkbox.checked))) {
      state.textContent="Adicione um título e, para publicar, um link válido de um arquivo do Drive.";return;
    }
    const token = accessToken();
    if (!token) { state.textContent="Entre novamente no Stream.";return; }
    save.disabled=true; state.textContent="Salvando…";
    try {
      const result = await request(table+"?slot=eq."+row.slot+"&select="+fields,token,{
        method:"PATCH",headers:{"Content-Type":"application/json","Prefer":"return=representation"},
        body:JSON.stringify({title:title.value.trim(),drive_file_id:parsed?.id??null,
          drive_resource_key:parsed?.key??null,published:checkbox.checked}),
      });
      if (result.length!==1 || result[0].slot!==row.slot) throw new Error("Not saved");
      editors = editors.map(item=>item.slot===row.slot?result[0]:item);
      const updated=editors.filter(item=>item.published&&drivePreview(item.drive_file_id,item.drive_resource_key));
      if(chosen===row.slot){chosen=null;find("player").querySelector("iframe")?.remove();}
      published=updated;draw();
      state.textContent=checkbox.checked?"Publicado.":"Salvo sem publicar.";
    } catch {state.textContent="Não deu para salvar. Saia e entre novamente no Stream se sua sessão expirou.";}
    finally {save.disabled=false;}
  });
  return form;
}
async function start() {
  try {
    const data = await request(table+"?select="+fields+"&published=eq.true&order=slot");
    published = data.filter(row=>drivePreview(row.drive_file_id,row.drive_resource_key));
    draw();
  } catch { find("estado").textContent="Não foi possível carregar os vídeos agora."; }
  const token = accessToken();
  const showAccessStatus = (message) => {
    const area = find("areaAdm");
    const note = el("p", message + " ");
    note.setAttribute("role", "status");
    const back = el("a", "Voltar ao Stream");
    back.href = "/stream/";
    note.append(back);
    area.after(note);
  };
  if (!token) {
    showAccessStatus("Para gerenciar os vídeos, entre no Stream com a conta de administrador no mesmo navegador.");
    return;
  }
  try {
    const user = await request("/auth/v1/user",token);
    if (user.app_metadata?.stream_media_role!=="owner") {
      showAccessStatus("Esta conta não tem permissão para editar os vídeos.");
      return;
    }
    editors = await request(table+"?select="+fields+"&order=slot",token);
    if (editors.length!==8) {
      showAccessStatus("Conta de administrador reconhecida, mas os campos não carregaram. Saia e entre no Stream para renovar sua sessão.");
      return;
    }
    const wrap=find("formularios");
    wrap.replaceChildren(...editors.map(formFor));
    const manage=find("manage");
    manage.addEventListener("click",()=>{
      const panel=find("editores"); panel.hidden=!panel.hidden;
      manage.setAttribute("aria-expanded",String(!panel.hidden));
    });
    find("editores").hidden=false;
    manage.setAttribute("aria-expanded","true");
    find("areaAdm").hidden=false;
  } catch {
    showAccessStatus("Não foi possível carregar o acesso de administrador. Volte ao Stream e confira se ainda está conectado.");
  }
}
void start();
