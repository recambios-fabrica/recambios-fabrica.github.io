/* ===== 51) Traducción: mensajes con RR. HH. (si el trabajador lo acepta) e idiomas del portal guardados en el servidor ===== */
var TR_NAMES={es:'castellano',ca:'catalán',en:'inglés',ro:'rumano',fr:'francés',pt:'portugués',de:'alemán',it:'italiano',pl:'polaco',zh:'chino',tl:'filipino',ar:'árabe',cs:'checo',hu:'húngaro',wo:'wolof',uk:'ucraniano',ru:'ruso',bg:'búlgaro',nl:'neerlandés'};
var TR_REMOTE=['ro','fr','pt','de','it','pl','zh','tl','ar'];
[['pt','Português'],['pl','Polski'],['zh','中文']].forEach(function(x){if(!LANGS.some(function(l){return l[0]===x[0];}))LANGS.push(x);});
function trFn(body){return (AUTH?token():Promise.resolve(KEY)).then(function(tk){return realFetch(URL0+'/functions/v1/traducir',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok){var e=new Error(j.error||('error '+r.status));e.status=r.status;e.wait=j.wait||0;throw e;}return j;});});}

/* --- consentimiento del trabajador --- */
function trConsent(eid){var last=null;(S.consents||[]).forEach(function(c){if(c.cid==='trad'&&+c.eid===+eid&&(!last||String(c.at)>=String(last.at)))last=c;});return !!(last&&last.decision==='acepto');}
C.trset=function(b){var u=me();if(!u)return;var on=b.dataset.v==='1';S.consents.push({id:nextId(),cid:'trad',eid:u.id,decision:on?'acepto':'retiro',at:nowStr()});
  flash(on?'Traducción automática activada. RR. HH. leerá tus mensajes traducidos y tú verás sus respuestas en el idioma del portal.':'Traducción automática desactivada. Tus mensajes ya no se enviarán a traducir.','success');stay();};
function trCard(){var u=me();if(!u)return '';var on=trConsent(u.id);
  return '<section class="card tr-card"><h2>🌐 Traducción automática de mensajes</h2>'+
    '<p>Si la activas, puedes escribir a RR. HH. en tu idioma: ellos leerán tus mensajes traducidos y tú verás sus respuestas en el idioma del portal. Siempre podréis ver el mensaje original.</p>'+
    '<p class="muted">Para traducirlos, el texto de tus mensajes con RR. HH. se envía a Groq, una empresa de inteligencia artificial de Estados Unidos. No se guarda allí ni se usa para nada más. Es voluntario y puedes desactivarlo cuando quieras.</p>'+
    (on?'<p class="tr-state on">✅ Activada</p><button class="ghost" data-act="trset" data-v="0">Desactivar la traducción</button>':'<p class="tr-state">Desactivada</p><button class="primary" data-act="trset" data-v="1">Activar la traducción</button>')+'</section>';}
var _vMisTr=VIEWS.misdatos[0];VIEWS.misdatos[0]=function(){var h=_vMisTr.apply(this,arguments),r=role();if(r!=='employee'&&r!=='committee')return h;
  var k=h.lastIndexOf('</section>');return k>=0?h.slice(0,k+10)+trCard()+h.slice(k+10):h+trCard();};

