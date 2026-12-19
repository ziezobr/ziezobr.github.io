(() => {
'use strict';
const ref='jxmkyzpscscajnnkerhd', key="sb_publishable_WOSBOFaeQdYlQ09_ip_bfw_00nnHY9N", base='https://'+ref+'.supabase.co/rest/v1/rpc/';
const getSession=()=>{try{const s=JSON.parse(localStorage.getItem('sb-'+ref+'-auth-token')||'null');return s?.access_token&&s?.user?.id&&!s.user.is_anonymous&&(!s.expires_at||Number(s.expires_at)>Date.now()/1000)?s:null;}catch{return null;}};
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,fn)=>{const b=node('button',text);b.type='button';b.addEventListener('click',fn);return b;};
const enc=async(path,body,s)=>{
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const res=await fetch(base+path,{method:body?'POST':'GET',cache:'no-store',credentials:'omit',signal:ctl.signal,headers:{apikey:key,...(s?{Authorization:'Bearer '+s.access_token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 if(!res.ok){let data=null;try{data=await res.json();}catch{}throw Object.assign(new Error('community'),{code:data?.code,status:res.status});}
 return res.status===204?null:await res.json();
 }finally{clearTimeout(timer);}
};
const errorText=e=>e.status===401||e.status===403?'Entre novamente pra continuar.':e.code==='P0429'?'Você já publicou bastante por agora. Aguarde alguns minutos.':e.code==='22023'?'Confira os campos e retire links, e-mails ou telefones.':'Não deu pra concluir. Tente de novo.';
function setup(d){
 if(d.dataset.zoForum)return;d.dataset.zoForum='1';
 const area=d.querySelector('.zo-forum'), main=d.querySelector('.zo-review-main'), tabs=[...d.querySelectorAll('[data-zo-section]')];const standalone=d.classList.contains('zo-community-page');const isOpen=()=>standalone||d.open;
 let view='review', ticket=0, highlightsTicket=0, formParent=null;
 const status=node('p','','zo-forum-status');status.setAttribute('role','status');
 const compose=node('div'), feed=node('div','','zo-forum-feed'), highlights=node('div','','zo-forum-highlights');
 const legacyHost=node('div','','zo-legacy-host'), legacyFeedback=node('p','','zo-legacy-feedback');legacyFeedback.setAttribute('role','status');
 const editOld=btn('Minha indicação anterior e privacidade',()=>{legacyFeedback.textContent='';d.dispatchEvent(new Event('zo-edit-legacy'));});
 editOld.hidden=true;
 d.addEventListener('zo-legacy-state',()=>{editOld.hidden=d.dataset.hasLegacy!=='true';});
 const start=btn('Indicar filme ou série',()=>getSession()?makeForm(null,null,true):requestLogin());start.className='zo-forum-primary';start.setAttribute('aria-expanded','false');
 const head=node('p','Recomende um filme ou uma série e converse com a comunidade.','zo-forum-hint');
 const groups=node('div','','zo-community-groups');
 const threads=node('section','','zo-community-panel'), picks=node('section','','zo-community-panel');
 threads.append(node('h3','Conversas da comunidade','zo-feed-heading'),feed);
 picks.append(node('h3','Indicações e comentários das avaliações','zo-feed-heading'),highlights);
 groups.append(threads,picks);
 area.append(head,status,start,compose,groups,editOld,legacyFeedback,legacyHost);
 const requestLogin=()=>{if(standalone){location.assign('/stream/?entrar=comunidade');return;}d.close();document.querySelector('#root .glass-header-actions .glass-login')?.click();};
 const author=(value)=>node('strong',value||'Perfil anônimo','zo-forum-by');
 const note=(text)=>{status.textContent=text;};
 function closeComposer(){compose.replaceChildren();formParent=null;start.setAttribute('aria-expanded','false');}
 function makeForm(parent=null,suggestion=null,reveal=false){
  formParent=parent?.id||null;compose.replaceChildren();start.setAttribute('aria-expanded','true');
  const s=getSession();if(!s){compose.append(btn('Entrar para participar',requestLogin));return;}
  const f=node('form');const titleLabel=node('label','Nome do filme ou série'), input=node('input'), kindLabel=node('label','Tipo'), select=node('select');
  const contentLabel=node('label',parent?'Sua resposta':'Por que você recomenda?'),body=node('textarea');body.maxLength=500;body.required=true;body.rows=3;contentLabel.append(body);
  if(!parent){input.maxLength=100;input.required=true;titleLabel.append(input);for(const [k,label] of [['movie','Filme'],['series','Série']]){const o=node('option',label);o.value=k;select.append(o);}kindLabel.append(select);if(suggestion){input.value=suggestion.recommendation;select.value=suggestion.recommendation_kind==='series'?'series':'movie';}f.append(titleLabel,kindLabel);}
  else {f.append(node('p','Respondendo a: '+parent.title));}
  f.append(contentLabel);
  const nickname=String(s.user.user_metadata?.display_name||'').trim();
  const show=node('input');show.type='checkbox';
  const nick=node('input');nick.maxLength=40;nick.placeholder='Nome de exibição';nick.hidden=true;nick.value=nickname.includes('@')?'':nickname.slice(0,40);nick.setAttribute('aria-label','Nome de exibição público');
  const consent=node('label','','zo-forum-opt');consent.append(show,node('span','Mostrar meu nome de exibição neste post'));f.append(consent,nick);
  show.addEventListener('change',()=>{nick.hidden=!show.checked;nick.required=show.checked;});
  f.append(node('p','O texto fica público. Não coloque telefone, e-mail, links ou outros dados pessoais.','zo-forum-hint'));
  const submit=node('button',parent?'Publicar resposta':'Publicar indicação');submit.type='submit';f.append(submit);f.append(btn('Cancelar',()=>{closeComposer();start.focus();}));
  f.addEventListener('submit',async e=>{
   e.preventDefault();const current=getSession();if(!current||current.user.id!==s.user.id){requestLogin();return;}
   submit.disabled=true;note('Publicando…');
   try{await enc('ziezo_forum_post',{p_parent:parent?.id||null,p_kind:parent?null:select.value,p_title:parent?null:input.value.trim(),p_body:body.value.trim(),p_name:show.checked?nick.value.trim():null},current);closeComposer();await refresh(true);note('Publicado.');feed.scrollIntoView({block:'nearest'});}
   catch(e){note(errorText(e));}finally{submit.disabled=false;}
  });
  compose.append(f);if(parent||suggestion||reveal){f.scrollIntoView({block:'nearest'});(parent||suggestion?body:input).focus({preventScroll:true});}
 }
 async function action(entry,method){
  const session=getSession();if(!session){requestLogin();return;}
  if(method==='ziezo_forum_remove'&&!window.confirm('Remover esta publicação?'))return;
  if(method==='ziezo_forum_report'&&!window.confirm('Denunciar este conteúdo? Ele será ocultado para você.'))return;
  try{await enc(method,{p_id:entry.id},session);await refresh(true);note(method==='ziezo_forum_remove'?'Publicação removida.':'Denúncia recebida.');}
  catch(e){note(errorText(e));}
 }
 function renderThread(entry,parent){
  const n=node('article');if(!parent)n.append(node('h3',(entry.kind==='series'?'Série: ':'Filme: ')+entry.title));
  n.append(author(entry.display_name),node('p',entry.body));
  const actions=node('div','','zo-forum-actions');
  if(!parent)actions.append(btn('Responder',()=>getSession()?makeForm(entry):requestLogin()));
  if(getSession())actions.append(entry.mine?btn('Remover',()=>action(entry,'ziezo_forum_remove')):btn('Denunciar',()=>action(entry,'ziezo_forum_report')));
  if(actions.children.length)n.append(actions);
  if(!parent && Array.isArray(entry.replies)&&entry.replies.length){const replies=node('div','','zo-thread-replies');for(const r of entry.replies)replies.append(renderThread(r,entry));n.append(replies);}
  return n;
 }
 async function refresh(force=false){
  const i=++ticket;feed.replaceChildren(node('p','Carregando recomendações…'));
  try{
   let data;const session=getSession();
   try{data=await enc('ziezo_forum_feed',null,session);}catch(e){if(!session||e.status!==401)throw e;data=await enc('ziezo_forum_feed',null,null);}
   if(i!==ticket||view!=='forum'||!isOpen())return;
   feed.replaceChildren();for(const entry of (Array.isArray(data)?data:[]))feed.append(renderThread(entry,null));
   if(!feed.children.length)feed.append(node('p','Ainda não há recomendações. Seja o primeiro a indicar um título.'));
  }catch(e){if(i===ticket&&view==='forum')feed.replaceChildren(node('p','Não deu para carregar as recomendações.'),btn('Tentar novamente',()=>refresh()));}
 }
 async function refreshHighlights(){
  const i=++highlightsTicket;
  highlights.replaceChildren(node('p','Carregando indicações…'));
  try{
   const data=await enc('ziezo_stream_public_reviews',null,null);
   if(i!==highlightsTicket||view!=='forum'||!isOpen())return;
   highlights.replaceChildren();
   for(const entry of (Array.isArray(data?.items)?data.items:[])){
    if(!entry.recommendation&&!entry.comment)continue;
    const a=node('article');
    if(entry.recommendation)a.append(node('h3',(entry.recommendation_kind==='series'?'Série: ':'Filme: ')+entry.recommendation));
    if(entry.comment)a.append(node('p',entry.comment));
    if(entry.recommendation)a.append(btn('Conversar sobre este título',()=>getSession()?makeForm(null,entry,true):requestLogin()));
    highlights.append(a);
   }
   if(!highlights.children.length)highlights.append(node('p','Ainda não há indicações ou comentários autorizados nas avaliações.'));
  }catch{if(i===highlightsTicket&&view==='forum')highlights.replaceChildren(node('p','Não deu para carregar as indicações das avaliações.'),btn('Tentar novamente',()=>refreshHighlights()));}
 }
 d.addEventListener('zo-review-updated',()=>{if(view==='forum')void refreshHighlights();});
 function choose(section){
  view=section;d.scrollTop=0;const open=section==='forum';if(main)main.hidden=open;area.hidden=!open;
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.zoSection===section));
  if(open){note('');editOld.hidden=d.dataset.hasLegacy!=='true';void refresh();void refreshHighlights();}
  else {++ticket;++highlightsTicket;}
 }
 for(const b of tabs)b.addEventListener('click',()=>choose(b.dataset.zoSection));
 d.addEventListener('close',()=>{closeComposer();choose('review');});
 if(standalone){
  editOld.addEventListener('click',async()=>{
   if(legacyHost.childElementCount){legacyHost.replaceChildren();return;}
   const session=getSession();if(!session)return requestLogin();
   legacyFeedback.textContent='Carregando sua indicação…';
   try{
    const baseRest='https://'+ref+'.supabase.co/rest/v1/';
    const res=await fetch(baseRest+'ziezo_stream_reviews?select=stars,comment,recommendation_kind,recommendation,publish_public&limit=1',{headers:{apikey:key,Authorization:'Bearer '+session.access_token},cache:'no-store'});
    if(!res.ok)throw Object.assign(new Error('legacy'),{status:res.status});
    const row=(await res.json())[0];
    if(!row||(!row.comment&&!row.recommendation)){legacyFeedback.textContent='Você não tem uma indicação antiga na avaliação.';return;}
    legacyFeedback.textContent='';
    const form=node('form'), type=node('select'), title=node('input'), comment=node('textarea'), consent=node('input'), caption=node('label','Indicação anterior'), txt=node('label','Comentário anterior'), lbl=node('label','','zo-forum-opt');
    for(const [k,v] of [['','Sem indicação'],['movie','Filme'],['series','Série']]){const o=node('option',v);o.value=k;type.append(o);}
    type.value=row.recommendation_kind||'';title.maxLength=140;title.value=row.recommendation||'';title.hidden=!type.value;title.required=!!type.value;title.setAttribute('aria-label','Título da indicação anterior');
    comment.maxLength=1000;comment.value=row.comment||'';consent.type='checkbox';consent.checked=row.publish_public===true;
    type.addEventListener('change',()=>{title.hidden=!type.value;title.required=!!type.value;});
    caption.append(type,title);txt.append(comment);lbl.append(consent,node('span','Autorizo manter minha indicação e meu comentário visíveis ao público.'));
    const submit=node('button','Salvar alterações');submit.type='submit';form.append(caption,txt,lbl,submit);
    form.addEventListener('submit',async e=>{
     e.preventDefault();const user=getSession();if(!user||user.user.id!==session.user.id){requestLogin();return;}
     submit.disabled=true;
     try{await enc('ziezo_save_stream_review_v2',{p_stars:row.stars,p_comment:comment.value.trim(),p_kind:type.value||null,p_recommendation:type.value?title.value.trim():null,p_public:consent.checked},user);legacyFeedback.textContent='Indicação atualizada.';legacyHost.replaceChildren();void refreshHighlights();}catch(e){legacyFeedback.textContent=errorText(e);}finally{submit.disabled=false;}
    });
    legacyHost.append(form);form.scrollIntoView({block:'nearest'});
   }catch(e){legacyFeedback.textContent=errorText(e);}
  });
  choose('forum');editOld.hidden=!getSession();
  const sign=d.querySelector('.zo-community-signin');
  if(sign){sign.hidden=!!getSession();sign.addEventListener('click',requestLogin);}
 }
}
new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&n.matches('dialog.zo-review-dialog'))setup(n);}).observe(document.body,{childList:true});
const existing=document.querySelector('.zo-community-page,dialog.zo-review-dialog');if(existing)setup(existing);
})();