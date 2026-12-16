(function(){
  "use strict";
  var button=document.getElementById("cast-start"), status=document.getElementById("cast-status");
  var source=document.getElementById("cast-source");
  var mediaById={bunny:["big-buck-bunny.webm","Big Buck Bunny"],steel:["tears-of-steel.webm","Tears of Steel"]};
  var ua=navigator.userAgent||"";
  if(/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)){
    status.textContent="No iPhone, este site não envia Google Cast pelo navegador. Use o Chrome no computador para este teste.";
    return;
  }
  if(!/Chrome|Chromium|CriOS/i.test(ua)){
    status.textContent="Abra esta página no Google Chrome do computador para testar o Chromecast.";
    return;
  }
  var timer=window.setTimeout(function(){status.textContent="O Google Cast não ficou disponível neste navegador. Use o Chrome atualizado no computador.";},8000);
  window.__onGCastApiAvailable=function(available){
    window.clearTimeout(timer);
    if(!available){status.textContent="O Google Cast não está disponível neste navegador.";return;}
    var caf=window.cast&&window.cast.framework;
    var api=window.chrome&&window.chrome.cast;
    if(!caf||!api||!api.media){status.textContent="O Google Cast não pôde ser inicializado.";return;}
    var context=caf.CastContext.getInstance();
    try{context.setOptions({receiverApplicationId:api.media.DEFAULT_MEDIA_RECEIVER_APP_ID,autoJoinPolicy:api.AutoJoinPolicy.ORIGIN_SCOPED});}
    catch(e){status.textContent="O Google Cast não pôde ser inicializado.";return;}
    function sync(){
      var unavailable=context.getCastState()===caf.CastState.NO_DEVICES_AVAILABLE;
      if(button.getAttribute("aria-busy")==="true")return;
      button.disabled=unavailable;
      status.textContent=unavailable?"Nenhuma TV encontrada. Confira se a TV e o computador estão no mesmo Wi-Fi.":"Escolha sua TV para enviar o vídeo de teste.";
    }
    context.addEventListener(caf.CastContextEventType.CAST_STATE_CHANGED,sync);
    sync();
    button.addEventListener("click",function(){
      button.disabled=true;button.setAttribute("aria-busy","true");
      status.textContent="Aguardando a TV…";
      var selected=Object.prototype.hasOwnProperty.call(mediaById,source.value)?mediaById[source.value]:mediaById.bunny;
      var existing=context.getCurrentSession();
      var pending;
      try{pending=existing?Promise.resolve():context.requestSession();}
      catch(e){pending=Promise.reject(e);}
      Promise.resolve(pending).then(function(){
        var session=context.getCurrentSession();
        if(!session)throw new Error("NO_SESSION");
        var info=new api.media.MediaInfo("https://ziezo.com.br/stream/videos/"+selected[0],"video/webm");
        var meta=new api.media.GenericMediaMetadata();
        meta.title=selected[1];
        meta.subtitle="Blender Foundation · CC BY 3.0";
        info.metadata=meta;
        var request=new api.media.LoadRequest(info);
        request.autoplay=true;
        return session.loadMedia(request);
      }).then(function(){
        status.textContent="Vídeo enviado. Confira a reprodução na TV.";
      },function(){
        status.textContent="O vídeo não foi enviado. Verifique a TV, a rede e tente de novo.";
      }).then(function(){button.removeAttribute("aria-busy");button.disabled=context.getCastState()===caf.CastState.NO_DEVICES_AVAILABLE;});
    });
  };
  var script=document.createElement("script");
  script.src="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
  script.async=true;
  script.onerror=function(){window.clearTimeout(timer);status.textContent="Não foi possível carregar o Google Cast."};
  document.head.appendChild(script);
})();