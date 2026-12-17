/* Via Empregos — prévia modernizada (demonstração).
   Tudo roda neste aparelho, no navegador (localStorage). Nada é cobrado,
   enviado ou publicado de verdade. Ver README.md. */
"use strict";
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (ts) => new Date(ts).toLocaleDateString("pt-BR");

/* ---- As 14 vagas reais conferidas no site atual da agência (Araxá) ---- */
const SEED_JOBS = [
  {
    "id": "D01",
    "title": "Auxiliar de limpeza",
    "company": "Empresa fictícia",
    "city": "Araxá",
    "area": "Serviços gerais",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Organizar e higienizar os espaços da empresa."
  },
  {
    "id": "D02",
    "title": "Auxiliar de cozinha",
    "company": "Empresa fictícia",
    "city": "Araxá",
    "area": "Alimentação",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Ajudar no preparo dos alimentos e na limpeza da cozinha."
  },
  {
    "id": "D03",
    "title": "Atendente de loja",
    "company": "Empresa fictícia",
    "city": "Patos de Minas",
    "area": "Comércio",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Atender clientes e organizar os produtos."
  },
  {
    "id": "D04",
    "title": "Auxiliar de produção",
    "company": "Empresa fictícia",
    "city": "Serra do Salitre",
    "area": "Indústria",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Apoiar a montagem e a organização da produção."
  },
  {
    "id": "D05",
    "title": "Assistente financeiro",
    "company": "Empresa fictícia",
    "city": "Araxá",
    "area": "Financeiro",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Organizar documentos e acompanhar pagamentos."
  },
  {
    "id": "D06",
    "title": "Operadora de caixa",
    "company": "Empresa fictícia",
    "city": "Patos de Minas",
    "area": "Comércio",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Registrar vendas e atender clientes."
  },
  {
    "id": "D07",
    "title": "Soldador industrial",
    "company": "Empresa fictícia",
    "city": "Araxá",
    "area": "Indústria",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Apoiar a equipe de soldagem. A agência confere as experiências anteriores.",
    "question": "Em que tipo de trabalho você já usou solda?",
    "minExperienceMonths": 12,
    "proofRequired": "Certificado de solda (exemplo)"
  },
  {
    "id": "D08",
    "title": "Vendedor externo",
    "company": "Empresa fictícia",
    "city": "Serra do Salitre",
    "area": "Comércio",
    "regime": "CLT",
    "salary": "A combinar",
    "desc": "Visitar clientes e apresentar os produtos."
  }
];
/* Planos reais conferidos no site atual */
const PLANS = [
  { name: "Avulsa", price: 40, days: 30, label: "1 candidatura avulsa" },
  { name: "Bronze", price: 60, days: 30, label: "30 dias de candidaturas" },
  { name: "Prata", price: 80, days: 90, label: "3 meses de candidaturas" },
  { name: "Ouro", price: 100, days: 150, label: "5 meses de candidaturas" }
];
const EDU_ORDER = ["Não terminei o ensino fundamental", "Ensino fundamental completo", "Ensino médio incompleto", "Ensino médio completo", "Curso técnico", "Ensino superior incompleto", "Ensino superior completo"];
const STAGES = [
  { id: "em_analise", label: "Recebidas" },
  { id: "em_revisao", label: "Conferir à mão" },
  { id: "encaminhado", label: "Currículo encaminhado" },
  { id: "aprovado", label: "Selecionadas pela empresa" },
  { id: "reprovado", label: "Não aprovadas" }
];
const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.id, s.label]));
STAGE_LABEL.bloqueado = "Não seguiu (sem o perfil da vaga)";

/* ---- Estado (fica salvo só neste navegador) ---- */
const KEY = "viaEmpregosDemo.ios.public.v2";
function defaultState() {
  return {
    user: null,               // {name,email,phone,city,provider}
    resume: null,             // currículo estruturado
    plan: null,               // {name,price,days,method,startedAt,expiresAt}
    applications: [],         // {id,jobId,jobTitle,candidate,status,screening,score,answers,proofNote,createdAt}
    notifications: [],        // {id,title,body,createdAt,read}
    pendingJobs: [],          // vagas enviadas por empresas, esperando aprovação
    extraJobs: [],            // vagas novas publicadas pela agência/empresas aprovadas
    courses: [],              // começa vazio: o site atual diverge no preço dos cursos
    interests: [],            // ids de cursos com interesse do candidato
    settings: { loyalty: 0, veteran: 0, referral: 0, bonus: 0 },
    alerts: { role: "", city: "", whatsapp: true, email: true }
  };
}
let S;
try { S = Object.assign(defaultState(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
catch { S = defaultState(); }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
function allJobs() { return [...S.extraJobs, ...SEED_JOBS]; }
function planActive() { return !!(S.plan && S.plan.expiresAt > Date.now()); }
function planUsable() { return planActive() && (S.plan.name !== "Avulsa" || (S.plan.remaining ?? 1) > 0); }
function notify(title, body) {
  S.notifications.unshift({ id: Date.now() + Math.random(), title, body, createdAt: Date.now(), read: false });
  save();
}
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), 3400);
}

/* ---- Navegação ---- */
let currentTab = "inicio";
const appRoot = new URL("./", document.currentScript.src);
for(const link of $$("a[href]")){
  const href=link.getAttribute("href");
  if(href.startsWith("./")||href.startsWith("../"))link.href=new URL(href,location.href);
}
const publicPaths = {inicio:"",vagas:"vagas/",conta:"minha-area/",empresa:"empresa/",cursos:"cursos/"};
const titles = {inicio:"Via Empregos · Oportunidades em Araxá",vagas:"Vagas | Via Empregos",conta:"Minha área | Via Empregos",empresa:"Para empresas | Via Empregos",cursos:"Cursos | Via Empregos"};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const scrollBehavior = () => reduceMotion.matches ? "instant" : "smooth";
function publicTabFromPath(){
  const part=location.pathname.slice(appRoot.pathname.length).replace(/index\.html$/, "").replace(/\/$/, "");
  return Object.keys(publicPaths).find(k=>publicPaths[k].replace(/\/$/,"")===part) || "inicio";
}
function go(tab, {write=true, scroll=true, focus=false}={}) {
  if(!Object.hasOwn(publicPaths,tab) || !$("#view-inicio"))return;
  currentTab = tab;
  if(write){
    const dest=new URL(publicPaths[tab],appRoot);
    if(location.pathname!==dest.pathname) history.pushState(null,"",dest);
  }
  document.title=titles[tab];
  for(const name of Object.keys(publicPaths)) $("#view-"+name).classList.toggle("hidden",name!==tab);
  $$("nav [data-nav], .header-actions [data-nav]").forEach((b)=>{
    b.classList.toggle("active",b.dataset.nav===tab);
    if(b.dataset.nav===tab)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
  });
  if(tab==="vagas")renderJobs();
  if(tab==="conta")renderConta();
  if(tab==="cursos")renderCourses();
  if(scroll)window.scrollTo({top:0,behavior:"instant"});
  if(focus){
    const heading=$("#view-"+tab+" h1");
    heading?.setAttribute("tabindex","-1");heading?.focus({preventScroll:true});
  }
}
$(".home-search")?.setAttribute("action",new URL("vagas/",appRoot).href);
$$("[data-nav]").forEach(b=>{
  const tab=b.dataset.nav;
  if(b.tagName==="A" && Object.hasOwn(publicPaths,tab)) b.href=new URL(publicPaths[tab],appRoot);
  b.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(b.tagName==="A")e.preventDefault();
    go(tab,{focus:true});
  });
});
window.addEventListener("popstate",()=>{
  const tab=publicTabFromPath();
  if($("#view-inicio")&&tab!==currentTab)go(tab,{write:false,focus:true});
});

