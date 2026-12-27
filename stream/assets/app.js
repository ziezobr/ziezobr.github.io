'use strict';
const API='https://ziezo-backend-proprio.henzonline007.workers.dev';
const ADMIN_EMAIL='henzonline007@gmail.com';
const PIX_KEY='3e22623c-1bd2-49d4-b3aa-fd81922987e1';
const PAYPAL='https://www.paypal.com/qrcodes/p2pqrc/Z6QEA4SP6B9QL';
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let catalog=[], user=null, state={continue:[],list:[],seen:{}}, heroTimer=null;
const token=()=>localStorage.getItem('ziezo.token')||'';
async function api(path,opts={}){const r=await fetch(API+path,{...opts,headers:{'Content-Type':'application/json',...(token()?{Authorization:'Bearer '+token()}:{}),...(opts.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.erro||d.error||'Não foi possível concluir.');return d}
const poster=(p,size='w500')=>p?`https://image.tmdb.org/t/p/${size}${p}`:'assets/logo-ziezo.png';
const item=row=>({id:row[0],type:row[1],title:row[2],year:row[3],rating:row[4],poster:row[5],backdrop:row[6],overview:row[7],cats:row[8]||[],search:row[9]||''});
const byId=(id,type)=>catalog.find(x=>x.id===Number(id)&&(!type||x.type===type));
function card(x){return `<button class="card" data-open="${x.type}:${x.id}"><img loading="lazy" src="${poster(x.poster)}" alt=""><div><strong>${esc(x.title)}</strong><span class="meta">${x.type==='tv'?'Série':'Filme'} · ${esc(x.year||'—')}${x.rating?' · ★ '+Number(x.rating).toFixed(1):''}</span></div></button>`}
function bindCards(root=document){root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const[t,id]=b.dataset.open.split(':');openDetails(byId(id,t))})}
const heroes=[
 {kind:'title',id:224377,type:'tv',title:'Harry Potter',label:'Série · 2026',text:'Harry descobre que é bruxo e entra para Hogwarts. Temporada 1 já começou.',img:'https://image.tmdb.org/t/p/w1280/zqhAvZvEQ51ocWegraztkwAEucN.jpg',cta:'Ver detalhes'},
 {kind:'title',id:null,type:'movie',title:'Vingadores: Doutor Destino',label:'Filme · Em breve',text:'O próximo capítulo dos Vingadores.',img:'https://image.tmdb.org/t/p/w1280/jtDv3lCnST0fZRvdYFwR5CVwK2x.jpg',cta:'Ver detalhes'},
 {kind:'institutional',title:'Rauls',label:'ZIEZO',text:'Conheça o ZIEZO por trás do STREAM.',img:'assets/rauls.jpg',cta:'Conhecer o ZIEZO'}];
function heroHtml(i){const h=heroes[i];const found=h.id?byId(h.id,h.type):null;const img=h.img||poster(found?.backdrop||found?.poster,'w1280');
 return `<section class="hero"><img class="bg" src="${img}" alt=""><div class="hero-copy"><div class="eyebrow">${esc(h.label)}</div><h1>${esc(h.title)}</h1><p>${esc(h.text)}</p><button class="primary" id="heroCta">${esc(h.cta)}</button></div>
 <div class="hero-dots">${heroes.map((x,j)=>`<button data-hero="${j}" aria-label="Destaque ${j+1}: ${esc(x.title)}" aria-current="${j===i}">${esc(x.title)}</button>`).join('')}</div></section>`}
async function home(){let i=0;const render=()=>{app.innerHTML=heroHtml(i)+`<section class="memorial"><img src="assets/fiona-atreus-v1.svg" alt="Atreus e Fiona"><div><strong>Em memória de Atreus e Fiona</strong><div class="meta">Para sempre no coração do ZIEZO.</div></div><button id="likeBtn">♡ <span id="likeTotal">…</span></button></section>
 ${state.continue.length?`<section class="section"><h2>Continue de onde parou</h2><div class="row">${state.continue.map(c=>byId(c.id,c.type)).filter(Boolean).map(card).join('')}</div></section>`:''}
 <section class="section"><h2>Novidades para explorar</h2><div class="row">${catalog.slice(0,30).map(card).join('')}</div></section>
 <section class="section"><h2>Filmes em destaque</h2><div class="row">${catalog.filter(x=>x.type==='movie'&&x.rating>=7).slice(0,30).map(card).join('')}</div></section>
 <section class="section"><h2>Séries em destaque</h2><div class="row">${catalog.filter(x=>x.type==='tv'&&x.rating>=7).slice(0,30).map(card).join('')}</div></section>`;
 bindCards();document.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{i=+b.dataset.hero;render();restart()});
 $('#heroCta').onclick=()=>{const h=heroes[i];if(h.kind==='institutional')institutional();else openDetails(byId(h.id,h.type)||{id:h.id,type:h.type,title:h.title,year:'',rating:0,poster:'',overview:h.text})};
 loadMemorial();};
 const restart=()=>{clearInterval(heroTimer);heroTimer=setInterval(()=>{i=(i+1)%heroes.length;if(location.hash==='#/'||!location.hash)render()},7000)};
 render();restart();}