/* --- traducción de mensajes --- */
var TRC={},TRFAIL={},TRQ=[],TRQT=null,TRBUSY=false,TRERR=0;
(function(){try{TRC=JSON.parse(localStorage.getItem('gdp_trc_v1')||'{}')||{};}catch(e){TRC={};}})();
function trKey(txt){return LANG+'|'+txt;}
function trSaveC(){try{var ks=Object.keys(TRC);if(ks.length>400){ks.slice(0,ks.length-400).forEach(function(k){delete TRC[k];});}localStorage.setItem('gdp_trc_v1',JSON.stringify(TRC));}catch(e){}}
function trQueue(txt){var k=trKey(txt);if(TRC[k]||TRFAIL[k]||TRQ.indexOf(txt)>=0)return;TRQ.push(txt);clearTimeout(TRQT);TRQT=setTimeout(trRun,300);}
function trRun(){if(TRBUSY||!TRQ.length)return;if(TRERR&&Date.now()<TRERR)return;var lang=LANG,batch=TRQ.splice(0,20);TRBUSY=true;
  trFn({mode:'msg',to:lang,texts:batch}).then(function(j){batch.forEach(function(t,i){TRC[lang+'|'+t]={t:(j.t||[])[i]||t,s:(j.src||[])[i]||''};});trSaveC();},
    function(e){TRERR=Date.now()+60000;batch.forEach(function(t){TRFAIL[lang+'|'+t]=1;});})
  .then(function(){TRBUSY=false;if(S.ui.view==='tickets')stay();if(TRQ.length)trRun();});}
function trSame(src,lang){src=String(src||'').slice(0,2);return !src||src===lang;}
function trMsgHtml(m,t){var u=me(),txt=String(m.message||'');
  if(!u||!t||m.sender===u.id||!txt.trim()||!trConsent(t.eid))return nl2br(txt);
  var c=TRC[trKey(txt)];if(!c&&TRFAIL[trKey(txt)])return nl2br(txt);
  if(!c){trQueue(txt);return nl2br(txt)+'<div class="tr-note">'+esc(trText('🌐 Traduciendo…'))+'</div>';}
  if(c.err||trSame(c.s,LANG)||c.t===txt)return nl2br(txt);
  var id='t'+(m.id||'')+'_'+(m.created||''),orig=S.ui.trOrig&&S.ui.trOrig[id];
  var sc=String(c.s).slice(0,2),nat=(LANGS.filter(function(l){return l[0]===sc;})[0]||[sc,sc.toUpperCase()])[1];
  return (orig?nl2br(txt):nl2br(c.t))+'<div class="tr-note"><span>'+esc(trText(orig?'🌐 Mensaje original.':'🌐 Traducido automáticamente.'))+'</span> <span>'+esc(trText('Original en'))+'</span> <span class="no-tr">'+esc(nat)+'</span> · <a href="#" data-act="trorig" data-id="'+esc(id)+'">'+esc(trText(orig?'Ver traducción':'Ver original'))+'</a></div>';}
C.trorig=function(b){S.ui.trOrig=S.ui.trOrig||{};var id=b.dataset.id;S.ui.trOrig[id]=!S.ui.trOrig[id];stay();};
var _vTkTr=VIEWS.tickets[0];VIEWS.tickets[0]=function(){var h=_vTkTr.apply(this,arguments),t=typeof S.ui.tOpen==='number'?byId(S.tickets,S.ui.tOpen):null,u=me();
  if(t&&trConsent(t.eid)){var i=h.indexOf('<div class="chat-body">');if(i>=0)h=h.slice(0,i)+'<div class="tr-bar"><span>🌐 Traducción automática activada.</span> <span>Cada uno ve los mensajes en su idioma.</span></div>'+h.slice(i);}
  else if(u&&role()!=='hr'&&LANG!=='es'&&LANG!=='ca'&&!trConsent(u.id)&&(S.ui.tOpen==='new'||t)){var j=h.indexOf('<div class="chat-body">');if(j<0)j=h.indexOf('<form data-a="ticket"');
    if(j>=0)h=h.slice(0,j)+'<div class="tr-bar"><span>🌐 ¿Prefieres escribir en tu idioma?</span> <a href="#" data-go="misdatos">Activa la traducción automática en «Mis datos».</a></div>'+h.slice(j);}
  return h;};