/* ---- Modais ---- */
let modalTrigger = null;
function openModal(id) {
  const modal = $(id);
  modalTrigger = document.activeElement;
  modal.classList.remove("hidden");
  document.body.classList.add("has-modal");
  $("[data-close]", modal).focus({preventScroll:true});
}
function closeModals() {
  if (!$(".modal-bg:not(.hidden)")) return;
  $$(".modal-bg").forEach((m) => m.classList.add("hidden"));
  document.body.classList.remove("has-modal");
  if (modalTrigger?.isConnected) modalTrigger.focus({preventScroll:true});
  modalTrigger = null;
}
$$("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
$$(".modal-bg").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));
document.addEventListener("keydown", (e) => {
  const modal = $(".modal-bg:not(.hidden)");
  if (!modal) return;
  if (e.key === "Escape") { closeModals(); pendingJobId = null; }
  if (e.key !== "Tab") return;
  const nodes = $$("button, input, select, textarea, a[href]", modal).filter((el) => !el.disabled && el.getClientRects().length);
  const first = nodes[0], last = nodes.at(-1);
  if (!first) return;
  const active = document.activeElement;
  if (!nodes.includes(active) || (e.shiftKey ? active === first : active === last)) {
    e.preventDefault(); (e.shiftKey ? last : first).focus();
  }
});

/* ---- Vagas: busca por palavra, cidade e área ---- */
const phoneLayout = matchMedia("(max-width: 760px)");
const normalize = (value) => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let activeJob = null, shownJobs = 6;
function jobMatches(job, q, city, area) {
  const hay = normalize(`${job.title} ${job.company} ${job.city} ${job.area} ${job.id}`);
  if (q && !normalize(q).split(/\s+/).every((w) => hay.includes(w))) return false;
  if (city && normalize(job.city) !== normalize(city)) return false;
  if (area && normalize(job.area || "") !== normalize(area)) return false;
  return true;
}
function jobDetails(j, mobile = false) {
  const location = esc(j.city), regime = j.regime || "CLT";
  const experience = j.minExperienceMonths ? `${j.minExperienceMonths} meses de experiência` : "";
  return `
    <p class="detail-label">Detalhes da vaga · ${esc(j.id)}</p>
    ${mobile ? "" : `<h3>${esc(j.title)}</h3><p class="detail-company">${esc(j.company)} · ${location}</p>`}
    <div class="job-meta"><span class="chip salary">${esc(j.salary || "A combinar")}</span><span class="chip">${esc(regime)}</span>${j.area ? `<span class="chip">${esc(j.area)}</span>` : ""}</div>
    <hr>
    <p class="detail-label">Sobre a oportunidade</p>
    <p class="detail-text">${esc((j.desc || "").replace(/^Vaga [^,]+, publicada em \d{2}\/\d{2}\/\d{4} no site atual\.\s*/, "") || "Consulte a agência para saber mais sobre esta oportunidade.")}</p>
    ${j.requirements ? `<p class="detail-text"><strong>Requisitos:</strong> ${esc(j.requirements)}</p>` : ""}
    ${j.minEducation || experience ? `<p class="detail-text"><strong>Critérios de seleção:</strong> ${[j.minEducation, experience].filter(Boolean).map(esc).join(" · ")}</p>` : ""}
    <button class="btn-big btn-primary" type="button" data-apply="${esc(j.id)}">Me candidatar</button>`;
}
function updateFilterOptions() {
  for (const [sel, field] of [["#city", "city"], ["#area", "area"]]) {
    const select = $(sel);
    const existing = new Set([...select.options].map((o) => normalize(o.value)));
    for (const j of allJobs()) {
      if (j[field] && !existing.has(normalize(j[field]))) {
        select.add(new Option(j[field], j[field]));
        existing.add(normalize(j[field]));
      }
    }
  }
}
function renderJobs() {
  if (!$("#jobs-list")) return;
  updateFilterOptions();
  const q = $("#q").value.trim(), city = $("#city").value, area = $("#area").value;
  const jobs = allJobs().filter(j => jobMatches(j, q, city, area));
  const shown = jobs.slice(0, shownJobs);
  const mobile = phoneLayout.matches;
  const list = $("#jobs-list");
  const detail = $("#job-detail");
  const active = shown.find(j => String(j.id) === activeJob) || (!mobile ? shown[0] : null);
  activeJob = active ? String(active.id) : null;
  list.innerHTML = shown.map((j, i) => {
    const selected = j === active;
    return `<article class="job-card${selected ? " selected" : ""}">
      <button class="job-select" type="button" data-job="${esc(j.id)}" ${mobile ? `aria-expanded="${selected}" aria-controls="job-inline-${i}"` : `aria-pressed="${selected}" aria-controls="job-detail"`}>
        <span class="job-title">${esc(j.title)}</span>
        <span class="dim">${esc(j.company)} · ${esc(j.city)}</span>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        <span class="job-labels"><span class="chip">${esc(j.regime || "CLT")}</span>${j.area ? `<span class="chip">${esc(j.area)}</span>` : ""}</span>
      </button>
      ${mobile ? `<div class="job-detail-mobile" id="job-inline-${i}" ${selected ? "" : "hidden"}>${selected ? jobDetails(j, true) : ""}</div>` : ""}
    </article>`;
  }).join("");
  detail.innerHTML = active && !mobile ? jobDetails(active) : "";
  $("#results-count").textContent = `${jobs.length} ${jobs.length === 1 ? "vaga encontrada" : "vagas encontradas"}`;
  $("#job-board").hidden = jobs.length === 0;
  $("#jobs-empty").classList.toggle("hidden", jobs.length > 0);
  $("#more-jobs").hidden = shown.length >= jobs.length;
  $$("[data-job]", list).forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.job;
    activeJob = mobile && activeJob === id ? null : id;
    renderJobs();
    $$("[data-job]", list).find(next => next.dataset.job === id)?.focus({preventScroll:true});
  }));
  $$("[data-apply]", $("#job-board")).forEach(b => b.addEventListener("click", () => startApply(b.dataset.apply)));
}
function animateCount() {
  if (!$("#hero-count")) return;
  const total = allJobs().length;
  $("#hero-count").textContent = `${total} ${total === 1 ? "vaga no quadro" : "vagas no quadro"}`;
}
function applyFilters() { activeJob = null; shownJobs = 6; renderJobs(); }
$("#search-form")?.addEventListener("submit", e => { e.preventDefault(); applyFilters(); $(".directory-heading").scrollIntoView({behavior:scrollBehavior()}); });
$("#area")?.addEventListener("change", applyFilters);
$("#city")?.addEventListener("change", applyFilters);
$("#clear-filters")?.addEventListener("click", () => {
  for (const id of ["#q","#city","#area"]) $(id).value = "";
  applyFilters(); $("#q").focus();
});
$("#more-jobs")?.addEventListener("click", () => {
  const previous = shownJobs; shownJobs += 6; renderJobs();
  $$("[data-job]", $("#jobs-list"))[previous]?.focus();
});
phoneLayout.addEventListener("change", () => { activeJob = null; renderJobs(); });