async function loadMemorial(){try{const d=await api('/memorial');const el=$('#likeTotal');if(el)el.textContent=Number(d.total).toLocaleString('pt-BR');
 const b=$('#likeBtn');if(b)b.onclick=async()=>{if(!user)return openLogin('Entre para curtir a homenagem.');const r=await api('/memorial/like',{method:'POST',body:'{}'});$('#likeTotal').textContent=Number(r.total).toLocaleString('pt-BR');b.classList.add('liked');b.firstChild.textContent='♥ '}}catch{}}
function listing(type){clearInterval(heroTimer);let q='',sort='recentes';
 const draw=()=>{let items=catalog.filter(x=>(!type||x.type===type)&&(!q||norm(x.title+' '+x.search).includes(norm(q))));
  if(sort==='nota')items=[...items].sort((a,b)=>b.rating-a.rating); if(sort==='az')items=[...items].sort((a,b)=>a.title.localeCompare(b.title));
  app.innerHTML=`<section class="section"><h1>${type==='movie'?'Filmes':type==='tv'?'Séries':'Buscar'}</h1>
  <div class="toolbar"><input type="search" id="q" placeholder="Buscar título" value="${esc(q)}">
  <select id="filter" aria-label="Filtro"><option value="recentes">Filtro · Mais recentes</option><option value="nota">Filtro · Melhor nota</option><option value="az">Filtro · A–Z</option></select>
  ${!type?'<span class="meta">Filmes e séries</span>':''}</div>
  <p class="meta">${items.length.toLocaleString('pt-BR')} títulos</p><div class="grid">${items.slice(0,120).map(card).join('')||'<p>Nada encontrado.</p>'}</div></section>`;
  bindCards();const input=$('#q');input.oninput=()=>{q=input.value;const pos=input.selectionStart;draw();const n=$('#q');n.focus();n.setSelectionRange(pos,pos)};
  $('#filter').value=sort;$('#filter').onchange=e=>{sort=e.target.value;draw()}};
 draw();}
async function tmdb(query){return api('/api',{method:'POST',body:JSON.stringify({path:'tmdb',query})})}
async function openDetails(x){if(!x)return;modal.innerHTML=`<div class="modal-body"><button class="ghost close" onclick="document.querySelector('#modal').close()">Fechar</button><div class="modal-head"><img src="${poster(x.poster,'w780')}" alt=""><div><h2>${esc(x.title)}</h2><p class="meta">${x.type==='tv'?'Série':'Filme'} · ${esc(x.year||'—')}${x.rating?' · ★ '+Number(x.rating).toFixed(1):''}</p><p>${esc(x.overview||'')}</p><div class="toolbar">${x.type==='movie'?`<button class="primary" id="playBtn">▶ Assistir filme</button>`:'<span class="meta">Escolha a temporada e o episódio abaixo.</span>'}<button class="ghost" id="listBtn">+ Minha Lista</button></div></div></div><div id="detailExtra"><p class="meta">Carregando detalhes…</p></div></div>`;
 modal.showModal();$('#listBtn').onclick=()=>toggleList(x);const pb=$('#playBtn');if(pb)pb.onclick=()=>play(x);
 if(!user){$('#detailExtra').innerHTML=(x.type==='tv'?'<h3>Temporadas e episódios</h3><p class="meta">Entre com sua conta de sempre para escolher temporada e episódio.</p>':'<p class="meta">Entre com sua conta de sempre para assistir.</p>')+'<button class="primary" id="loginBtn">Entrar para escolher episódio</button>';$('#loginBtn').onclick=()=>openLogin();return}
 try{const d=await tmdb({action:'details',type:x.type,id:x.id});const cast=(d.credits?.cast||[]).slice(0,12);
  let extra=cast.length?`<h3>Elenco</h3><div class="cast">${cast.map(c=>`<div><img loading="lazy" src="${poster(c.profile_path)}" alt=""><strong>${esc(c.name)}</strong><div class="meta">${esc(c.character||'')}</div></div>`).join('')}</div>`:'';
  if(x.type==='tv'){const seasons=(d.seasons||[]).filter(s=>s.episode_count>0);extra+=`<h3>Temporadas e episódios</h3><div class="pills">${seasons.map(s=>`<button class="chip" data-season="${s.season_number}">${s.season_number===0?'Especiais':'Temporada '+s.season_number} · ${s.episode_count}</button>`).join('')}</div><div id="episodes" class="episodes"></div>`}
  $('#detailExtra').innerHTML=extra;
  document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>loadSeason(x,+b.dataset.season));
  const first=document.querySelector('[data-season="1"]')||document.querySelector('[data-season]');if(first)first.click();
 }catch(e){$('#detailExtra').innerHTML=`<p class="error">${esc(e.message)}</p>`}}
