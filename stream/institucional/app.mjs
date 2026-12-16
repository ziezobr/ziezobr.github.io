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

function driveFileView(id, key = null) {
  if (!idPattern.test(id ?? "") || (key !== null && !keyPattern.test(key))) return null;
  const url = new URL("https://drive.google.com/file/d/" + id + "/view");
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
function driveLink(row) {
  const url=driveFileView(row.drive_file_id,row.drive_resource_key);
  if(!url) return null;
  const link=el("a");
  link.className="video-card-link";
  link.href=url;
  link.target="_blank";
  link.rel="noopener noreferrer";
  link.setAttribute("aria-label",row.title+" (abre no Google Drive em outra aba)");
  const arrow=el("span","↗");
  arrow.setAttribute("aria-hidden","true");
  link.append(el("span",row.title),arrow);
  return link;
}
function draw() {
  const list=find("lista");
  const links=published.map(driveLink).filter(Boolean);
  find("estado").textContent=links.length?"":"Nenhum vídeo publicado.";
  list.replaceChildren(...links);
}
async function startViewer(value) {
  const state=find("estado");
  if(!/^[1-8]$/.test(value)) {state.textContent="Vídeo indisponível.";return;}
  state.textContent="Carregando vídeo…";
  try {
    const rows=await request(table+"?select="+fields+"&slot=eq."+value+"&published=eq.true");
    const row=rows.length===1?rows[0]:null;
    const link=row&&row.published&&row.slot===Number(value)?driveLink(row):null;
    if(!link){state.textContent="Vídeo indisponível.";return}
    state.textContent="O vídeo abre no Google Drive em outra aba.";
    find("lista").replaceChildren(link);
    document.title=row.title+" | ZIEZO Stream";
  } catch {state.textContent="Não foi possível carregar este vídeo.";}
}
function formFor(row) {
  const form = el("form");
  const title = el("input"); title.required = true; title.maxLength = 100; title.value = row.title;
  const titleLabel = el("label","Título"); titleLabel.append(title);
  const link = el("input"); link.type = "url"; link.maxLength = 2048; link.autocomplete = "off";
  link.placeholder = "https://drive.google.com/file/d/…/view";
  link.value = driveFileView(row.drive_file_id,row.drive_resource_key) ?? "";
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
      const updated=editors.filter(item=>item.published&&driveFileView(item.drive_file_id,item.drive_resource_key));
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
    published = data.filter(row=>driveFileView(row.drive_file_id,row.drive_resource_key));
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