/* ---- Entrar (demonstrativo, com estados) ---- */
let pendingJobId = null;
function updateNavConta() { if ($("#nav-conta")) $("#nav-conta").textContent = "Minha área"; }
function doLogin(user, btn) {
  const original = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Conectando…';
  setTimeout(() => {
    S.user = user; save(); updateNavConta();
    btn.disabled = false; btn.innerHTML = "✓ Você entrou!";
    setTimeout(() => { btn.innerHTML = original; closeModals(); toast(`Olá, ${user.name.split(" ")[0]}! Você entrou.`); if (pendingJobId) { const j = pendingJobId; pendingJobId = null; startApply(j); } else go("conta"); }, 600);
  }, 800);
}
$$("[data-provider]").forEach((b) => b.addEventListener("click", () => {
  const names = { google: "Google", facebook: "Facebook", linkedin: "LinkedIn" };
  doLogin({ name: "Candidato(a) " + names[b.dataset.provider], email: "", phone: "", city: "", provider: b.dataset.provider }, b);
}));
$("#login-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#l-email").value.trim();
  if (!/^[^@\s]+@example\.test$/i.test(email)) { $("#login-err").classList.remove("hidden"); $("#login-form").classList.add("shake"); setTimeout(() => $("#login-form").classList.remove("shake"), 450); return; }
  $("#login-err").classList.add("hidden");
  doLogin({ name: $("#l-name").value.trim(), email, phone: "", city: "", provider: "email" }, $("#login-submit"));
});
$$("[data-login]").forEach((b) => b.addEventListener("click", () => openModal("#modal-login")));

/* ---- Planos e checkout Asaas (demonstrativo, em modal) ---- */
let chosenPlan = null;
function renderPlans() {
  $("#plans-list").innerHTML = PLANS.map((p, i) => `
    <div class="plan-card">
      <div><strong>${esc(p.name)}</strong><br><span class="dim">${esc(p.label)} </span></div>
      <div class="plan-price">R$ ${p.price},00</div>
      <button class="btn-big btn-primary" type="button" data-plan="${i}">Escolher ${esc(p.name)}</button>
    </div>`).join("");
  $$("[data-plan]").forEach((b) => b.addEventListener("click", () => {
    chosenPlan = PLANS[Number(b.dataset.plan)];
    $("#plans-step").classList.add("hidden"); $("#pay-done").classList.add("hidden"); $("#pay-step").classList.remove("hidden");
    $("#modal-plans").setAttribute("aria-labelledby", "pay-title"); $("#pay-method").focus();
    $("#pay-summary").textContent = `Plano ${chosenPlan.name} — R$ ${chosenPlan.price},00 — vale por ${chosenPlan.days} dias.`;
    $("#btn-pay").innerHTML = `Simular R$ ${chosenPlan.price},00`;
  }));
}
function openPlans() {
  $("#plans-title").textContent = S.plan && !planActive() ? "Seu plano venceu" : (planActive() && !planUsable() ? "Você já usou sua candidatura avulsa" : "Escolha como se candidatar");
  $("#modal-plans").setAttribute("aria-labelledby", "plans-title");
  renderPlans(); $("#plans-step").classList.remove("hidden"); $("#pay-step").classList.add("hidden"); $("#pay-done").classList.add("hidden"); openModal("#modal-plans"); }
$("#btn-pay")?.addEventListener("click", () => {
  const btn = $("#btn-pay"); const method = $("#pay-method").value;
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Processando o pagamento…';
  setTimeout(() => {
    const now = Date.now();
    S.plan = { name: chosenPlan.name, price: chosenPlan.price, days: chosenPlan.days, method, startedAt: now, expiresAt: now + chosenPlan.days * 86400000, remaining: chosenPlan.name === "Avulsa" ? 1 : null };
    notify("Plano valendo!", `Seu plano ${chosenPlan.name} foi pago (demonstração) e vale até ${fmtDate(S.plan.expiresAt)}. Pode se candidatar às vagas.`);
    save();
    btn.disabled = false;
    $("#pay-step").classList.add("hidden"); $("#pay-done").classList.remove("hidden"); $("#modal-plans").setAttribute("aria-labelledby", "paid-title"); $("#btn-pay-done").focus();
    $("#receipt").textContent = `Recibo (demonstração): Plano ${chosenPlan.name} · R$ ${chosenPlan.price},00 · pago por ${method} na Asaas · vale até ${fmtDate(S.plan.expiresAt)}.`;
  }, 1200);
});
$("#btn-pay-done")?.addEventListener("click", () => { closeModals(); if (pendingJobId) { const j = pendingJobId; pendingJobId = null; startApply(j); } else { go("vagas"); } renderConta(); });

/* ---- Currículo: tempo de experiência calculado pelas datas ---- */
function expMonths(r) {
  if (!r || !r.expStart) return 0;
  const start = new Date(r.expStart + "-01");
  const end = r.expCurrent || !r.expEnd ? new Date() : new Date(r.expEnd + "-01");
  return Math.max(0, (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()));
}
function resumeComplete(r) { return !!(r && r.headline && r.educationLevel); }

/* ---- Candidatura com filtro em camadas ----
   1) Requisito que elimina é cruzado com o currículo (escolaridade e tempo de
      experiência calculado das datas) — não basta a pessoa dizer "sim".
   2) Pergunta aberta pede detalhe; resposta curta demais vai para conferência.
   3) Comprovação pedida registra o documento informado.
   Quem não bate é barrado com o motivo em palavra simples; quem fica
   duvidoso cai na fila "Conferir à mão" da agência, com o motivo. */
let applyingJob = null;
function askForResume(jobId) {
  pendingJobId = jobId;
  go("conta");
  $("#resume-form").scrollIntoView({behavior:scrollBehavior()});
  $("#r-headline").focus({preventScroll:true});
}
function educationCheck(job,r) {
  const need = job.minEducation, have = r.educationLevel;
  const basics = EDU_ORDER.slice(0,4);
  if (!need || have === need || have === "Ensino superior completo") return "ok";
  if (!EDU_ORDER.includes(have) || !EDU_ORDER.includes(need)) return "review";
  if (basics.includes(need)) return EDU_ORDER.indexOf(have) < EDU_ORDER.indexOf(need) ? "no" : "ok";
  if (basics.includes(have)) return "no";
  return "review";
}
function showRequirementMismatch(job,r) {
  applyingJob = job;
  $("#apply-result").classList.add("hidden"); $("#apply-main").classList.remove("hidden");
  $("#modal-apply").setAttribute("aria-labelledby","apply-title");
  $("#apply-title").textContent = "Confira o que a vaga pede";
  $("#apply-body").innerHTML = `<p>Esta vaga pede <strong>${esc(job.minEducation.toLowerCase())}</strong>. No seu currículo está <strong>${esc(r.educationLevel.toLowerCase())}</strong>.</p>
    <p>Se estiver errado, corrija seu currículo. Você não precisa pagar para fazer isso.</p>
    <div class="row-gap"><button class="btn-big btn-primary" id="correct-cv" type="button">Corrigir meu currículo</button><button class="btn-big btn-ghost" id="other-jobs" type="button">Ver outras vagas</button></div>`;
  $("#correct-cv").addEventListener("click", () => { closeModals(); askForResume(job.id); });
  $("#other-jobs").addEventListener("click", () => { closeModals(); $(".directory-heading").scrollIntoView({behavior:scrollBehavior()}); });
  openModal("#modal-apply");
}

