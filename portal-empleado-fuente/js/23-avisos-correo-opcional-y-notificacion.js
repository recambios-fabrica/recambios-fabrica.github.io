/* ===== 31) Avisos: correo opcional y notificación en el móvil (en «Mis datos») ===== */
function ntLoad(){S._nt={loading:true};rpc('p_notify_get',{}).then(function(r){S._nt=r||{};if(S.ui.view==='misdatos')remoteRender();},function(e){S._nt={err:(e&&e.message)||'error'};if(S.ui.view==='misdatos')remoteRender();});}
function pushSupported(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;}
function isIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function isStandalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}
function pushCheck(){if(!pushSupported()){S._push='nosup';return;}if(Notification.permission==='denied'){S._push='denied';return;}
  navigator.serviceWorker.getRegistration('./').then(function(reg){return reg?reg.pushManager.getSubscription():null;}).then(function(sub){var v=sub?'on':'off';if(S._push!==v){S._push=v;if(S.ui.view==='misdatos')remoteRender();}},function(){S._push='off';});}
function b64u(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function ntCard(){if(!S._nt)ntLoad();if(S._push==null){S._push='?';pushCheck();}var n=S._nt||{},ps=S._push;
  var ios=isIOS()&&!isStandalone();
  var pushTxt=ps==='on'?'<p class="nt-ok">✅ Los avisos están activados en este dispositivo.</p><div class="bk-btns"><button data-act="pushtest">Enviarme un aviso de prueba</button> <button class="ghost" data-act="pushoff">Desactivar en este dispositivo</button></div>':
    ps==='denied'?'<p class="muted">Has bloqueado los avisos del portal en este navegador. Para activarlos, cambia el permiso de notificaciones en los ajustes del navegador.</p>':
    (ps==='nosup'||ios)?'<p class="muted">'+(ios?'En iPhone, primero añade el portal a la pantalla de inicio (botón Compartir → «Añadir a pantalla de inicio») y ábrelo desde ese icono. Después vuelve aquí para activar los avisos.':'Este navegador no permite avisos. Prueba con Chrome, Edge o Safari actualizados.')+'</p>':
    '<p class="muted">Te llegará un aviso, como el de una app, cuando te aprueben o rechacen una ausencia o un sábado, cuando RR. HH. responda a tu ticket o cuando tengas una nómina nueva.</p><div class="bk-btns"><button class="primary" data-act="pushon">🔔 Activar avisos en este dispositivo</button></div>';
  var em=n.loading?'<p class="muted">Cargando…</p>':n.err?'<p class="muted">Los avisos por correo todavía no están activados en el servidor.</p>':
    '<form data-a="ntmail" class="nt-form"><label for="ntem">Correo electrónico (opcional)</label><input id="ntem" name="email" type="email" autocomplete="email" placeholder="nombre@ejemplo.com" value="'+esc(n.email||'')+'">'+
    '<label class="nt-chk"><input type="checkbox" name="on" value="1"'+(n.email_on?' checked':'')+'> Quiero recibir los avisos también por correo</label><button class="primary">Guardar</button></form>'+
    '<p class="muted" style="font-size:12px;margin-top:8px">Tu correo solo se usa para estos avisos y no lo ve nadie más. Puedes borrarlo cuando quieras dejando la casilla vacía.</p>';
  return '<section class="card nt-card"><h2>🔔 Avisos</h2><h3 class="nt-sub">En el móvil o el ordenador</h3>'+pushTxt+'<h3 class="nt-sub">Por correo</h3>'+em+'</section>';}
A.ntmail=function(f,form){var em=String(f.email||'').trim(),on=!!f.on;if(on&&!em){flash('Escribe tu correo para poder recibir avisos por correo.','error');return stay();}
  rpc('p_notify_set',{p_email:em,p_on:on,p_lang:LANG}).then(function(){S._nt={email:em.toLowerCase(),email_on:on&&!!em};flash(on&&em?'Guardado: te avisaremos también por correo.':'Guardado.','success');stay();},function(e){flash('No se ha podido guardar: '+((e&&e.message)||e),'error');stay();});};
C.pushon=function(b){b.disabled=true;(async function(){
  var perm=await Notification.requestPermission();if(perm!=='granted'){S._push=perm==='denied'?'denied':'off';throw new Error(perm==='denied'?'Has bloqueado los avisos':'No has dado permiso');}
  var reg=await navigator.serviceWorker.register('sw.js',{scope:'./'});await navigator.serviceWorker.ready;
  var kr=await realFetch(URL0+'/functions/v1/avisos?vapid=1',{headers:{apikey:KEY}});var key=(await kr.json()).key;if(!key)throw new Error('servidor');
  var sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)});
  await rpc('p_push_add',{p_sub:sub.toJSON(),p_lang:LANG});S._push='on';})().then(function(){flash('Avisos activados en este dispositivo.','success');stay();},function(e){b.disabled=false;flash('No se han podido activar los avisos: '+((e&&e.message)||e),'error');stay();});};
C.pushoff=function(b){b.disabled=true;navigator.serviceWorker.getRegistration('./').then(function(reg){return reg?reg.pushManager.getSubscription():null;}).then(function(sub){if(!sub)return;var ep=sub.endpoint;return sub.unsubscribe().then(function(){return rpc('p_push_del',{p_endpoint:ep});});}).then(function(){S._push='off';flash('Avisos desactivados en este dispositivo.','success');stay();},function(e){b.disabled=false;flash('Error: '+((e&&e.message)||e),'error');stay();});};
C.pushtest=function(b){b.disabled=true;rpc('p_notify_test',{}).then(function(){flash('Aviso de prueba enviado: llegará en menos de un minuto.','success');stay();},function(e){b.disabled=false;flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
var _vMis0=vMisDatos;vMisDatos=function(){return _vMis0()+ntCard();};VIEWS.misdatos[0]=vMisDatos;

