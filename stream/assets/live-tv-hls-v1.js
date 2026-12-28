import{a as e,c as t,i as n,l as r,n as i,o as a,r as o,s,u as c}from"./index-redeflix-v1.js";
var l=s(`maximize`,[[`path`,{d:`M8 3H5a2 2 0 0 0-2 2v3`,key:`1dcmit`}],[`path`,{d:`M21 8V5a2 2 0 0 0-2-2h-3`,key:`1e4gt3`}],[`path`,{d:`M3 16v3a2 2 0 0 0 2 2h3`,key:`wsl5sc`}],[`path`,{d:`M16 21h3a2 2 0 0 0 2-2v-3`,key:`18trek`}]]),ee=s(`minimize`,[[`path`,{d:`M8 3v3a2 2 0 0 1-2 2H3`,key:`hohbtr`}],[`path`,{d:`M21 8h-3a2 2 0 0 1-2-2V3`,key:`5jw1f3`}],[`path`,{d:`M3 16h3a2 2 0 0 1 2 2v3`,key:`198tvr`}],[`path`,{d:`M16 21v-3a2 2 0 0 1 2-2h3`,key:`ph8mxp`}]]),u=s(`refresh-cw`,[[`path`,{d:`M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8`,key:`v9h5vc`}],[`path`,{d:`M21 3v5h-5`,key:`1q7to0`}],[`path`,{d:`M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16`,key:`3uifl3`}],[`path`,{d:`M8 16H3v5`,key:`1cv678`}]]);
var h=c(r(),1);
var HLS_SRC=`/stream/assets/hls-live-v1.min.js`;
var CATS=[`Abertos`,`Esportes`,`Filmes e séries`,`Infantil`,`Notícias`,`Variedades`,`Outros`];
var CH=[["RecordTV São Paulo", "Abertos", "https://cdn-6.nxplay.com.br/RECORD_SP/index.m3u8"],["SBT Nacional", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-10801/LVW10801_Xvg4R0u57n/chunklist.m3u8"],["SBT Interior", "Abertos", "https://cdn.jmvstream.com/w/LVW-10801/LVW10801_Xvg4R0u57n/playlist.m3u8"],["SBT News", "Notícias", "https://dai.google.com/linear/hls/event/1XSOdtQ0SH2G8OEmEfGgjQ/master.m3u8"],["RedeTV! Mais", "Abertos", "https://cdn.live.br1.jmvstream.com/webtv/AVJ-15235/playlist/playlist.m3u8"],["RedeTV! Paraná", "Abertos", "https://tv01.zas.media:1936/redetvparana/redetvparana/playlist.m3u8"],["Cartoon Network", "Infantil", "https://cdn-1.netplaygo.com.br/CARTOON_NETWORK/playlist.m3u8"],["Cartoonito", "Infantil", "https://cdn-1.netplaygo.com.br/CARTOONITO/playlist.m3u8"],["Discovery Kids", "Infantil", "https://cdn-1.netplaygo.com.br/DISCOVERY_KIDS/playlist.m3u8"],["DreamWorks", "Infantil", "https://cdn-6.nxplay.com.br/DREAMWORKS/index.m3u8"],["NickOnline HD", "Infantil", "https://x1co.com.br/hls/stream.m3u8"],["Tooncast", "Infantil", "https://srv2.zcast.com.br/guilherme3439/guilherme3439/playlist.m3u8"],["Comedy Central", "Variedades", "https://stmv2.srvif.com/gafeab/gafeab/playlist.m3u8"],["Food Network", "Variedades", "https://cdn-6.nxplay.com.br/FOOD_NETWORK/index.m3u8"],["FIFA+", "Esportes", "https://e3be9ac5.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctYnJfRklGQVBsdXNQb3J0dWd1ZXNlX0hMUw/playlist.m3u8"],["FightBox HD", "Esportes", "https://nosignal1.antenaplay.ro/hls/fightbox-hd/index.m3u8"],["J3 News", "Notícias", "https://video01.brascast.com/d92ebb4f/d92ebb4f/playlist.m3u8"],["O Dia TV", "Notícias", "https://6836041ea1117.streamlock.net/tvodia/tvodia/playlist.m3u8"],["Loading", "Variedades", "https://stmv1.srvif.com/loadingtv/loadingtv/playlist.m3u8"],["Rede Brasil", "Abertos", "https://redebrasil.nuvemplay.live/hls/stream.m3u8"],["Rede Meio Norte", "Abertos", "https://maystreaming.cloudecast.com/redemeio/index.m3u8"],["Rede Minas", "Abertos", "https://8hzcavccys.zoeweb.tv/redeminas/ngrp:redeminas_all/playlist.m3u8"],["TV A Crítica", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-20715/LVW20715_50E3x2MCm2/playlist.m3u8"],["RBATV", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-15748/LVW15748_Yed7yzLuRC/playlist.m3u8"],["Aratu On", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-9359/LVW9359_XSyReL0QVf/playlist.m3u8"],["TV Câmara", "Abertos", "https://stream3.camara.gov.br/tv1/manifest.m3u8"],["Cultura Fast", "Variedades", "https://fpa-gateway.tvcultura.com.br:8181/memfs/606caef0-a290-413d-9f1f-8fcdb3a73831.m3u8"],["Amazon Sat", "Variedades", "https://amazonsat.brasilstream.com.br/hls/amazonsat/index.m3u8"],["Araruna TV", "Abertos", "https://video05.logicahost.com.br/ararunatv/ararunatv/playlist.m3u8"],["Canal 25 Jundiaí", "Abertos", "https://stream01.msolutionbrasil.com.br/hls/canal25/live.m3u8"],["Canal 38", "Abertos", "https://cdn.jmvstream.com/w/LVW-8503/LVW8503_d0V5oduFlK/playlist.m3u8"],["Catve Master TV", "Abertos", "https://5b33b873179a2.streamlock.net:1443/mastertv/livestream/playlist.m3u8"],["Catve2", "Abertos", "https://5b33b873179a2.streamlock.net:1443/catve2/catve2/playlist.m3u8"],["Chroma TV", "Abertos", "https://5c483b9d1019c.streamlock.net/8054/8054/playlist.m3u8"],["ConecTV Brasil", "Abertos", "https://stream01.msolutionbrasil.com.br/hls/conectv/live.m3u8"],["Conecta Mais TV", "Abertos", "https://adylnet.streampool.net/10324/live/hls/Conecta/index.m3u8"],["Conexão TV", "Abertos", "https://5ffab78b24f94.streamlock.net/conexaotv/conexaotv/playlist.m3u8"],["Demais TV", "Abertos", "https://stmv1.samcast.com.br/demaistv6503/demaistv6503/playlist.m3u8"],["EUTV", "Abertos", "https://srt01.logicahost.com.br/kc_eutv/index.m3u8"],["ElyTV", "Abertos", "https://stmv1.srvsite.com/ely/ely/playlist.m3u8"],["Fala Litoral", "Abertos", "https://5c483b9d1019c.streamlock.net/falalitoraltv/falalitoraltv/playlist.m3u8"],["Fonte TV", "Abertos", "https://59fb88a1b1108.streamlock.net/fonte/_definst_/fontetv/chunklist_w1224511652.m3u8"],["ISTV", "Abertos", "https://stmv1.srvstm.com/sistema7933/sistema7933/playlist.m3u8"],["NTV", "Abertos", "https://cdn.livespanel.com/nossatv/nossatv/playlist.m3u8"],["Rede Gospel", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-8719/LVW8719_AcLVAxWy5J/playlist.m3u8"],["Rede NGT", "Abertos", "https://isaocorp.cloudecast.com/ngt/index.m3u8"],["Rede SBC", "Abertos", "https://video01.brascast.com/rede1250/rede1250/playlist.m3u8"],["Rede SPTV", "Abertos", "https://video01.logicahost.com.br/websptv/websptv/playlist.m3u8"],["SBT Nova Mutum", "Abertos", "https://video09.logicahost.com.br/sbtmutum/sbtmutum/playlist.m3u8"],["SIC TV", "Abertos", "https://parecisfmlive.brasilstream.com.br/hls/parecisfmlive/index.m3u8"],["SOU TV", "Abertos", "https://video10.logicahost.com.br/soutv/soutv/playlist.m3u8"],["TCM 10 HD", "Abertos", "https://live.tcm10.com.br/tcm10hd/stream.m3u8"],["TELE 6", "Abertos", "https://183.giatvcdn.com/ssh101/ssh101/tele6/playlist.m3u8"],["TV Aldeia", "Abertos", "https://stmv1.samcast.com.br/giovane7843/giovane7843/playlist.m3u8"],["TV Aliança Catarinense", "Abertos", "https://video01.logicahost.com.br/tvalianca/tvalianca/playlist.m3u8"],["TV Alternativa", "Abertos", "https://stmv5.samcast.com.br/wagner7919/wagner7919/playlist.m3u8"],["TV Brusque", "Abertos", "https://5ad482a77183d.streamlock.net/rodrigotvbrusque.com.br/5d880199c902eb4a1e8df00d/playlist.m3u8"],["TV Caravelas", "Abertos", "https://video09.logicahost.com.br/tvcaravelas/tvcaravelas/playlist.m3u8"],["TV Clube", "Abertos", "https://5c483b9d1019c.streamlock.net/8186/8186/playlist.m3u8"],["TV Comunitária", "Abertos", "https://5b7f3c45ab7c2.streamlock.net/8008/smil:8008.smil/playlist.m3u8?DVR="],["TV Curuçá", "Abertos", "https://stmv1.srvif.com/tvcurucasp/tvcurucasp/playlist.m3u8"],["TV Difusão", "Abertos", "https://tvdsoultv.acessaradios.com.br/tvdsoultv/tvdsoultv.stream/playlist.m3u8"],["TV Itape", "Abertos", "https://stream01.msolutionbrasil.com.br/hls/tvitape/live.m3u8"],["TV Mais Maricá", "Abertos", "https://5cf4a2c2512a2.streamlock.net/tvmaismarica/tvmaismarica/playlist.m3u8"],["TV Marajoara", "Abertos", "https://tv02.zas.media:1936/tvmarajoara/tvmarajoara/playlist.m3u8"],["TV Mega Brejo", "Abertos", "https://video11.logicahost.com.br/megabrejo/megabrejo/playlist.m3u8"],["TV Metrópole", "Abertos", "https://cdn-fundacao-2110.ciclano.io:1443/fundacao-2110/fundacao-2110/playlist.m3u8"],["TV Padre Cícero", "Abertos", "https://video01.logicahost.com.br/tvpadrecicero/tvpadrecicero/playlist.m3u8"],["TV Passo Fundo", "Abertos", "https://5a57bda70564a.streamlock.net/tvpasso/tvpasso.sdp/playlist.m3u8"],["TV Petrópolis", "Abertos", "https://video02.logicahost.com.br/tvpetropolis/tvpetropolis/playlist.m3u8"],["TV São Raimundo", "Abertos", "https://stmv1.voxtvhd.com.br/9030/9030/playlist.m3u8"],["TV UFOP", "Abertos", "https://app.tvufop.com.br/hls/tvufop.m3u8"],["TV Vila Real", "Abertos", "https://cdn.jmvstream.com/w/LVW-10841/LVW10841_mT77z9o2cP/playlist.m3u8"],["TVCOM Maceió", "Abertos", "https://srv5.zcast.com.br/tvcommaceio/tvcommaceio/playlist.m3u8"],["TVE RS", "Abertos", "https://streaming.procergs.com.br:8443/tve/stve/playlist.m3u8"],["TVNBN", "Abertos", "https://cdn.jmvstream.com/w/LVW-8410/LVW8410_uiZOVm6vz1/playlist.m3u8"],["UMA TV", "Abertos", "https://umatv.nuvemplay.live/hls/stream.m3u8"],["Unisul TV", "Abertos", "https://sitetv.brasilstream.com.br/hls/sitetv/index.m3u8?token="],["1001 Noites", "Filmes e séries", "https://cpbr.appflux.com.br:2000/hls/1001noites/1001noites.m3u8"],["Gospel Movie TV", "Filmes e séries", "https://stmv1.srvif.com/gospelf/gospelf/playlist.m3u8"],["MyTime Movie Network", "Filmes e séries", "https://appletree-mytime-samsungbrazil.amagi.tv/playlist.m3u8"],["TV Series", "Filmes e séries", "https://stmv1.srvif.com/tvserie/tvserie/playlist.m3u8"],["Gospel Cartoon", "Infantil", "https://stmv1.srvif.com/gospelcartoon/gospelcartoon/playlist.m3u8"],["Kuriakos Kids", "Infantil", "https://w2.manasat.com/kkids/smil:kkids.smil/playlist.m3u8"],["Canal Metropolitano de Notícias", "Notícias", "https://stmv5.samcast.com.br/claudio8701/claudio8701/playlist.m3u8"],["TVideoNews", "Notícias", "https://video01.logicahost.com.br/tvideonews/tvideonews/playlist.m3u8"],["+MaisUm", "Variedades", "https://stream.ichibansys.com:3230/hybrid/play.m3u8"],["Adesso TV", "Variedades", "https://cdn.jmvstream.com/w/LVW-9715/LVW9715_12B26T62tm/playlist.m3u8"],["Blits TV", "Variedades", "https://stmv1.transmissaodigital.com/blitstv/blitstv/playlist.m3u8"],["Classique TV", "Variedades", "https://stmv1.srvif.com/classique/classique/playlist.m3u8"],["KpopTV Play", "Variedades", "https://live.kpoptv.top/cdn/index.m3u8"],["Lamore Rock Show", "Variedades", "https://a.cdni.live/rodrigo2364/rodrigo2364/playlist.m3u8"],["Petlovers TV", "Variedades", "https://video04.logicahost.com.br/petloverstv/petloverstv/playlist.m3u8"],["Plena TV", "Variedades", "https://cdn.jmvstream.com/w/LVW-9591/LVW9591_PmXtgATnaS/playlist.m3u8"],["Plenitude TV", "Variedades", "https://strv.painelvox.top/plenitude/plenitude/playlist.m3u8"],["STZ TV", "Variedades", "https://cdn.live.br1.jmvstream.com/webtv/AVJ-12952/playlist/playlist.m3u8"],["TV Latina Sat", "Variedades", "https://www.latinasat.com.br/hls/live/stream/index.m3u8"],["TV Life America", "Variedades", "https://streaming.cloudecast.com/hls/tvlifeamerica/index.m3u8"],["TV+Pet", "Variedades", "https://stmv5.samcast.com.br/tvmaispet6354/tvmaispet6354/playlist.m3u8"],["Trace Brazuca", "Variedades", "https://cdn-uw2-prod.tsv2.amagi.tv/linear/amg01131-tracetv-tracebrazuca-samsungbr/playlist.m3u8"],["VEJA+ TV", "Variedades", "https://gpa-vja.otteravision.com/gpa/vja/vja.m3u8"],["Despertar TV", "Outros", "https://br.conectmy.com.br/DespertarTV/index.m3u8"],["TV Maanaim", "Outros", "https://cpbr.appflux.com.br:2000/hls/maranatalive1/maranatalive1.m3u8"],["TV Maná Brasil", "Outros", "https://w1.manasat.com/tvmana-brasil/smil:tvmana-brasil.smil/playlist.m3u8"],["TV Terceiro Anjo", "Outros", "https://streamer1.streamhost.org/salive/GMI3anjoh/playlist.m3u8"],["TV Universal", "Outros", "https://644398c.ha.azioncdn.net/primary/tvuniversal_480p.sdp/playlist.m3u8"]];
var ALL=CH.map(function(row,idx){
  var name=String(row[0]),group=String(row[1]),url=String(row[2]);
  return {id:String(idx),name:name,group:group,category:group,url:url,init:initials(name)};
});
function Q(v){return String(v==null?``:v).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase()}
function initials(name){
  var w=String(name).replace(/[^A-Za-z0-9À-ÿ]+/g,` `).trim().split(/\s+/).filter(Boolean);
  if(!w.length) return `TV`;
  if(w.length===1) return w[0].slice(0,3).toUpperCase();
  return (w[0].charAt(0)+w[1].charAt(0)).toUpperCase();
}
(function(){
  if(document.getElementById(`live-hls-css`)) return;
  var st=document.createElement(`style`); st.id=`live-hls-css`;
  st.textContent=`.live-tv .live-screen video.live-video{position:absolute;top:0;left:0;width:100%;height:100%;background:#000;object-fit:contain;outline:none}`+
    `.live-tv .live-logo b{display:inline-flex;align-items:center;justify-content:center;min-width:64px;height:44px;padding:0 10px;border-radius:10px;background:linear-gradient(145deg,#2b2416,#16130d);border:1px solid #dabe8355;color:#dabe83;font-size:17px;font-weight:700;letter-spacing:.4px;line-height:1}`+
    `.live-tv .live-screen .live-hls-msg{position:absolute;left:0;right:0;bottom:15%;margin:0 auto;width:max-content;max-width:88%;padding:8px 14px;border-radius:999px;background:#000000b8;color:#f1ece0;font-size:12px;text-align:center;pointer-events:none;z-index:4;display:flex;align-items:center;justify-content:center;gap:8px;line-height:1.4}`+
    `.live-tv .live-screen .live-hls-msg button{pointer-events:auto;cursor:pointer;background:#dabe83;color:#17130a;border:0;border-radius:999px;padding:7px 15px;font-weight:700;font-size:12px}`+
    `.live-tv .live-screen .live-hls-msg.is-error{background:#3a1414e6;color:#ffe1e1}`+
    `.live-tv .live-screen .live-hls-dot{width:8px;height:8px;border-radius:50%;background:#dabe83;flex:none;animation:liveHlsPulse 1s ease-in-out infinite}`+
    `@keyframes liveHlsPulse{0%,100%{opacity:.25}50%{opacity:1}}`;
  (document.head||document.documentElement).appendChild(st);
})();
var hlsP=null;
function loadHls(){
  if(window.Hls) return Promise.resolve(window.Hls);
  if(hlsP) return hlsP;
  hlsP=new Promise(function(res,rej){
    var sc=document.createElement(`script`);
    sc.src=HLS_SRC; sc.async=true;
    sc.onload=function(){ if(window.Hls) res(window.Hls); else { hlsP=null; rej(new Error(`hls`)); } };
    sc.onerror=function(){ hlsP=null; rej(new Error(`hls-net`)); };
    document.head.appendChild(sc);
  });
  return hlsP;
}
function y({kids:t}){
  var qState=h.useState(``),qText=qState[0],setQ=qState[1];
  var pillState=h.useState(`Todos`),pill=pillState[0],setPill=pillState[1];
  var selState=h.useState(null),sel=selState[0],setSel=selState[1];
  var tickState=h.useState(0),tick=tickState[0],setTick=tickState[1];
  var phState=h.useState({k:`idle`,n:0}),ph=phState[0],setPh=phState[1];
  var phRef=h.useRef(ph); phRef.current=ph;
  var onlineState=h.useState(()=>navigator.onLine),online=onlineState[0],setOnline=onlineState[1];
  var isTv=(()=>{var saved=null;try{saved=localStorage.getItem(`ziezo-tv-v2`)}catch{}return i(navigator.userAgent,location.search,saved)})();
  var playerRef=h.useRef(null),screenRef=h.useRef(null),videoRef=h.useRef(null);
  var fsState=h.useState(false),isFs=fsState[0],setFs=fsState[1];
  var fsMsgState=h.useState(``),fsMsg=fsMsgState[0],setFsMsg=fsMsgState[1];
  h.useEffect(()=>{var fn=()=>setFs(document.fullscreenElement===screenRef.current);document.addEventListener(`fullscreenchange`,fn);return()=>document.removeEventListener(`fullscreenchange`,fn)},[]);
  h.useEffect(()=>(document.body.classList.toggle(`player-fullscreen`,isFs),()=>document.body.classList.remove(`player-fullscreen`)),[isFs]);
  h.useEffect(()=>{var on=()=>setOnline(true),off=()=>setOnline(false);window.addEventListener(`online`,on);window.addEventListener(`offline`,off);return()=>{window.removeEventListener(`online`,on);window.removeEventListener(`offline`,off)}},[]);
  h.useEffect(()=>{setSel(null);setPh({k:`idle`,n:0});setPill(`Todos`)},[t]);
  var goFs=async()=>{setFsMsg(``);try{var el=screenRef.current;if(!el)return;if(document.fullscreenElement){await document.exitFullscreen()}else if(el.requestFullscreen){await el.requestFullscreen()}else setFsMsg(`Use o botão de tela cheia do vídeo neste navegador.`)}catch(_){setFsMsg(`Não foi possível abrir a tela cheia. Use o botão do vídeo.`)}};
  var goLandscape=async()=>{setFsMsg(``);try{var android=window.ZiezoAndroid;if(android&&android.landscape){android.landscape();if(!document.fullscreenElement&&screenRef.current&&screenRef.current.requestFullscreen)await screenRef.current.requestFullscreen();return}if(!document.fullscreenElement&&screenRef.current&&screenRef.current.requestFullscreen)await screenRef.current.requestFullscreen();var ori=window.screen.orientation;if(ori&&ori.lock)await ori.lock(`landscape`);else setFsMsg(`Gire o celular e ative a rotação automática.`)}catch(_){setFsMsg(`Ative a rotação automática e tente novamente.`)}};
  h.useEffect(function(){
    if(!sel) return;
    var video=videoRef.current; if(!video) return;
    var dead=false,hls=null,timer=null,attempt=0,native=false;
    var MAX=6;
    var setK=function(k,n){ if(!dead) setPh({k:k,n:n||0}); };
    var killHls=function(){ if(hls){ try{hls.destroy()}catch(_){} hls=null; } };
    var killTimer=function(){ if(timer){ clearTimeout(timer); timer=null; } };
    var tryPlay=function(){
      if(dead) return;
      var p=null;
      try{ p=video.play(); }catch(_){ setK(`blocked`,0); return; }
      if(p&&typeof p.catch===`function`) p.catch(function(){ if(!dead) setK(`blocked`,0); });
    };
    var retry=function(){
      if(dead) return;
      killTimer(); killHls(); native=false;
      attempt++;
      if(attempt>MAX){ setK(`error`,attempt); return; }
      setK(`retry`,attempt);
      timer=setTimeout(function(){ try{video.pause()}catch(_){}; start(); }, Math.min(8000, 1500*attempt));
    };
    var onPlaying=function(){ if(dead) return; attempt=0; setK(`playing`,0); };
    var onWaiting=function(){ if(dead||attempt>0) return; if(phRef.current&&phRef.current.k===`playing`) setK(`loading`,0); };
    var onNativeErr=function(){ if(!dead&&native) retry(); };
    var start=function(){
      if(dead) return;
      killTimer(); killHls();
      setK(attempt?`retry`:`loading`,attempt);
      loadHls().then(function(Hls){
        if(dead) return;
        if(Hls&&Hls.isSupported()){
          hls=new Hls({
            enableWorker:true,
            lowLatencyMode:false,
            backBufferLength:30,
            maxBufferLength:24,
            maxMaxBufferLength:60,
            liveSyncDurationCount:3,
            manifestLoadingTimeOut:12000,
            manifestLoadingMaxRetry:1,
            levelLoadingTimeOut:12000,
            fragLoadingTimeOut:20000,
            startFragPrefetch:false
          });
          hls.on(Hls.Events.MANIFEST_PARSED,function(){ if(!dead) tryPlay(); });
          hls.on(Hls.Events.ERROR,function(ev,data){
            if(dead||!data||!data.fatal) return;
            if(data.type===Hls.ErrorTypes.MEDIA_ERROR&&attempt<2){ try{hls.recoverMediaError()}catch(_){}; return; }
            retry();
          });
          hls.attachMedia(video);
          hls.loadSource(sel.url);
        } else if(video.canPlayType(`application/vnd.apple.mpegurl`)){
          native=true;
          video.src=sel.url;
          try{video.load()}catch(_){}
          tryPlay();
        } else {
          setK(`error`,0);
        }
      }).catch(function(){ retry(); });
    };
    video.addEventListener(`playing`,onPlaying);
    video.addEventListener(`waiting`,onWaiting);
    video.addEventListener(`error`,onNativeErr);
    start();
    return function(){
      dead=true; killTimer(); killHls();
      video.removeEventListener(`playing`,onPlaying);
      video.removeEventListener(`waiting`,onWaiting);
      video.removeEventListener(`error`,onNativeErr);
      try{video.pause()}catch(_){}
      try{video.removeAttribute(`src`);video.load()}catch(_){}
    };
  },[sel,tick]);
  var pool=t?ALL.filter(ch=>ch.group===`Infantil`):ALL;
  var pills=[`Todos`].concat(CATS).filter(cat=>cat===`Todos`||pool.some(ch=>ch.group===cat));
  var active=pills.indexOf(pill)>=0?pill:`Todos`;
  var qn=Q(qText.trim());
  var shown=pool.filter(ch=>(active===`Todos`||ch.group===active)&&(!qn||Q(ch.name).includes(qn)||Q(ch.group).includes(qn)));
  var openChannel=ch=>{
    setPh({k:`loading`,n:0});
    setSel(ch);
    setTick(0);
    requestAnimationFrame(()=>{if(playerRef.current)playerRef.current.scrollIntoView({block:`start`,behavior:`smooth`})});
  };
  var tapPlay=()=>{var v=videoRef.current;if(!v)return;setPh({k:`loading`,n:0});try{var p=v.play();if(p&&typeof p.catch===`function`)p.catch(function(){setPh({k:`blocked`,n:0})})}catch(_){setPh({k:`blocked`,n:0})}};
  var kids2=shown.map(ch=>h.createElement(`button`,{key:ch.id,className:`live-channel `+(sel&&sel.id===ch.id?`selected`:``),onClick:()=>openChannel(ch),'aria-pressed':!!(sel&&sel.id===ch.id)},
    h.createElement(`div`,{className:`live-logo`},h.createElement(`b`,null,ch.init)),
    h.createElement(`strong`,null,ch.name),
    h.createElement(`span`,null,ch.category),
    h.createElement(`span`,{className:`live-watch`},h.createElement(a,{size:14}),`Assistir`)));
  return h.createElement(`section`,{className:`browse-page live-tv`},
    h.createElement(`p`,{className:`eyebrow`},`AGORA NA ZIEZO`),
    h.createElement(`h1`,null,`TV ao vivo`),
    h.createElement(`p`,{className:`browse-intro`},`Escolha um canal e acompanhe a programação ao vivo.`),
    isTv&&h.createElement(`p`,{className:`tv-device-info`},`Modo TV · Use as setas e OK no controle remoto.`),
    sel&&h.createElement(`section`,{className:`live-player`,ref:playerRef,'aria-label':`Assistindo ${sel.name}`},
      h.createElement(`div`,{className:`section-head`},
        h.createElement(`div`,null,h.createElement(`span`,{className:`live-badge`},`AO VIVO`),h.createElement(`h2`,null,sel.name)),
        h.createElement(`div`,{className:`live-player-actions`},
          h.createElement(`button`,{className:`secondary`,onClick:()=>{setPh({k:`loading`,n:0});setTick(v=>v+1)},'aria-label':`Recarregar canal`},h.createElement(u,{size:16}),h.createElement(`span`,null,`Recarregar`)),
          h.createElement(`button`,{className:`secondary`,onClick:()=>void goLandscape(),'aria-label':`Assistir na horizontal`},h.createElement(e,{size:16}),h.createElement(`span`,null,`Horizontal`)),
          h.createElement(`button`,{className:`secondary close-live-player`,onClick:()=>{setSel(null);setPh({k:`idle`,n:0})}},`Fechar`))),
      h.createElement(`div`,{className:`live-screen`,ref:screenRef},
        h.createElement(`button`,{className:`live-fullscreen`,onClick:()=>void goFs(),'aria-label':isFs?`Sair da tela cheia`:`Abrir tela cheia`},isFs?h.createElement(ee,{size:18}):h.createElement(l,{size:18}),h.createElement(`span`,null,isFs?`Sair`:`Tela cheia`)),
        h.createElement(`video`,{ref:videoRef,className:`live-video`,controls:true,playsInline:true,autoPlay:true,preload:`auto`,title:`${sel.name} ao vivo`},`Seu navegador não suporta vídeo ao vivo.`),
        ph&&ph.k===`blocked`&&h.createElement(`div`,{className:`live-hls-msg`},h.createElement(`button`,{type:`button`,onClick:tapPlay},`▶ Toque para assistir`)),
        (ph&&(ph.k===`loading`||ph.k===`retry`))&&h.createElement(`div`,{className:`live-hls-msg`,role:`status`},h.createElement(`span`,{className:`live-hls-dot`}),ph.k===`retry`?`Reconectando ao sinal… (${ph.n}/6)`:`Conectando ao canal…`),
        ph&&ph.k===`error`&&h.createElement(`div`,{className:`live-hls-msg is-error`,role:`alert`},`Não foi possível carregar este canal agora.`,h.createElement(`button`,{type:`button`,onClick:()=>{setPh({k:`loading`,n:0});setTick(v=>v+1)}},`Tentar de novo`))),
      h.createElement(`small`,null,
        fsMsg&&h.createElement(`span`,{role:`alert`},fsMsg,` `),
        `Transmissão ao vivo direto no player; use os controles do vídeo para pausar, mudar o volume ou abrir em tela cheia. `,
        !online&&h.createElement(`span`,{role:`alert`},`O aparelho está sem conexão.`))),
    h.createElement(`div`,{className:`search-field`},h.createElement(n,{}),h.createElement(`input`,{value:qText,onChange:ev=>setQ(ev.target.value),placeholder:`Buscar canal…`,'aria-label':`Buscar canal ao vivo`})),
    h.createElement(`div`,{className:`live-categories live-filters-minimal`,'aria-label':`Categorias de canais`},pills.map(cat=>h.createElement(`button`,{key:cat,className:active===cat?`is-active`:``,'aria-pressed':active===cat,onClick:()=>setPill(cat)},cat))),
    h.createElement(`p`,{className:`live-count`},shown.length,` `,shown.length===1?`canal disponível`:`canais disponíveis`),
    h.createElement(`div`,{className:`live-grid`},kids2),
    !shown.length&&h.createElement(`p`,{role:`status`},`Nenhum canal encontrado. Tente outro nome ou categoria.`));
}
export{y as LiveTV};