function startApply(jobId) {
  const job = allJobs().find((j) => String(j.id) === String(jobId));
  if (!job) return;
  if (!S.user) { pendingJobId = jobId; openModal("#modal-login"); return; }
  if (S.applications.some((a) => String(a.jobId) === String(jobId) && a.status !== "bloqueado")) { toast("Você já mandou seu currículo para essa vaga."); go("conta"); return; }
  if (!resumeComplete(S.resume)) { askForResume(jobId); return; }
  const r = S.resume;
  if (educationCheck(job,r) === "no") { showRequirementMismatch(job,r); return; }
  if (!planUsable()) { pendingJobId = jobId; openPlans(); return; }
  applyingJob = job;
  $("#apply-result").classList.add("hidden"); $("#apply-main").classList.remove("hidden");
  $("#modal-apply").setAttribute("aria-labelledby","apply-title");
  $("#apply-title").textContent = job.title;
  if (!r.fileName) {
    $("#apply-body").innerHTML = '<p>Antes de responder, escolha o currículo fictício. Não vamos abrir nenhum arquivo do seu aparelho.</p><button class="btn-big btn-primary" type="button" id="demo-cv">Usar currículo fictício</button>';
    $("#demo-cv").onclick = () => { r.fileName="Curriculo-de-exemplo.pdf"; save(); openDemoQuiz(job); };
    openModal("#modal-apply");
    return;
  }
  openModal("#modal-apply");
  openDemoQuiz(job);
  return;
}
const DEMO_QUIZ = [
  ["Experiência", [["demo-xp","Quanto tempo você trabalhou na área?",["Ainda não trabalhei na área","Menos de 1 ano","1 a 3 anos","Mais de 3 anos"]],["demo-story","O que você já fez nessa área?",null]]],
  ["O que você sabe fazer", [["demo-skills","Qual habilidade você pode usar nesse trabalho?",null]]],
  ["Horário e local", [["demo-start","Pode começar nas próximas duas semanas?",["Sim","Não"]],["demo-time","Qual horário você prefere?",["Manhã","Tarde","Noite","Qualquer horário"]],["demo-mode","Como pode trabalhar?",["Presencial","Híbrido","Remoto"]]]],
  ["Sobre a vaga", [["demo-salary","Quanto espera receber? Pode escrever “a combinar”.",null],["demo-why","Por que quer essa vaga?",null]]]
];
let demoResponses=[];
function openDemoQuiz(job) {
  const steps = DEMO_QUIZ.map(([g,qs])=>[g,[...qs]]);
  if(job.question) steps[1][1].push(["apply-answer",job.question,null]);
  if(job.proofRequired) steps[1][1].push(["apply-proof","Que comprovante de exemplo você teria?",null]);
  let at=0;
  const answers=Object.create(null), box=$("#apply-body");
  const paint=()=>{
    const [section, questions]=steps[at];
    box.innerHTML=`<p class="dim">Currículo: ${esc(S.resume.fileName)}</p><p class="quiz-step">Etapa ${at+1} de ${steps.length} · ${esc(section)}</p><form id="demo-quiz-form">${questions.map(([id,label,opts])=>`<label class="field-label" for="${id}">${esc(label)}</label>${opts?`<select class="field" required id="${id}"><option value="">Escolha</option>${opts.map(o=>`<option>${esc(o)}</option>`).join("")}</select>`:`<textarea class="field" id="${id}" required rows="2" maxlength="350" placeholder="Resposta de exemplo"></textarea>`}`).join("")}<div class="row-gap"><button class="btn-big btn-primary" type="submit">${at===steps.length-1?"Enviar candidatura de teste":"Continuar"}</button>${at>0?'<button class="btn-big btn-ghost" id="demo-quiz-back" type="button">Voltar</button>':''}</div></form>`;
    const first=$("#"+questions[0][0]);first.focus({preventScroll:true});
    for(const [id] of questions){const e=$("#"+id);e.value=answers[id]||"";e.oninput=()=>{answers[id]=e.value.trim();e.setCustomValidity(answers[id]?"":"Preencha para continuar.");};}
    $("#demo-quiz-back")?.addEventListener("click",()=>{at--;paint();});
    $("#demo-quiz-form").onsubmit=e=>{e.preventDefault();for(const [id] of questions){const input=$("#"+id);answers[id]=input.value.trim();if(!answers[id]){input.setCustomValidity("Preencha para continuar.");input.reportValidity();return;}}if(at<steps.length-1){at++;paint();return;}
      demoResponses=steps.flatMap(([g,qs])=>qs.map(([id,label])=>({label,value:answers[id],group:g})));
      submitApply();
    };
  };
  paint();
}

function submitApply() {
  const job = applyingJob, r = S.resume;
  const answer = demoResponses.find(x=>x.label===job.question)?.value || "";
  const proof = demoResponses.find(x=>x.label.startsWith("Que comprovante"))?.value || "";
  if (!S.user || !planUsable() || !resumeComplete(r)) { closeModals(); startApply(job.id); return; }
  if (S.applications.some(a => String(a.jobId) === String(job.id) && a.status !== "bloqueado")) { closeModals(); go("conta"); return; }
  const education = educationCheck(job,r);
  if (education === "no") { closeModals(); showRequirementMismatch(job,r); return; }
  const reasons = [];
  if (education === "review") reasons.push("A agência precisa conferir os estudos informados.");
  if (job.minExperienceMonths && (!r.expStart || expMonths(r) < job.minExperienceMonths)) {
    reasons.push("O último trabalho informado não comprova todo o tempo pedido. Confira outras experiências com o candidato.");
  }
  if (job.question && !answer) reasons.push("Falta a resposta sobre o trabalho.");
  if (job.proofRequired) reasons.push(proof ? "Confira a comprovação informada pelo candidato." : "Falta informar a comprovação.");
  const status = reasons.length ? "em_revisao" : "em_analise";
  const screening = reasons.join(" ");
  const score = null;
  const app = { id: Date.now(), jobId: job.id, jobTitle: job.title, candidate: S.user.name, status, screening, score, answers: answer, proofNote: proof, questionAnswers: demoResponses.map(q=>({...q})), demoResume:S.resume.fileName, resumeSummary: { jobSought:r.headline, education:r.educationLevel, training:r.education, role:r.expRole, company:r.expCompany, months:r.expStart ? expMonths(r) : null }, createdAt: Date.now() };
  S.applications.unshift(app);
  if (S.plan.name === "Avulsa") S.plan.remaining = 0;
  if (status === "em_revisao") notify("Currículo recebido", `Você se candidatou à vaga ${job.title} em ${job.city}. A agência vai conferir os dados antes de encaminhar.`);
  else notify("Candidatura enviada!", `Você se candidatou à vaga ${job.title} em ${job.city}. Acompanhe em Minhas vagas.`);
  save();
  $("#apply-main").classList.add("hidden");
  const res = $("#apply-result"); res.classList.remove("hidden");
  if (status === "em_revisao") res.innerHTML = `<p class="big-check">✓</p><h2>Candidatura enviada!</h2><p>Sua candidatura foi para a equipe da Via Empregos conferir à mão antes de encaminhar para a empresa. Isso é normal em algumas vagas.</p><p class="dim">Motivo da conferência: ${esc(screening)}</p><button class="btn-big btn-primary" type="button" data-close2>Entendi</button>`;
  else res.innerHTML = `<p class="big-check">✓</p><h2>Candidatura enviada!</h2><p>Pronto! A agência recebeu sua candidatura para ${esc(job.title)}. Veja a resposta em “Minhas vagas”.</p><button class="btn-big btn-primary" type="button" data-close2>Entendi</button>`;
  $("h2",res).id = "apply-result-title"; $("#modal-apply").setAttribute("aria-labelledby","apply-result-title");
  const done = $("[data-close2]", res); done.focus(); done.addEventListener("click", () => { closeModals(); go("conta"); });
}