async function loadSeason(x,season){document.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.season===season));
 const box=$('#episodes');box.innerHTML='<p class="meta">Carregando episódios…</p>';
 try{const d=await tmdb({action:'season',type:'tv',id:x.id,season});
  box.innerHTML=(d.episodes||[]).map(ep=>{const key=`${x.id}|${season}|${ep.episode_number}`;return `<button class="episode" data-ep="${ep.episode_number}"><span><strong>${ep.episode_number}. ${esc(ep.name||'Episódio '+ep.episode_number)}</strong><br><span class="meta">${esc(ep.air_date||'')} ${ep.runtime?'· '+ep.runtime+'min':''}</span><br>${esc(ep.overview||'')}</span>${state.seen[key]?'<span class="seen">✓ Visto</span>':''}</button>`}).join('')||'<p>Nenhum episódio.</p>';
  box.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>play(x,season,+b.dataset.ep));
 }catch(e){box.innerHTML=`<p class="error">${esc(e.message)}</p>`}}
function watchplayUrl(x,season,episode){return x.type==='tv'?`https://v1.watchplay.shop/tvshow/${x.id}/${season}/${episode}`:`https://v1.watchplay.shop/movie/${x.id}`}
function play(x,season,episode){if(modal.open)modal.close();
 if(x.type==='tv')state.seen[`${x.id}|${season}|${episode}`]=true;
 state.continue=[{id:x.id,type:x.type,season,episode,at:Date.now()},...state.continue.filter(c=>!(c.id===x.id&&c.type===x.type))].slice(0,30);saveState();
 const wrap=document.createElement('div');wrap.className='player';wrap.innerHTML=`<div class="player-bar"><button class="ghost" id="backBtn">← Voltar</button><strong>${esc(x.title)}${x.type==='tv'?` — T${season} E${episode}`:''}</strong><span class="meta">WatchPlay · Dublado</span><span style="flex:1"></span>${x.type==='tv'?'<button class="ghost" id="changeEp">Episódios · trocar temporada</button>':''}<button class="ghost" id="fsBtn">Tela cheia</button></div>
 <div class="player-panel" id="epPanel" hidden><h3 style="margin:0 0 8px">Temporadas e episódios</h3><div class="pills" id="panelSeasons"></div><div class="episodes" id="panelEpisodes"><p class="meta">Carregando…</p></div></div>
 <iframe title="Player WatchPlay" src="${watchplayUrl(x,season,episode)}" allow="fullscreen; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
 document.body.appendChild(wrap);document.body.style.overflow='hidden';
 const close=()=>{wrap.remove();document.body.style.overflow=''};
 wrap.querySelector('#backBtn').onclick=close;
 wrap.querySelector('#fsBtn').onclick=()=>{const f=wrap.querySelector('iframe');(f.requestFullscreen||wrap.requestFullscreen).call(f.requestFullscreen?f:wrap)};
 const ch=wrap.querySelector('#changeEp');
 if(ch)ch.onclick=async()=>{const panel=wrap.querySelector('#epPanel');panel.hidden=!panel.hidden;if(panel.hidden)return;
  const seasonsBox=wrap.querySelector('#panelSeasons'),epsBox=wrap.querySelector('#panelEpisodes');
  const loadEps=async(sn)=>{seasonsBox.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===sn));
   epsBox.innerHTML='<p class="meta">Carregando episódios…</p>';
   try{const d=await tmdb({action:'season',type:'tv',id:x.id,season:sn});
    epsBox.innerHTML=(d.episodes||[]).map(ep=>`<button class="episode" data-e="${ep.episode_number}"><span><strong>${ep.episode_number}. ${esc(ep.name||'Episódio '+ep.episode_number)}</strong> <span class="meta">${esc(ep.air_date||'')}</span></span>${sn===season&&ep.episode_number===episode?'<span class="seen">▶ Atual</span>':state.seen[`${x.id}|${sn}|${ep.episode_number}`]?'<span class="seen">✓ Visto</span>':''}</button>`).join('');
    epsBox.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{close();play(x,sn,+b.dataset.e)});
   }catch(e){epsBox.innerHTML='<p class="error">Entre para trocar de episódio.</p>'}};
  try{const d=await tmdb({action:'details',type:'tv',id:x.id});
   const seasons=(d.seasons||[]).filter(z=>z.episode_count>0);
   seasonsBox.innerHTML=seasons.map(z=>`<button class="chip" data-s="${z.season_number}">${z.season_number===0?'Especiais':'Temporada '+z.season_number} · ${z.episode_count}</button>`).join('');
   seasonsBox.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>loadEps(+b.dataset.s));
   loadEps(season||1);
  }catch(e){epsBox.innerHTML='<p class="error">Entre para trocar de episódio.</p>'}}}
async function saveState(){localStorage.setItem('ziezo.state',JSON.stringify(state));if(user)try{await api('/account-state',{method:'PUT',body:JSON.stringify({payload:state})})}catch{}}
function toggleList(x){const i=state.list.findIndex(c=>c.id===x.id&&c.type===x.type);if(i>=0)state.list.splice(i,1);else state.list.unshift({id:x.id,type:x.type});saveState();alert(i>=0?'Removido da Minha Lista.':'Adicionado à Minha Lista.')}
function openLogin(msg=''){modal.innerHTML=`<div class="modal-body"><button class="ghost close" onclick="document.querySelector('#modal').close()">Fechar</button><h2>Entrar</h2><p class="meta">Use o mesmo e-mail e senha de sempre.</p>${msg?`<p>${esc(msg)}</p>`:''}
 <form id="loginForm"><label>E-mail<input name="email" type="email" required autocomplete="email"></label><label>Senha<input name="password" type="password" required autocomplete="current-password"></label><p class="error" id="loginError"></p><button class="primary">Entrar</button><button type="button" class="ghost" id="signupBtn">Criar conta</button></form></div>`;
 modal.showModal();let signup=false;$('#signupBtn').onclick=()=>{signup=!signup;$('#loginForm .primary').textContent=signup?'Criar conta':'Entrar';$('#signupBtn').textContent=signup?'Já tenho conta':'Criar conta'};
 $('#loginForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
  try{const d=await api(signup?'/auth/signup':'/auth/login',{method:'POST',body:JSON.stringify({email:f.get('email'),password:f.get('password')})});
   if(d.token)localStorage.setItem('ziezo.token',d.token);await loadUser();modal.close();route();
  }catch(err){$('#loginError').textContent=err.message}}}
async function loadUser(){user=null;if(token()){try{const d=await api('/auth/me');user=d.user||d;const s=await api('/account-state');if(s.payload&&typeof s.payload==='object')state={continue:[],list:[],seen:{},...s.payload}}catch{localStorage.removeItem('ziezo.token')}}
 if(!user)try{state={continue:[],list:[],seen:{},...JSON.parse(localStorage.getItem('ziezo.state')||'{}')}}catch{}
 $('#accountBtn').textContent=user?(user.email||'Minha conta'):'Entrar';
 $('#adminBtn').hidden=!(user&&String(user.email||'').toLowerCase()===ADMIN_EMAIL);}
function institutional(){clearInterval(heroTimer);app.innerHTML=`<section class="section" style="text-align:center"><img src="assets/logo-ziezo.png" alt="ZIEZO" style="width:120px"><h1>ZIEZO</h1><p>Rauls indica a página institucional do ZIEZO.</p><img src="assets/rauls.jpg" alt="Capa da série Rauls" style="width:min(360px,90vw);border-radius:18px"></section>`}
function support(){modal.innerHTML=`<div class="modal-body"><button class="ghost close" onclick="document.querySelector('#modal').close()">Fechar</button><h2>Curte o ZIEZO Stream?</h2><p>Apoie via Pix para o destinatário <strong>Henzo Rodrigues</strong>.</p><p><code>${PIX_KEY}</code></p><div class="toolbar"><button class="primary" id="copyPix">Copiar chave Pix</button><a class="chip" href="${PAYPAL}" target="_blank" rel="noopener">PayPal — for international supporters</a></div><p class="ok" id="copyMsg"></p></div>`;
 modal.showModal();$('#copyPix').onclick=async()=>{await navigator.clipboard.writeText(PIX_KEY);$('#copyMsg').textContent='Chave Pix copiada.'}}
async function community(){let summary='';try{const d=await api('/reviews/public');summary=`★ ${Number(d.average).toFixed(1)} · ${d.total} avaliações`}catch{}
 modal.innerHTML=`<div class="modal-body"><button class="ghost close" onclick="document.querySelector('#modal').close()">Fechar</button><h2>Comunidade ZIEZO</h2><p>${esc(summary)}</p><p class="meta">Avalie o ZIEZO Stream.</p><div class="pills">${[1,2,3,4,5].map(n=>`<button class="chip" data-stars="${n}">${n} ★</button>`).join('')}</div><p id="reviewMsg"></p></div>`;
 modal.showModal();document.querySelectorAll('[data-stars]').forEach(b=>b.onclick=async()=>{if(!user)return openLogin('Entre para avaliar.');try{await api('/reviews',{method:'POST',body:JSON.stringify({stars:+b.dataset.stars,public:true})});$('#reviewMsg').textContent='Avaliação enviada. Obrigado!'}catch(e){$('#reviewMsg').textContent=e.message}})}
async function admin(){if(!user||String(user.email||'').toLowerCase()!==ADMIN_EMAIL)return;
 app.innerHTML='<section class="section"><h1>Admin</h1><p class="meta">Carregando…</p></section>';
 try{const d=await api('/admin/stats');const stat=(label,value)=>`<div class="stat"><b>${esc(value)}</b>${label}</div>`;
  app.innerHTML=`<section class="section"><h1>Admin</h1><div class="stats">${stat('Usuários',d.total)}${stat('Online agora',d.ativosAgora)}${stat('Ativos 24h',d.ativosHoje)}${stat('Novos hoje',d.novosHoje)}${stat('Novos 7 dias',d.novos7)}${stat('Avaliações',d.avaliacoes)}${stat('Curtidas do memorial',d.likes)}${stat('Contas legadas',d.legacy)}</div><p class="meta">Online é só quantidade, sem e-mails.</p></section>`;
 }catch(e){app.innerHTML=`<section class="section"><h1>Admin</h1><p class="error">${esc(e.message)}</p></section>`}}
function route(){const h=location.hash||'#/';if(h.startsWith('#/filmes'))listing('movie');else if(h.startsWith('#/series'))listing('tv');else if(h.startsWith('#/buscar'))listing(null);else if(h.startsWith('#/admin'))admin();else home()}
$('#supportBtn').onclick=support;$('#communityBtn').onclick=community;
$('#adminBtn').onclick=()=>location.hash='#/admin';
$('#accountBtn').onclick=()=>{if(!user)return openLogin();modal.innerHTML=`<div class="modal-body"><button class="ghost close" onclick="document.querySelector('#modal').close()">Fechar</button><h2>Minha conta</h2><p>${esc(user.email||'')}</p><h3>Minha Lista</h3><div class="grid">${state.list.map(c=>byId(c.id,c.type)).filter(Boolean).map(card).join('')||'<p class="meta">Nada por aqui ainda.</p>'}</div><div class="toolbar"><button class="ghost" id="logoutBtn">Sair</button></div></div>`;modal.showModal();bindCards(modal);$('#logoutBtn').onclick=()=>{localStorage.removeItem('ziezo.token');modal.close();loadUser().then(route)}};
addEventListener('hashchange',route);
(async()=>{try{const r=await fetch('catalog/embedmovies.json');const d=await r.json();catalog=(d.items||[]).map(item)}catch{catalog=[]}
 await loadUser();
 try{const d=await api('/reviews/public');$('#reviewSummary').textContent=`★ ${Number(d.average).toFixed(1)} · ${d.total} avaliações`}catch{}
 try{await api('/presence',{method:'POST',body:JSON.stringify({device:localStorage.getItem('ziezo.device')||(()=>{const id=crypto.randomUUID();localStorage.setItem('ziezo.device',id);return id})()})})}catch{}
 route();})();