/* --- idiomas del portal guardados en el servidor (los traduce RR. HH. desde «Idiomas») --- */
var TR_IDX=null;
function trPubUrl(f){return URL0+'/storage/v1/object/public/i18n/'+f+'?v='+Date.now();}
function trLoadIndex(){if(!URL0)return Promise.resolve(null);return realFetch(trPubUrl('index.json')).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(j){
  TR_IDX=j||{langs:{}};Object.keys(TR_IDX.langs||{}).forEach(function(c){if((TR_IDX.langs[c]||{}).ready&&LANG_READY.indexOf(c)<0)LANG_READY.push(c);});return TR_IDX;});}
function i18nFetch(code){
  if(['ro','fr','pt','de','it','pl','zh','tl','ar'].indexOf(code)<0)return fetch('i18n-'+code+'.json?v='+LANG_V).then(function(r){if(!r.ok)throw new Error('lang');return r.json();});
  return realFetch(trPubUrl(code+'.json')).then(function(r){if(!r.ok)throw new Error('lang');return r.json();}).then(function(j){var mp=j.map||{};
    return {t:I18N_KEYS.map(function(k){return mp[k[0]]||'';}),M:j.M||ES_M,m:j.m||ES_m,D:j.D||ES_D};});}
(function(){var want=null;try{want=localStorage.getItem('portal_lang');}catch(e){}
  trLoadIndex().then(function(){if(want&&TR_REMOTE.indexOf(want)>=0&&LANG_READY.indexOf(want)>=0&&LANG!==want)setLang(want,false);else if(S&&S.session)render(false);});})();

/* --- pantalla «Idiomas» para RR. HH. --- */
var TRJ={code:null,done:0,total:0,msg:'',stop:false};
function trUploadJson(name,obj){return token().then(function(tk){return realFetch(URL0+'/storage/v1/object/i18n/'+name,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+tk,'Content-Type':'application/json','x-upsert':'true','cache-control':'no-cache'},body:JSON.stringify(obj)});})
  .then(function(r){if(!r.ok)return r.text().then(function(t){throw new Error('No se ha podido guardar ('+r.status+'): '+t.slice(0,120));});});}
function trSleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
async function trTranslateLang(code){
  TRJ={code:code,done:0,total:0,msg:'Preparando…',stop:false};stay();
  var cur={map:{},M:null,m:null,D:null};try{var r=await realFetch(trPubUrl(code+'.json'));if(r.ok)cur=await r.json();}catch(e){}
  cur.map=cur.map||{};
  var need=I18N_KEYS.map(function(k){return k[0];}).filter(function(k){return !cur.map[k];});
  var extra=!cur.M||!cur.m||!cur.D;
  TRJ.total=need.length+(extra?1:0);TRJ.msg='';stay();
  async function call(texts){for(var a=0;a<8;a++){if(TRJ.stop)throw new Error('stop');try{return (await trFn({mode:'ui',to:code,texts:texts})).t;}catch(e){
      if(e.status===429||e.status===502){var w=Math.max(15,Math.min(90,+e.wait||20));TRJ.msg='La IA pide esperar un momento ('+w+' s)…';stay();await trSleep(w*1000);TRJ.msg='';stay();continue;}throw e;}}throw new Error('La IA no responde. Inténtalo más tarde.');}
  if(extra){var mm=await call(ES_M.map(cap).concat(ES_m).concat(ES_D.map(cap)));cur.M=mm.slice(0,12).map(function(x){return String(x).toLowerCase();});cur.m=mm.slice(12,24).map(function(x){return String(x).toLowerCase();});cur.D=mm.slice(24,31).map(function(x){return String(x).toLowerCase();});TRJ.done++;}
  var i=0,since=0;
  while(i<need.length){var batch=[],len=0;while(i<need.length&&batch.length<25&&len+need[i].length<4000){batch.push(need[i]);len+=need[i].length;i++;}
    var t=await call(batch);batch.forEach(function(k,x){if(t[x])cur.map[k]=t[x];});TRJ.done+=batch.length;since+=batch.length;stay();
    if(since>=400){await trUploadJson(code+'.json',cur);since=0;}}
  await trUploadJson(code+'.json',cur);
  var idx=await trLoadIndex();idx=idx||{langs:{}};idx.langs=idx.langs||{};var n=I18N_KEYS.filter(function(k){return cur.map[k[0]];}).length;
  idx.langs[code]={ready:true,pct:Math.round(n/I18N_KEYS.length*100),at:nowStr()};await trUploadJson('index.json',idx);
  if(LANG_READY.indexOf(code)<0)LANG_READY.push(code);
}
C.trlang=function(b){if(TRJ.code&&!TRJ.end){flash('Ya se está traduciendo un idioma. Espera a que termine.','error');return stay();}var code=b.dataset.c;
  trTranslateLang(code).then(function(){TRJ.end=true;flash('Listo: el portal ya está disponible en '+(TR_NAMES[code]||code)+'. Se elige en el selector de idioma de arriba.','success');stay();},
    function(e){TRJ.end=true;if(e.message!=='stop')flash('Se ha parado la traducción: '+e.message+'. Lo ya traducido está guardado; vuelve a pulsar para seguir.','error');stay();});};