/* ---- Conta ---- */
function renderConta() {
  const locked = !S.user;
  $("#conta-locked").classList.toggle("hidden", !locked);
  $("#conta-main").classList.toggle("hidden", locked);
  if (locked) return;
  $("#conta-title").textContent = `Olá, ${S.user.name.split(" ")[0]}!`;
  const pc = $("#plan-card");
  if (!S.plan) pc.innerHTML = `<h2>Seu plano</h2><p>Você ainda não tem plano. Para se candidatar às vagas, escolha um plano. Você paga por Pix, cartão ou boleto, pela Asaas.</p><button class="btn-big btn-primary" type="button" id="plan-choose">Ver os planos</button>`;
  else if (planActive()) pc.innerHTML = `<h2>Seu plano: ${esc(S.plan.name)} <span class="status-ok">— valendo ✓</span></h2><p>Vale até ${fmtDate(S.plan.expiresAt)}. Pode se candidatar às vagas normalmente.</p>`;
  else pc.innerHTML = `<h2>Seu plano ${esc(S.plan.name)} <span class="status-bad">— venceu</span></h2><p>Ele venceu em ${fmtDate(S.plan.expiresAt)}. Você pode ver as vagas. Para mandar seu currículo, renove seu plano.</p><button class="btn-big btn-primary" type="button" id="plan-choose">Renovar meu plano</button>`;
  if (planActive() && !planUsable()) pc.innerHTML = `<h2>Você já usou sua vaga avulsa</h2><p>Escolha outro acesso para mandar o currículo para mais vagas.</p><button class="btn-big btn-primary" type="button" id="plan-choose">Ver planos</button>`;
  if (planUsable() && S.plan.expiresAt - Date.now() <= 7 * 86400000) pc.insertAdjacentHTML("beforeend", `<p class="plan-warning"><strong>Seu plano vence em breve.</strong> Renove para continuar se candidatando.</p><button class="btn-big btn-ghost" type="button" id="plan-choose">Ver opções</button>`);
  const choose = $("#plan-choose"); if (choose) choose.addEventListener("click", openPlans);
  const r = S.resume || {};
  $("#resume-continue").classList.toggle("hidden", !pendingJobId || !resumeComplete(S.resume));
  $("#r-headline").value = r.headline || ""; $("#r-summary").value = r.summary || "";
  $("#r-edu").value = r.educationLevel || ""; $("#r-edu-detail").value = r.education || "";
  $("#r-role").value = r.expRole || ""; $("#r-company").value = r.expCompany || "";
  $("#r-start").value = r.expStart || ""; $("#r-end").value = r.expEnd || "";
  $("#r-current").checked = !!r.expCurrent; $("#r-skills").value = r.skills || ""; $("#r-courses").value = r.courses || "";
  if (r.fileName) { $("#upload-ok").classList.remove("hidden"); $("#upload-ok").textContent = "✓ Arquivo salvo: " + r.fileName; }
  updateExpMonths();
  $("#a-role").value = S.alerts.role || ""; $("#a-city").value = S.alerts.city || "";
  $("#a-wa").checked = !!S.alerts.whatsapp; $("#a-email").checked = !!S.alerts.email;
  $("#my-apps").innerHTML = S.applications.length ? S.applications.map((a) => `
    <div class="app-row"><strong>${esc(a.jobTitle)}</strong> — ${a.status === "bloqueado" ? `<span class="status-bad">${esc(STAGE_LABEL.bloqueado)}</span>` : esc(STAGE_LABEL[a.status] || a.status)}
    ${a.screening && a.status !== "em_analise" ? `<br><span class="dim">${esc(a.screening)}</span>` : ""}<br><span class="dim">Enviada em ${fmtDate(a.createdAt)}</span></div>`).join("")
    : `<p class="dim">Você ainda não se candidatou a nenhuma vaga. Toque em Vagas e escolha a sua.</p>`;
  $("#my-notifs").innerHTML = S.notifications.length ? S.notifications.map((n) => `
    <div class="app-row"><strong>${esc(n.title)}</strong><br>${esc(n.body)}<br><span class="dim">${fmtDate(n.createdAt)}</span></div>`).join("")
    : `<p class="dim">Se aparecer vaga do seu interesse ou uma resposta, você vê aqui.</p>`;
}
function updateExpMonths() {
  const tmp = { expStart: $("#r-start").value, expEnd: $("#r-end").value, expCurrent: $("#r-current").checked };
  const m = expMonths(tmp);
  $("#exp-months").textContent = tmp.expStart ? `Tempo calculado neste trabalho: ${m} meses. Se você trabalhou na área em outros lugares, a agência pode conferir o restante.` : "";
}
["r-start", "r-end", "r-current"].forEach((id) => $("#" + id)?.addEventListener("change", updateExpMonths));
$("#resume-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  S.resume = { headline: $("#r-headline").value.trim(), summary: $("#r-summary").value.trim(), educationLevel: $("#r-edu").value, education: $("#r-edu-detail").value.trim(), expRole: $("#r-role").value.trim(), expCompany: $("#r-company").value.trim(), expStart: $("#r-start").value, expEnd: $("#r-end").value, expCurrent: $("#r-current").checked, skills: $("#r-skills").value.trim(), courses: $("#r-courses").value.trim(), fileName: (S.resume && S.resume.fileName) || "" };
  save(); $("#resume-ok").classList.remove("hidden"); toast("Currículo salvo!");
  $("#resume-continue").classList.toggle("hidden", !pendingJobId);
  if (pendingJobId) $("#resume-continue").focus({preventScroll:true});
});
$("#resume-continue")?.addEventListener("click", () => {
  const id = pendingJobId; pendingJobId = null;
  go("vagas"); if (id) startApply(id);
});
$("#alerts-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  S.alerts = { role: $("#a-role").value.trim(), city: $("#a-city").value.trim(), whatsapp: $("#a-wa").checked, email: $("#a-email").checked };
  save(); $("#alerts-ok").classList.remove("hidden"); toast("Avisos salvos!");
});
$("#upload-box")?.addEventListener("click", () => {
  S.resume = Object.assign({}, S.resume, {fileName: "Curriculo-de-exemplo.pdf"});
  save(); $("#upload-ok").classList.remove("hidden");
  $("#upload-ok").textContent = "✓ Currículo fictício salvo para a demonstração.";
});
$("#btn-logout")?.addEventListener("click", () => { S.user = null; save(); updateNavConta(); go("vagas"); toast("Você saiu da conta."); });
$("#btn-expire")?.addEventListener("click", () => { if (S.plan) { S.plan.expiresAt = Date.now() - 86400000; save(); } renderConta(); toast("Pronto: plano marcado como vencido (demonstração). Tente se candidatar para ver o bloqueio."); });

/* ---- Cursos ---- */
function renderCourses() {
  const list = $("#courses-list");
  list.innerHTML = S.courses.map((c) => `
    <article class="card"><h3>${esc(c.title)}</h3>
    <p class="dim">${esc(c.mode || "")}${c.duration ? " · " + esc(c.duration) : ""}</p>
    <p>${esc(c.description || "")}</p>
    <p><strong>Valor:</strong> ${esc(c.price || "Consulte")}</p>
    <button class="btn-big ${S.interests.includes(c.id) ? "btn-ghost" : "btn-primary"}" type="button" data-interest="${esc(c.id)}">${S.interests.includes(c.id) ? "✓ Interesse anotado" : "Quero saber deste curso"}</button></article>`).join("");
  $("#courses-empty").classList.toggle("hidden", S.courses.length > 0);
  $$("[data-interest]", list).forEach((b) => b.addEventListener("click", () => {
    if (!S.user) { openModal("#modal-login"); toast("Entre primeiro para anotar seu interesse."); return; }
    const id = b.dataset.interest;
    if (!S.interests.includes(id)) { S.interests.push(id); const c = S.courses.find((x) => String(x.id) === String(id)); notify("Interesse anotado!", `Você mostrou interesse no curso ${c ? c.title : ""}. A Via Empregos vai te avisar das turmas e valores.`); save(); }
    renderCourses();
  }));
}

