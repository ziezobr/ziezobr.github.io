(() => {
'use strict';
const root=document.getElementById('root');
if(!root || !HTMLDialogElement.prototype.showModal) return;
const project='jxmkyzpscscajnnkerhd';
const publicKey="sb_publishable_WOSBOFaeQdYlQ09_ip_bfw_00nnHY9N";
const endpoint='https://'+project+'.supabase.co/rest/v1/';
const session=()=>{try{
  const s=JSON.parse(localStorage.getItem('sb-'+project+'-auth-token')||'null');
  return s?.access_token && s?.user?.id && !s.user.is_anonymous &&
    (!s.expires_at || Number(s.expires_at)>Date.now()/1000) ? s:null;
}catch{return null;}};
let button, dialog, epoch=0, started=false, account=null, frame=0;
const q=(selector)=>dialog.querySelector(selector);
async function api(path, data, s){
 const ctl=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),14000);
 try{
  const r=await fetch(endpoint+path,{method:data?'POST':'GET',cache:'no-store',credentials:'omit',signal:ctl.signal,
   headers:{'apikey':publicKey,'Authorization':'Bearer '+s.access_token,...(data?{'Content-Type':'application/json'}:{})},
   ...(data?{body:JSON.stringify(data)}:{})});
  if(!r.ok) throw Object.assign(new Error('Avaliação indisponível'),{status:r.status});
  return data?null:await r.json();
 }finally{clearTimeout(timer);}
}
function setStar(n){
 const items=q('.zo-review-stars').querySelectorAll('input');
 for(const input of items){input.checked=Number(input.value)===n;input.parentElement.dataset.filled=String(Number(input.value)<=n);}
 q('.zo-review-score').textContent=n?n+' de 5 estrelas':'Escolha de 1 a 5 estrelas';
}
function build(){
 const el=document.createElement('dialog');el.className='zo-review-dialog';el.setAttribute('aria-labelledby','zo-review-title');
 const stars=Array.from({length:5},(_,i)=>'<label data-filled="false"><input required type="radio" name="stars" value="'+(i+1)+'" aria-label="'+(i+1)+(i?' estrelas':' estrela')+'"><span aria-hidden="true">★</span></label>').join('');
 el.innerHTML=`<div class="zo-review-head"><div><h2 id="zo-review-title">Avalie o ZIEZO Stream</h2><p>Sua opinião ajuda a melhorar o site.</p></div><button type="button" class="zo-review-close" aria-label="Fechar avaliação">×</button></div>
 <p class="zo-review-status" role="status"></p><button class="zo-review-login zo-review-cta" type="button" hidden>Entrar para avaliar</button>
 <form class="zo-review-form" hidden>
 <fieldset><legend>Sua nota</legend><div class="zo-review-stars">${stars}</div><span class="zo-review-score">Escolha de 1 a 5 estrelas</span></fieldset>
 <label for="zo-review-comment">Comentário <small>(opcional)</small></label><textarea id="zo-review-comment" name="comment" maxlength="1000" rows="3" placeholder="O que funcionou bem? O que podemos melhorar?"></textarea>
 <label for="zo-review-kind">Quer recomendar um filme ou uma série? <small>(opcional)</small></label>
 <div class="zo-review-rec"><select name="kind" id="zo-review-kind"><option value="">Sem recomendação</option><option value="movie">Filme</option><option value="series">Série</option></select><input name="recommendation" placeholder="Nome do filme ou da série" aria-label="Nome do filme ou da série" maxlength="140" disabled hidden></div>
 <p class="zo-review-private">A avaliação vai para a equipe do ZIEZO. Ela não aparece no catálogo.</p>
 <button type="submit" class="zo-review-cta">Salvar avaliação</button></form>`;
 const form=el.querySelector('form');
 el.querySelector('.zo-review-close').addEventListener('click',()=>el.close());
 el.addEventListener('close',()=>{++epoch;account=null;started=false;});
 el.querySelector('.zo-review-login').addEventListener('click',()=>{
  el.close();
  root.querySelector('.glass-header-actions .glass-login')?.click();
 });
 form.addEventListener('change',e=>{
  if(e.target.name==='stars')setStar(Number(e.target.value));
  if(e.target.name==='kind'){
   const input=form.elements.recommendation;input.hidden=!e.target.value;input.disabled=input.hidden;input.required=!input.hidden;if(input.hidden)input.value='';
  }
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(started)return;
  const s=session();if(!s || s.user.id!==account){lock('Entre na sua conta para enviar a avaliação.');return;}
  const f=new FormData(form); const stars=Number(f.get('stars'));const kind=f.get('kind')||null;
  if(!Number.isInteger(stars)||stars<1||stars>5){q('.zo-review-status').textContent='Escolha uma nota de 1 a 5.';return;}
  const rec=String(f.get('recommendation')||'').trim();
  if(kind&&!rec){q('.zo-review-status').textContent='Preencha o nome ou escolha Sem recomendação.';form.elements.recommendation.focus();return;}
  const job=epoch, submit=form.querySelector('[type=submit]');started=true;submit.disabled=true;q('.zo-review-status').textContent='Salvando…';
  try{
   await api('rpc/ziezo_save_stream_review',{p_stars:stars,p_comment:String(f.get('comment')||'').trim(),p_kind:kind,p_recommendation:kind?rec:null},s);
   if(job===epoch)q('.zo-review-status').textContent='Avaliação salva. Obrigado pelo apoio!';
  }catch(err){if(job===epoch){if(err.status===401)lock('Sua sessão expirou. Entre novamente para avaliar.');else q('.zo-review-status').textContent='Não deu para salvar. Tente novamente.';}}
  finally{if(job===epoch){started=false;submit.disabled=false;}}
 });
 return el;
}
function lock(message){
 q('form').hidden=true;q('.zo-review-login').hidden=false;q('.zo-review-status').textContent=message;
}
async function open(){
 if(!dialog){dialog=build();document.body.append(dialog);}
 if(dialog.open)return;
 const job=++epoch, form=q('form'), s=session();
 form.reset();form.hidden=true;form.elements.recommendation.disabled=true;form.elements.recommendation.hidden=true;form.elements.recommendation.required=false;
 form.querySelector('[type=submit]').disabled=false;setStar(0);q('.zo-review-login').hidden=true;
 q('.zo-review-status').textContent=s?'Carregando sua avaliação…':'';
 dialog.showModal();
 if(!s){lock('Entre na sua conta para avaliar o ZIEZO Stream.');return;}
 account=s.user.id;
 try{
  const rows=await api('ziezo_stream_reviews?select=stars,comment,recommendation_kind,recommendation&limit=1',null,s);
  if(job!==epoch || !dialog.open)return;
  if(session()?.user.id!==account){lock('Entre novamente para avaliar.');return;}
  const previous=Array.isArray(rows)?rows[0]:null;
  if(previous){
   setStar(Number(previous.stars));form.elements.comment.value=previous.comment||'';
   form.elements.kind.value=previous.recommendation_kind||'';
   form.elements.kind.dispatchEvent(new Event('change',{bubbles:true}));
   form.elements.recommendation.value=previous.recommendation||'';
  }
  form.hidden=false;q('.zo-review-status').textContent=previous?'Você pode atualizar sua avaliação.':'';
 }catch(err){
  if(job!==epoch)return;
  if(err.status===401 || err.status===403)lock('Entre novamente para avaliar.');
  else q('.zo-review-status').textContent='Não deu para abrir a avaliação. Feche e tente novamente.';
 }
}
function mount(){
 frame=0;
 const actions=root.querySelector('.premium-stream:not(.tv-mode) .glass-header-actions');
 if(!actions){button?.remove();if(dialog?.open)dialog.close();return;}
 if(!button){
  button=document.createElement('button');button.type='button';button.className='glass-tool zo-review-launch';
  button.setAttribute('aria-label','Avaliar o ZIEZO Stream');button.setAttribute('title','Avaliar o ZIEZO Stream');
  button.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9L12 3Z"/></svg>';
  button.addEventListener('click',open);
 }
 if(button.parentElement!==actions){const apk=actions.querySelector('[aria-label="Baixar APK Android"]');apk?apk.before(button):actions.append(button);}
}
new MutationObserver(records=>{
 if(frame)return;
 if(records.some(r=>r.target===root || r.target===root.firstElementChild || r.target.classList?.contains('glass-header') || r.target.classList?.contains('glass-header-actions')))frame=requestAnimationFrame(mount);
}).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
mount();
})();