C.trstop=function(){TRJ.stop=true;stay();};
function vIdiomas(){if(role()!=='hr')return '';var L=(TR_IDX&&TR_IDX.langs)||{};
  var rows=TR_REMOTE.map(function(c){var x=L[c]||{},run=TRJ.code===c&&!TRJ.end,nm=(LANGS.filter(function(l){return l[0]===c;})[0]||[c,c])[1];
    var st=run?'<b>Traduciendo… '+TRJ.done+' / '+TRJ.total+'</b><span class="rp-bar"><i style="width:'+(TRJ.total?Math.round(TRJ.done/TRJ.total*100):0)+'%;background:#2f7de1"></i></span>'+(TRJ.msg?'<br><small class="muted">'+esc(TRJ.msg)+'</small>':''):
      x.ready?(x.pct>=100?'✅ Disponible':'<span>✅ Disponible.</span> <span>'+x.pct+' % traducido</span>'):'<span class="muted">Sin traducir</span>';
    var btn=run?'<button class="ghost" data-act="trstop">Parar</button>':'<button class="'+(x.ready?'ghost':'primary')+'" data-act="trlang" data-c="'+c+'">'+(x.ready?(x.pct>=100?'Repasar':'Traducir lo que falta'):'Traducir')+'</button>';
    return '<tr><td class="no-tr"><b>'+esc(nm)+'</b></td><td>'+esc(cap(TR_NAMES[c]||c))+'</td><td>'+st+'</td><td>'+btn+'</td></tr>';}).join('');
  return '<div class="card-title-row"><div><h1>Idiomas del portal</h1><p class="muted">El castellano, el catalán y el inglés vienen incluidos. Los demás idiomas los traduce la IA del portal y quedan guardados para todo el personal.</p></div></div>'+
    '<section class="card"><div class="table-wrap"><table class="vac-table rp-table"><thead><tr><th>Idioma</th><th></th><th>Estado</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="muted rp-note">Cada idioma tarda unos minutos. Deja esta página abierta mientras traduce; si se para, lo ya traducido queda guardado y al pulsar otra vez sigue donde lo dejó. Cuando se añadan textos nuevos al portal, pulsa «Traducir lo que falta». Los textos de la interfaz no contienen datos personales.</p></section>';}
VIEWS.idiomas=[vIdiomas,['hr']];
NAV_IC.idiomas='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>';
var _layoutTr=layout;layout=function(c){var h=_layoutTr(c);if(role()!=='hr')return h;return h.replace(/(<a href="#" data-go="empleados"[^>]*>)/g,'<a href="#" data-go="idiomas">'+navIc('idiomas')+'Idiomas</a>$1');};

boot();
})();