/* ---- Empresa envia vaga -> fica pendente até a agência aprovar ---- */
$("#btn-empresa")?.addEventListener("click", () => { $("#company-form").classList.toggle("hidden"); $("#company-form").scrollIntoView({ behavior: "smooth" }); });
$("#company-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  S.pendingJobs.unshift({ id: "E" + Date.now(), title: $("#emp-title").value.trim(), company: $("#emp-company").value.trim(), city: $("#emp-city").value.trim(), contact: $("#emp-contact").value.trim(), desc: $("#emp-desc").value.trim(), area: "", regime: "CLT", salary: "A combinar", origin: "empresa" });
  save(); e.target.reset(); $("#company-ok").classList.remove("hidden"); toast("Vaga enviada! A agência vai conferir.");
});

/* ---- Painel da agência ---- */
/* ---- Navegação administrativa e painel de indicadores ---- */
const adminPanels = ["visao-geral","vagas","candidaturas","planos","cursos"];
function adminRoute(moveFocus=false) {
  if (!$("#view-painel")) return;
  const hash = location.hash.slice(1);
  const group = ["nova-vaga","vagas-empresas"].includes(hash) ? "vagas" : adminPanels.includes(hash) ? hash : "visao-geral";
  $$("[data-admin-panel]").forEach(el => {el.hidden = el.dataset.adminPanel!==group;});
  $$("[data-admin-tab]").forEach(el => {
    if (el.dataset.adminTab===group) el.setAttribute("aria-current","page");
    else el.removeAttribute("aria-current");
  });
  if (moveFocus) {
    window.scrollTo({top:0,behavior:"instant"});
    if (hash==="nova-vaga") {
      $("#aj-title").focus({preventScroll:true});
      $("#nova-vaga").scrollIntoView({behavior:scrollBehavior()});
    } else if(hash==="vagas-empresas"){
      $("#vagas-empresas")?.scrollIntoView({behavior:scrollBehavior()});
    } else $(`[data-admin-panel="${group}"] h1`)?.focus({preventScroll:true});
  }
}
window.addEventListener("hashchange",()=>adminRoute(true));
function updateAdminKPIs() {
  const vals = {
    "stat-open":allJobs().length,
    "stat-pending":S.pendingJobs.length,
    "stat-review":S.applications.filter(a=>["em_analise","em_revisao"].includes(a.status)).length,
    "stat-completed":S.applications.filter(a=>["aprovado","reprovado"].includes(a.status)).length
  };
  for (const [id,n] of Object.entries(vals)) if ($("#"+id)) $("#"+id).textContent=n;
  const list=$("#panel-course-list");
  if(list)list.innerHTML=S.courses.length?S.courses.map(c=>`<div class="app-row"><strong>${esc(c.title)}</strong><br><span class="dim">${esc(c.mode)} · ${esc(c.price)}</span></div>`).join(""):'<p class="dim">Nenhum curso cadastrado na demonstração.</p>';
}
const TRIAGE_REVIEW_AFTER_HOURS = 48;
const pendingTriage = app => ["em_analise", "em_revisao"].includes(app.status);
const triageAge = app => {
  const created = Number(app.createdAt);
  return Number.isFinite(created) && created > 0 ? Math.max(0, Math.floor((Date.now() - created) / 3600000)) : null;
};
const matchesTriageStage = (app, stage) => !stage || (stage === "pendentes" ? pendingTriage(app) : app.status === stage);
function setTriageFilter(stage, clear = false) {
  if (clear) for (const id of ["#triage-query", "#triage-job"]) { const field = $(id); if (field) field.value = ""; }
  $("#triage-status").value = stage;
  renderKanban();
}
function renderTriageJobs() {
  const field = $("#triage-job");
  if (!field) return;
  const current = field.value;
  const jobs = new Map();
  S.applications.forEach(app => { if (app.jobId != null) jobs.set(String(app.jobId), app.jobTitle || "Vaga sem título"); });
  const options = [...jobs].map(([id, title]) => {
    const job = allJobs().find(j => String(j.id) === id);
    const city = job?.city ? " · " + job.city : "";
    return [id, title + city];
  }).sort((a,b) => a[1].localeCompare(b[1],"pt-BR"));
  field.replaceChildren(new Option("Todas as vagas", ""), ...options.map(([id,label]) => new Option(label,id)));
  if (jobs.has(current)) field.value = current;
}
$("#triage-query")?.addEventListener("input",renderKanban);
$("#triage-job")?.addEventListener("change",renderKanban);
$("#triage-clear")?.addEventListener("click", () => { setTriageFilter("", true); $("#triage-query").focus(); });
$("#triage-pending-link")?.addEventListener("click", () => setTriageFilter("pendentes", true));
$("#triage-status")?.addEventListener("change",renderKanban);
$$("[data-queue]").forEach(btn=>btn.addEventListener("click",()=>{
  setTriageFilter(btn.dataset.queue);
}));
$("#seed-triage")?.addEventListener("click",()=>{
  if (S.applications.some(app => app.sample)) {
    setTriageFilter("", true);
    toast("Os exemplos já estão no painel.");
    return;
  }
  const now = Date.now();
  const fixtures = [
    {jobId:"D01", candidate:"Marina Exemplo", hours:55, status:"em_revisao", preference:"Manhã"},
    {jobId:"D03", candidate:"Lucas Exemplo", hours:18, status:"em_analise", preference:"Tarde"},
    {jobId:"D01", candidate:"Beatriz Exemplo", hours:2, status:"em_analise", preference:"Qualquer horário"}
  ];
  S.applications.unshift(...fixtures.map(({jobId, candidate, hours, status, preference}, i)=>({
    id:now+i, jobId, jobTitle:SEED_JOBS.find(job=>job.id===jobId).title,
    candidate, status, sample:true, createdAt:now-hours*3600000,
    screening:"Candidatura fictícia para testar a fila.",
    demoResume:"Curriculo-de-exemplo.pdf",
    questionAnswers:[{label:"Qual horário você prefere?",value:preference}]
  })));
  save(); renderPanel(); setTriageFilter("", true);
  toast("Três candidaturas fictícias carregadas.");
});
let pendingDecision=null;
const demoEmployerEmail = "recrutamento@empresa-exemplo.test";
const waitingForDecision = pendingTriage;
$("#decision-cancel")?.addEventListener("click",()=>$("#decision-dialog").close());
$("#decision-dialog")?.addEventListener("close",()=>{pendingDecision=null;});
$("#decision-form")?.addEventListener("submit",e=>{
  e.preventDefault();
  if(!pendingDecision)return;
  const {id, stage, previousStatus}=pendingDecision;
  pendingDecision=null;
  $("#decision-dialog").close();
  const app=S.applications.find(a=>String(a.id)===id);
  if(!app||app.status!==previousStatus){toast("A candidatura mudou. Confira a etapa antes de decidir.");renderPanel();return;}
  if(stage==="encaminhado"){
    if(!waitingForDecision(app)||app.forwarding)return;
    app.forwarding={outcome:"simulado",to:demoEmployerEmail,subject:"Currículo para: "+app.jobTitle,file:app.demoResume||"Currículo de exemplo do perfil",date:Date.now()};
  }
  app.adminNote=$("#decision-note").value.trim();
  setStage(app,stage);
});
function setStage(app, stage) {
  app.status=stage;
  if (!app.sample && stage==="encaminhado") notify("Currículo encaminhado", `Em uma operação real, o currículo para a vaga ${app.jobTitle} seria enviado à empresa nesta etapa. Nesta prévia nenhum e-mail foi enviado.`);
  if (!app.sample && stage==="aprovado") notify("Você foi selecionado(a)!",`A empresa selecionou você para a vaga ${app.jobTitle} nesta demonstração.`);
  if (!app.sample && stage==="reprovado") notify(`Resposta da vaga ${app.jobTitle}`,"Desta vez sua candidatura não foi aprovada. Você pode tentar outras vagas com o mesmo currículo.");
  save();$("#triage-status").value=stage;renderPanel();toast(stage==="encaminhado"?"Envio simulado. Nenhum e-mail real foi enviado.":"Decisão de teste registrada.");
}

