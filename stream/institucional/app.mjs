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
let published = [], editors = null;
const watchVideo=new URLSearchParams(location.search).get("video");
const playerArea=find("player"), playerTitle=find("videoTitulo");
const playerBar=el("div"); playerBar.className="video-toolbar";
playerTitle.before(playerBar); playerBar.append(playerTitle);
const playerStage=el("div"); playerStage.className="video-stage"; playerArea.append(playerStage);
const phoneLandscape=window.matchMedia("(orientation: landscape) and (max-height: 540px) and (pointer: coarse)");
let expandedByRotation=false, rotationDismissed=false;
const fullscreen=el("button","Tela cheia");
fullscreen.type="button";
fullscreen.className="video-expand";
fullscreen.setAttribute("aria-pressed","false");
playerBar.append(fullscreen);
const playerCSS=el("style");
playerCSS.textContent=`
.video-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 10px}
.video-toolbar h2{font-size:clamp(1rem,3.5vw,1.4rem);margin:0;overflow-wrap:anywhere}
.video-expand{flex:none;border-color:#685534;color:#f1cc80}
.video-stage{background:#060605;border:1px solid #392f22;border-radius:14px;overflow:hidden}
.video-stage iframe{border-radius:0}
html.ziezo-video-lock,html.ziezo-video-lock body{overflow:hidden;overscroll-behavior:none}
#player:is(.ziezo-video-expanded,:fullscreen){display:grid;grid-template-rows:auto minmax(0,1fr);background:#070706;padding:max(6px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box;color:#f1ece1}
#player.ziezo-video-expanded{position:fixed;inset:0;z-index:9999}
#player:is(.ziezo-video-expanded,:fullscreen) .video-toolbar{min-width:0;margin:0;padding:0 0 5px;border-bottom:1px solid #28251f}
#player:is(.ziezo-video-expanded,:fullscreen) .video-toolbar h2{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(.875rem,2.2vw,1.1rem);font-weight:600;letter-spacing:.012em}
#player:is(.ziezo-video-expanded,:fullscreen) .video-expand{font-size:.875rem;line-height:1.1;padding:6px 12px;border-color:#514531;border-radius:22px;background:#16130f;color:#f1cc80}
#player:is(.ziezo-video-expanded,:fullscreen) .video-stage{display:grid;place-items:center;min-width:0;min-height:0;container-type:size;border:0;border-radius:0;background:#070706}
#player:is(.ziezo-video-expanded,:fullscreen) .video-stage iframe{display:block;width:100%;height:100%;max-width:100%;max-height:100%;min-height:0;align-self:center;justify-self:center;border-radius:0}
@supports (width:1cqw){
  #player:is(.ziezo-video-expanded,:fullscreen) .video-stage iframe{width:min(100cqw,177.7778cqh);height:auto;aspect-ratio:16/9}
}
@media (orientation:landscape) and (max-height:540px){
  #player:not(.ziezo-video-expanded) .video-stage{max-width:min(100%,calc((100vh - 80px) * 1.7778));max-width:min(100%,calc((100dvh - 80px) * 1.7778));margin-inline:auto}
  #player:is(.ziezo-video-expanded,:fullscreen){grid-template-rows:minmax(0,1fr);padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);isolation:isolate}
  #player:is(.ziezo-video-expanded,:fullscreen) .video-toolbar{position:absolute;z-index:2;top:max(8px,env(safe-area-inset-top,0px));left:max(8px,env(safe-area-inset-left,0px));border:0;padding:0;pointer-events:none}
  #player:is(.ziezo-video-expanded,:fullscreen) .video-toolbar h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  #player:is(.ziezo-video-expanded,:fullscreen) .video-expand{pointer-events:auto;min-height:44px;min-width:54px;padding:6px 12px;background:#0c0b09e8;border-color:#7b694f;color:#fff}
  #player:is(.ziezo-video-expanded,:fullscreen) .video-stage iframe{width:100%;height:100%;aspect-ratio:auto}
}

.grid .video-card-link{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:12px 15px;color:#f1ece1;background:#171510;border:1px solid #392f22;border-radius:10px;text-decoration:none;font-weight:650}
.grid .video-card-link:hover,.grid .video-card-link:focus-visible{border-color:#f1cc80}
.grid .video-card-link span:last-child{color:#f1cc80;flex:none}
html.ziezo-watch,html.ziezo-watch body{height:100%;background:#070706}
.ziezo-watch header,.ziezo-watch main>p,.ziezo-watch main>h1,.ziezo-watch #lista,.ziezo-watch #areaAdm,.ziezo-watch footer{display:none!important}
.ziezo-watch main{width:100%;height:100%;max-width:none;padding:0;margin:0}
.ziezo-watch #publica{height:100%;margin:0;padding:0;border:0}
.ziezo-watch #estado{margin:0;padding:16px}
.ziezo-watch #estado:empty{display:none}
.ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native){box-sizing:border-box;width:100%;height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:#070706}
.ziezo-watch .video-toolbar{min-width:0;margin:0;padding:4px 0 8px;justify-content:flex-start}
.ziezo-watch .video-toolbar h2{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1rem}
.ziezo-watch .watch-back{display:inline-flex;align-items:center;min-height:44px;padding:0 8px;flex:none}
.ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native) .video-stage{display:grid;place-items:center;width:100%;height:100%;min-width:0;min-height:0;max-width:none;border:0;border-radius:0}
.ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native) iframe{width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:0}
@media (orientation:landscape) and (max-height:540px){
  .ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native){grid-template-rows:minmax(0,1fr);position:relative;isolation:isolate;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
  .ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native) .video-toolbar{position:absolute;z-index:2;top:max(5px,env(safe-area-inset-top,0px));left:max(6px,env(safe-area-inset-left,0px));padding:0;gap:6px;pointer-events:none}
  .ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native) .video-toolbar h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .ziezo-watch #player:not(.ziezo-video-expanded):not(.ziezo-video-native) .video-toolbar :is(.watch-back,button){pointer-events:auto;border:1px solid #69573e;border-radius:22px;background:#0c0b09e8;color:#fff;padding:6px 12px;font-size:.875rem;text-decoration:none}
}`;
document.head.append(playerCSS);
const nativeExpanded=()=>document.fullscreenElement===playerArea || document.webkitFullscreenElement===playerArea;
const fallbackExpanded=()=>playerArea.classList.contains("ziezo-video-expanded");
function fallbackPlayer(on) {
  playerArea.classList.toggle("ziezo-video-expanded",on);
  document.documentElement.classList.toggle("ziezo-video-lock",on);
  updateFullscreen();
}
function updateFullscreen() {
  const isNative=nativeExpanded();
  playerArea.classList.toggle("ziezo-video-native",isNative);
  const expanded=isNative||fallbackExpanded();
  const action=expanded?(expandedByRotation?"Voltar aos vídeos":"Sair da tela cheia"):"Tela cheia";
  fullscreen.textContent=expanded&&phoneLandscape.matches?"Sair":action;
  fullscreen.setAttribute("aria-label",action);
  fullscreen.setAttribute("aria-pressed",String(expanded));
}
async function closeFullscreen() {
  expandedByRotation=false;
  fallbackPlayer(false);
  const exit=document.exitFullscreen||document.webkitExitFullscreen;
  if (nativeExpanded() && typeof exit==="function") {
    try { await exit.call(document); updateFullscreen(); } catch { /* Native exit remains available in browser. */ }
  }
}
fullscreen.addEventListener("click",async()=>{
  if(nativeExpanded()||fallbackExpanded()){rotationDismissed=phoneLandscape.matches;await closeFullscreen();return}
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
function syncRotation() {
  if(watchVideo!==null) return;
  if (!phoneLandscape.matches) {
    rotationDismissed=false;
    if(expandedByRotation) void closeFullscreen();
    return;
  }
  if(!rotationDismissed&&!playerArea.hidden&&playerStage.querySelector("iframe")&&!nativeExpanded()&&!fallbackExpanded()){
    expandedByRotation=true;
    fallbackPlayer(true);
  }
}
phoneLandscape.addEventListener("change",()=>{
  syncRotation();
  updateFullscreen();
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&fallbackExpanded()){
    event.preventDefault(); rotationDismissed=phoneLandscape.matches; void closeFullscreen();
  }
});
window.addEventListener("pagehide",()=>{
  expandedByRotation=false; fallbackPlayer(false);
});
window.addEventListener("pageshow",syncRotation);
function mountVideo(row) {
  const src=drivePreview(row.drive_file_id,row.drive_resource_key);
  if(!src) return false;
  const frame=el("iframe");
  frame.title=row.title;
  frame.referrerPolicy="no-referrer";
  frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-presentation");
  frame.setAttribute("allow","fullscreen; encrypted-media");
  frame.allowFullscreen=true;
  frame.src=src;
  playerTitle.textContent=row.title;
  playerStage.replaceChildren(frame);
  playerArea.hidden=false;
  return true;
}
function draw() {
  find("estado").textContent=published.length?"":"Nenhum vídeo publicado.";
  const list=find("lista");
  list.replaceChildren();
  for(const row of published) {
    const link=el("a");
    link.className="video-card-link";
    link.href="/stream/institucional/?video="+row.slot+"&v=mobile2";
    const sameTab=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
      || navigator.maxTouchPoints>1 || window.matchMedia("(pointer: coarse)").matches;
    if(!sameTab){link.target="_blank";link.rel="noopener";}
    link.setAttribute("aria-label",row.title+(sameTab?"":" (abre em outra aba)"));
    const arrow=el("span","↗"); arrow.setAttribute("aria-hidden","true");
    link.append(el("span",row.title),arrow);
    list.append(link);
  }
}
async function startViewer(value) {
  document.documentElement.classList.add("ziezo-watch");
  const state=find("estado");
  const back=el("a","Voltar");
  back.className="watch-back"; back.href="./";
  back.setAttribute("aria-label","Voltar aos vídeos institucionais");
  playerBar.prepend(back);
  function unavailable(message) {
    const link=el("a","Voltar aos vídeos");
    link.href="./"; state.textContent=message+" "; state.append(link);
  }
  if(!/^[1-8]$/.test(value)) {unavailable("Vídeo indisponível.");return;}
  state.textContent="Carregando vídeo…";
  try {
    const rows=await request(table+"?select="+fields+"&slot=eq."+value+"&published=eq.true");
    const row=rows.length===1?rows[0]:null;
    if(!row||!row.published||row.slot!==Number(value)||!mountVideo(row)){unavailable("Vídeo indisponível.");return}
    state.textContent="";
    document.title=row.title+" | ZIEZO Stream";
  } catch {unavailable("Não foi possível carregar este vídeo.");}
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
if(watchVideo===null) void start();
else void startViewer(watchVideo);