function renderPanel() {
  updateAdminKPIs();
  const pend = S.pendingJobs.length;
  const rev = S.applications.filter((a) => a.status === "em_revisao").length;
  const novas = S.applications.filter((a) => a.status === "em_analise").length;
  const aged = S.applications.filter(a => pendingTriage(a) && (triageAge(a) ?? 0) >= TRIAGE_REVIEW_AFTER_HOURS).length;
  const pendingLink = $("#triage-pending-link");
  if (pendingLink) pendingLink.textContent = novas + rev ? "Ver pendentes (" + (novas + rev) + ")" : "Ver candidaturas";
  const prios = [];
  if (aged) prios.push({t: aged === 1 ? "1 candidatura esperando há 48 h ou mais" : aged + " candidaturas esperando há 48 h ou mais", d:"Abra a fila para começar pelas mais antigas."});
  if (pend) prios.push({ t: `${pend} ${pend === 1 ? "vaga de empresa esperando" : "vagas de empresas esperando"} sua aprovação`, d: "Confira abaixo e aprove para publicar." });
  if (rev) prios.push({ t: `${rev} ${rev === 1 ? "candidatura" : "candidaturas"} para conferir à mão`, d: "O filtro automático deixou essas para você decidir, com o motivo escrito." });
  if (novas) prios.push({ t: `${novas} ${novas === 1 ? "candidatura nova" : "candidaturas novas"} recebidas`, d: "Veja no quadro de etapas, no fim desta página." });
  $("#panel-priorities").innerHTML = prios.length ? prios.map((p) => `<article class="card"><h3>${esc(p.t)}</h3><p class="dim">${esc(p.d)}</p></article>`).join("") : `<article class="card"><h3>Tudo em dia ✓</h3><p class="dim">Nenhuma vaga esperando aprovação e nenhuma candidatura parada.</p></article>`;
  $("#panel-pending").innerHTML = pend ? S.pendingJobs.map((j) => `
    <div class="app-row"><strong>${esc(j.title)}</strong> — ${esc(j.company)} · ${esc(j.city)}<br><span class="dim">${esc(j.desc || "")}</span><br><span class="dim">Contato da empresa: ${esc(j.contact)}</span><br>
    <button class="btn-mini primary" type="button" data-approve="${esc(j.id)}">Aprovar e publicar</button>
    <button class="btn-mini danger" type="button" data-reject="${esc(j.id)}">Não publicar</button></div>`).join("")
    : `<p class="dim">Nenhuma vaga de empresa esperando. Quando uma empresa enviar pelo site, ela aparece aqui.</p>`;
  $$("[data-approve]").forEach((b) => b.addEventListener("click", () => {
    const i = S.pendingJobs.findIndex((j) => String(j.id) === b.dataset.approve); if (i < 0) return;
    const [job] = S.pendingJobs.splice(i, 1); S.extraJobs.unshift(job); save(); alertMatching(job); renderPanel(); renderJobs(); animateCount(); toast("Vaga aprovada e publicada!");
  }));
  $$("[data-reject]").forEach((b) => b.addEventListener("click", () => {
    S.pendingJobs = S.pendingJobs.filter((j) => String(j.id) !== b.dataset.reject); save(); renderPanel(); toast("Vaga não publicada.");
  }));
  $("#panel-plans").innerHTML = PLANS.map((p) => `<div class="app-row"><strong>${esc(p.name)}</strong> — R$ ${p.price},00 · ${esc(p.label)}</div>`).join("") + `<p class="dim">Pagamentos pela Asaas (Pix, cartão ou boleto). Nesta prévia, o pagamento é demonstrativo.</p>`;
  $("#rule-loyalty").value = S.settings.loyalty; $("#rule-veteran").value = S.settings.veteran;
  $("#rule-ref").value = S.settings.referral; $("#rule-bonus").value = S.settings.bonus;
  renderTriageJobs();
  renderKanban();
}
function alertMatching(job) {
  if (!S.user || !S.alerts) return;
  const role = (S.alerts.role || "").toLowerCase(), city = (S.alerts.city || "").toLowerCase();
  const roleOk = !role || job.title.toLowerCase().includes(role) || (job.area || "").toLowerCase().includes(role);
  const cityOk = !city || job.city.toLowerCase() === city;
  if (roleOk && cityOk && (role || city)) { notify(`Vaga nova para você: ${job.title}`, `${job.company} abriu a vaga ${job.title} em ${job.city}. Entre no site e candidate-se.`); save(); }
}
function renderKanban() {
  const kb = $("#kanban");
  if (!kb) return;
  const term=normalize($("#triage-query")?.value.trim()||""), stageFilter=$("#triage-status")?.value||"";
  const jobFilter = $("#triage-job")?.value || "";
  const byName = S.applications.filter(a => (!jobFilter || String(a.jobId) === jobFilter) && (!term || normalize(`${a.candidate} ${a.jobTitle}`).includes(term)));
  const shown = byName.filter(a => matchesTriageStage(a, stageFilter));
  const pendingView = stageFilter === "pendentes";
  if (pendingView) shown.sort((a,b) => (triageAge(b) ?? -1) - (triageAge(a) ?? -1) || (Number(a.createdAt)||0) - (Number(b.createdAt)||0));
  document.querySelectorAll("[data-queue]").forEach(b=>{
    const filter=b.dataset.queue;
    b.setAttribute("aria-pressed",String(filter===stageFilter));
    b.querySelector("[data-queue-count]").textContent=String(byName.filter(a=>matchesTriageStage(a,filter)).length);
  });
  if($("#triage-result"))$("#triage-result").textContent=`${shown.length} ${shown.length===1?"candidatura encontrada":"candidaturas encontradas"}`;
  kb.classList.toggle("filtered",!!stageFilter);
  if (!shown.length) {
    kb.innerHTML=`<div class="empty admin-empty"><strong>${S.applications.length?"Nenhum resultado com esses filtros":"Ainda não há candidaturas"}</strong><p class="dim">${S.applications.length?"Tente outro nome, vaga ou etapa.":"Carregue um exemplo ou envie uma candidatura pelo site de teste."}</p></div>`; return;
  }
  const columns = pendingView ? [{id:"pendentes",label:"Pendentes · mais antigas primeiro"}] : STAGES.filter(st=>!stageFilter||st.id===stageFilter);
  kb.innerHTML = columns.map(st => {
    const apps = pendingView ? shown : shown.filter(a => a.status === st.id).sort((a,b)=>pendingTriage(a) ? (triageAge(b) ?? -1) - (triageAge(a) ?? -1) : 0);
    return `<div class="kan-col" data-stage="${esc(st.id)}"><h3><span>${esc(st.label)}</span><small>${apps.length}</small></h3>${apps.map((a) => `
      <div class="kan-card"><div class="kan-person"><span aria-hidden="true">${esc((a.candidate||"V").trim().charAt(0).toUpperCase())}</span><div><strong>${esc(a.candidate)}</strong><p>${esc(a.jobTitle)}</p></div></div>
      ${pendingTriage(a) && triageAge(a) != null ? `<p class="dim">${triageAge(a) >= TRIAGE_REVIEW_AFTER_HOURS ? "<strong>Precisa de atenção:</strong> " : ""}${triageAge(a) === 0 ? "Recebida há menos de 1 h" : "Esperando há " + triageAge(a) + " h"}</p>` : ""}
      ${a.resumeSummary || a.answers || a.proofNote || a.questionAnswers?.length ? `<details class="screening-details">
        <summary>Ver currículo e respostas</summary>
        ${a.demoResume ? `<p><strong>Arquivo de teste:</strong> ${esc(a.demoResume)}</p>` : ""}
        ${a.questionAnswers?.map(q=>`<p><strong>${esc(q.label)}</strong><br>${esc(q.value)}</p>`).join("") || ""}
        ${a.resumeSummary ? `<p><strong>Procura:</strong> ${esc(a.resumeSummary.jobSought)}<br><strong>Estudo informado:</strong> ${esc(a.resumeSummary.education)}${a.resumeSummary.training ? " · " + esc(a.resumeSummary.training) : ""}
        ${a.resumeSummary.role ? `<br><strong>Último trabalho:</strong> ${esc(a.resumeSummary.role)}${a.resumeSummary.company ? " · " + esc(a.resumeSummary.company) : ""}${a.resumeSummary.months != null ? " · " + a.resumeSummary.months + " meses" : ""}` : ""}</p>` : ""}
        ${a.answers ? `<p><strong>Resposta:</strong> ${esc(a.answers)}</p>` : ""}
        ${a.proofNote ? `<p><strong>O que diz ter para comprovar:</strong> ${esc(a.proofNote)}</p>` : ""}
      </details>` : ""}
      ${a.screening ? `<p class="dim">${esc(a.screening)}</p>` : ""}
      ${a.adminNote ? `<p class="admin-note"><strong>Nota interna:</strong> ${esc(a.adminNote)}</p>` : ""}
      ${a.forwarding?.outcome==="simulado" ? `<details class="screening-details"><summary>E-mail simulado · ${fmtDate(a.forwarding.date)}</summary><p><strong>Para:</strong> ${esc(a.forwarding.to)}<br><strong>Assunto:</strong> ${esc(a.forwarding.subject)}<br><strong>Currículo:</strong> ${esc(a.forwarding.file)}</p><p class="dim">Nenhum e-mail real foi enviado.</p></details>` : ""}
      ${waitingForDecision(a) ? `<button class="btn-mini primary" type="button" data-move="${a.id}|encaminhado">Aprovar e enviar currículo</button><button class="btn-mini danger" type="button" data-move="${a.id}|reprovado">Não encaminhar</button>` : ""}
      ${st.id === "encaminhado" ? `<button class="btn-mini primary" type="button" data-move="${a.id}|aprovado">Empresa selecionou</button><button class="btn-mini danger" type="button" data-move="${a.id}|reprovado">Empresa não selecionou</button>` : ""}
      </div>`).join("") || `<p class="dim">—</p>`}</div>`;
  }).join("") + (() => {
    const blocked = shown.filter((a) => a.status === "bloqueado");
    return blocked.length ? `<div class="kan-col"><h3>${esc(STAGE_LABEL.bloqueado)} (${blocked.length})</h3>${blocked.map((a) => `<div class="kan-card"><div class="kan-person"><span aria-hidden="true">${esc((a.candidate||"V").trim().charAt(0).toUpperCase())}</span><div><strong>${esc(a.candidate)}</strong><p>${esc(a.jobTitle)}</p></div></div><span class="dim">${esc(a.screening || "")}</span></div>`).join("")}</div>` : "";
  })();
  $$("[data-move]", kb).forEach((b) => b.addEventListener("click", () => {
    const [id, stage] = b.dataset.move.split("|");
    const app = S.applications.find((a) => String(a.id) === id); if (!app) return;
    const forward=stage==="encaminhado";
    pendingDecision={id,stage,previousStatus:app.status};
    $("#decision-title").textContent=forward?"Aprovar e enviar currículo":stage==="aprovado"?"Registrar seleção pela empresa":waitingForDecision(app)?"Não encaminhar currículo":"Registrar que a empresa não selecionou";
    $("#decision-caption").textContent=`${app.candidate} · ${app.jobTitle}`;
    $("#decision-note").value=app.adminNote||"";
    $("#forward-preview").hidden=!forward;
    $("#forward-to").textContent=demoEmployerEmail;
    $("#forward-subject").textContent="Currículo para: "+app.jobTitle;
    $("#forward-file").textContent=app.demoResume||"Currículo de exemplo do perfil";
    $("#decision-save").textContent=forward?"Confirmar envio de teste":"Confirmar decisão";
    $("#decision-save").classList.toggle("decision-danger",stage==="reprovado");
    $("#decision-dialog").showModal();
  }));
}
$("#admin-job-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const job = { id: "A" + Date.now(), title: $("#aj-title").value.trim(), company: $("#aj-company").value.trim(), city: $("#aj-city").value.trim(), salary: $("#aj-salary").value.trim() || "A combinar", area: "", regime: "CLT", desc: "Vaga cadastrada pela agência.", minEducation: $("#aj-edu").value || "", minExperienceMonths: Math.max(0, Number($("#aj-exp").value) || 0), question: $("#aj-question").value.trim(), proofRequired: $("#aj-proof").value.trim() };
  S.extraJobs.unshift(job); save(); e.target.reset(); $("#admin-job-ok").classList.remove("hidden");
  alertMatching(job); renderJobs(); animateCount(); renderPanel(); toast("Vaga publicada!");
});
$("#rules-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  S.settings = { loyalty: Number($("#rule-loyalty").value) || 0, veteran: Number($("#rule-veteran").value) || 0, referral: Number($("#rule-ref").value) || 0, bonus: Number($("#rule-bonus").value) || 0 };
  save(); $("#rules-ok").classList.remove("hidden"); toast("Regras salvas!");
});
$("#admin-course-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  S.courses.unshift({ id: "C" + Date.now(), title: $("#ac-title").value.trim(), mode: $("#ac-mode").value.trim(), price: $("#ac-price").value.trim() || "Consulte", description: "", duration: "" });
  save(); e.target.reset(); $("#admin-course-ok").classList.remove("hidden"); updateAdminKPIs(); toast("Curso publicado!");
});

/* ---- Início ---- */
function initializePage() {
  if ($("#view-painel")) { adminRoute(); renderPanel(); return; }
  updateNavConta();
  const route=publicTabFromPath();
  if(route==="vagas"){
    const params=new URLSearchParams(location.search);
    const city=params.get("cidade");
    const q=params.get("q");
    if(q!==null)$("#q").value=q.slice(0,100);
    const field=$("#city");
    if(city&&Array.from(field.options).some(o=>o.value===city))field.value=city;
  }
  go(route,{write:false,scroll:false}); animateCount();
  if(location.hash){
    const target=document.getElementById(location.hash.slice(1));
    if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));
  }
}
initializePage();
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  try { S = Object.assign(defaultState(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { S = defaultState(); }
  initializePage();
});
