/* ---------- datos ---------- */
var S;
function seed(){
  var t=today(),y=t.getFullYear(),m=t.getMonth();
  function per(off){var d=new Date(y,m+off,1);return d.getFullYear()+'-'+pad(d.getMonth()+1);}
  function day(off,dd){var d=new Date(y,m+off,1);return isoD(new Date(d.getFullYear(),d.getMonth(),Math.min(dd,monthEnd(d.getFullYear(),d.getMonth()))));}
  // nómina en curso: si hoy ya pasó el pago de este mes, la siguiente
  var off=t.getDate()>monthEnd(y,m)?1:0;
  var s={seq:100,session:null,ui:{view:'inicio',calMonth:per(0),calDate:isoD(t),payYear:y},flash:[],
   employees:[
    {id:1,no:'04821',name:'Empleado Demo',center:'Ordis · Nave 2',role:'employee',pin:'1234',category:'Categoría 11',start:(y-4)+'-03-15',active:1,phone:'',must:0},
    {id:2,no:'90001',name:'Administración RRHH',center:'Ordis',role:'hr',pin:'1234',category:'',start:'',active:1,phone:'',must:0},
    {id:3,no:'90002',name:'Comité de Empresa',center:'Ordis',role:'committee',pin:'1234',category:'',start:'',active:1,phone:'',must:0},
    {id:4,no:'05107',name:'Laura Martín (ficticia)',center:'Ordis · Nave 1',role:'employee',pin:'4826',category:'Categoría 9',start:'2019-03-04',active:1,phone:'',must:0},
    {id:5,no:'05233',name:'Jordi Puig (ficticio)',center:'Ordis · Expedición',role:'employee',pin:'7391',category:'Categoría 10',start:'2022-09-12',active:1,phone:'',must:0},
    {id:6,no:'05390',name:'Marta Ruiz (ficticia)',center:'Ordis · Nave 1',role:'employee',pin:'5182',category:'Categoría 8',start:'2024-02-01',active:1,phone:'',must:0,vexempt:'requested',vnote:'No tengo carnet: me trae mi compañera Laura Martín.',vreqAt:isoD(addDays(t,-1))+'T07:55'}],
   shifts:[],events:[],payroll:[],payslips:[],leaves:[],tickets:[],tmsgs:[],queries:[],posts:[],likes:[],comments:[],docs:[],trainings:[],medical:[],worklogs:[],fails:{},campaigns:[{id:61,title:'Reconocimientos médicos '+y,period:'del 1 al 15 de diciembre',deadline:day(0,28)>isoD(t)?day(0,28):day(1,5),details:'Acudir en ayunas. Lugar: enfermería de la Nave 1 (ejemplo).',active:1}],consents:[{id:1,cid:61,eid:4,decision:'acepto',at:isoD(addDays(t,-1))+'T08:42'}],vehicles:[{id:51,eid:4,kind:'Coche',brand:'Toyota',model:'Corolla',year:'2020',plate:'4821KLM',color:'Gris'},{id:52,eid:5,kind:'Moto',brand:'Yamaha',model:'NMAX',year:'2022',plate:'7310HBC',color:'Negro'}],signatures:[{eid:4,version:'2026-11',at:isoD(addDays(t,-3))+'T09:14'}]};
  [[0,'Mañana','06:00','14:00'],[1,'Mañana','06:00','14:00'],[2,'Mañana','06:00','14:00'],[3,'Mañana','06:00','14:00'],[4,'Mañana','06:00','14:00'],[5,'Libre','',''],[6,'Libre','','']].forEach(function(r){s.shifts.push({eid:1,weekday:r[0],name:r[1],start:r[2],end:r[3]});});
  s.shifts.push({eid:4,weekday:0,name:'Tarde',start:'14:00',end:'22:00'});
  s.events.push({id:1,date:day(0,8)>isoD(t)?day(0,8):day(1,8),title:'Festivo local (ejemplo)',desc:'Día de ejemplo para la demo.',type:'Festivo'});
  s.events.push({id:2,date:day(0,18),title:'Formación PRL (ejemplo)',desc:'Sala de formación, 10:00.',type:'Prevención'});
  s.events.push({id:3,date:day(1,22),title:'Cierre de fábrica (ejemplo)',desc:'',type:'Vacaciones empresa'});
  for(var k=-1;k<=1;k++){var p=per(off+k);var a=p.split('-');var yy=+a[0],mm=+a[1]-1;
    s.payroll.push({period:p,close:isoD(new Date(yy,mm,25)),pay:isoD(new Date(yy,mm,monthEnd(yy,mm))),note:k===0?'Fechas de ejemplo: RRHH las cambia cada mes desde su panel.':''});}
  for(var i=1;i<=Math.max(1,m);i++){s.payslips.push({id:i,eid:1,period:cap(MONTHS[i-1])+' '+y,file:'nomina_'+MONTHS[i-1]+'_'+y+'.pdf',created:nowStr()});}
  s.leaves.push({id:1,eid:1,kind:'Vacaciones',start:day(1,3),end:day(1,7),comment:'Viaje familiar',status:'Pendiente',created:nowStr()});
  s.leaves.push({id:2,eid:4,kind:'Asuntos propios',start:day(0,27),end:day(0,27),comment:'',status:'Pendiente',created:nowStr()});
  s.leaves.push({id:3,eid:1,kind:'Cita médica',start:day(-1,12),end:day(-1,12),comment:'',status:'Aprobada',created:nowStr()});
  s.tickets.push({id:1,eid:1,cat:'Nómina',subject:'Duda sobre el plus de nocturnidad',message:'¿En qué mes se aplica el plus de las noches de la semana pasada?',status:'En curso',created:nowStr(),updated:nowStr()});
  s.tmsgs.push({tid:1,sender:1,message:'¿En qué mes se aplica el plus de las noches de la semana pasada?',created:nowStr()});
  s.tmsgs.push({tid:1,sender:2,message:'Se incluirá en la nómina de este mes si se comunica antes del cierre. Lo revisamos y te confirmamos.',created:nowStr()});
  s.queries.push({id:1,eid:null,anon:1,subject:'Temperatura en la Nave 2',message:'En verano hace mucho calor por la tarde. ¿Se puede estudiar ventilación?',status:'En estudio',created:isoD(t),reply:''});
  var posts=[
   ['VISTA PREVIA · Próximamente: simulacro de emergencia','Está prevista la realización de un simulacro de emergencia para practicar cómo actuar y comprobar los procedimientos de evacuación y respuesta. La fecha, el horario, las instrucciones y los puntos de reunión se comunicarán por los canales internos cuando estén confirmados.','Seguridad'],
   ['García de Pou: innovación y soluciones para hostelería','García de Pou desarrolla y comercializa productos para hostelería y restauración, con líneas como servilletas, manteles, bolsas y cartonajes. Esta publicación interna resume información corporativa pública y sirve para acercar a la plantilla la actividad de la empresa.','Empresa'],
   ['EJEMPLO · Actividades y novedades de la plantilla','Aquí se podrán anunciar actividades internas, celebraciones, campañas solidarias y novedades de los distintos departamentos. La información definitiva se publicará cuando esté confirmada.','Personas']];
  posts.forEach(function(p,i){s.posts.push({id:i+1,role:'hr',title:p[0],body:p[1],category:p[2],created:nowStr(),published:1});});
  s.likes.push({pid:2,eid:4});
  s.comments.push({pid:2,eid:4,body:'¡Qué bien ver lo que hacemos en otras áreas!',created:nowStr()});
  s.docs.push({id:1,title:'VISTA PREVIA · 50% de descuento en compras de productos García de Pou',category:'Ventajas',file:'',description:'Se propone informar de un descuento para trabajadores. Antes de considerarlo vigente, RRHH debe confirmar procedimiento, productos incluidos, límites y vigencia.',link:'',published:1,created:nowStr()});
  s.docs.push({id:2,title:'EJEMPLO · Descuento en gimnasio',category:'Ventajas',file:'',description:'Ejemplo de ficha de ventaja: porcentaje de descuento, centros adheridos y fechas de validez. No es un acuerdo real.',link:'',published:1,created:nowStr()});
  s.docs.push({id:3,title:'Normas de seguridad en planta (ejemplo)',category:'Normativa',file:'normas_seguridad.pdf',description:'',link:'',published:1,created:isoD(t)});
  s.trainings.push({id:1,eid:1,title:'Prevención de riesgos laborales (ejemplo)',done:day(-2,10),expires:day(10,10),status:'Completada',notes:''});
  s.trainings.push({id:2,eid:1,title:'Carretillas elevadoras (ejemplo)',done:day(-6,3),expires:'',status:'Completada',notes:'Renovación cada 5 años'});
  s.medical.push({id:1,eid:1,type:'Certificado de aptitud laboral',review:day(-3,14),next:day(9,14),file:'aptitud.pdf'});
  for(var d=1;d<=40;d++){var dd=addDays(t,-d);var w=(dd.getDay()+6)%7;if(w<5)s.worklogs.push({eid:1,date:isoD(dd),min:480,ot:(d%9===0?60:0)});}
  return s;
}
/* ---------- almacenamiento: servidor seguro (Supabase) ----------
   Cada persona entra con su nº de empleado y PIN. El servidor solo le envía lo que le corresponde
   (sus datos + lo público); RRHH ve la gestión; el comité ve las consultas. Las reglas están en el servidor,
   no en esta página: aunque alguien manipule el navegador, no recibe datos ajenos. */
var SHARED=['employees','shifts','events','payroll','payslips','leaves','tickets','tmsgs','queries','posts','likes','comments','docs','trainings','medical','worklogs','signatures','vehicles','campaigns','consents','uhours','uhconf','treads','satreq','org'];
var LOCAL_KEY='gdp_portal_ui_v1',AUTH_LS='gdp_portal_auth_v1';
var CFG=window.PORTAL_CONFIG||{},URL0=String(CFG.url||'').replace(/\/$/,''),KEY=CFG.anonKey||'';
var MODE='loading',personal=false,readOnly=false,resetArmed=false,ASSETS=null;
var AUTH=null,known={},lastSeq=0,pending=0,pushQ=Promise.resolve(),pollT=null,lastFull=0,DIR=[];
var realFetch=window.fetch.bind(window);
function itemKey(x){if(!x||typeof x!=='object')return JSON.stringify(x);if(x.id!=null)return 'id:'+x.id;if(x.period)return 'p:'+x.period;
  if(x.pid!=null&&x.eid!=null&&x.body==null)return 'like:'+x.pid+':'+x.eid;if(x.cid!=null&&x.eid!=null)return 'c:'+x.cid+':'+x.eid;
  if(x.eid!=null&&x.version)return 's:'+x.eid+':'+x.version;if(x.eid!=null&&x.weekday!=null)return 'w:'+x.eid+':'+x.weekday;
  if(x.eid!=null&&x.date&&x.min!=null)return 'l:'+x.eid+':'+x.date;return 'j:'+JSON.stringify(x);}
function migrate(){SHARED.forEach(function(k){if(!S[k])S[k]=[];});if(!S.fails)S.fails={};if(!S.flash)S.flash=[];}
function emptyState(ui){S={session:null,ui:ui||{view:'inicio',calMonth:isoD(today()).slice(0,7),calDate:isoD(today()),payYear:today().getFullYear()},flash:[],fails:{}};SHARED.forEach(function(k){S[k]=[];});}
function loadLocalSession(){var ui=null,fails={};try{var r=JSON.parse(localStorage.getItem(LOCAL_KEY)||'null');if(r){ui=r.ui;fails=r.fails||{};}}catch(e){}emptyState(ui);S.fails=fails;S.ui.calMonth=isoD(today()).slice(0,7);S.ui.calDate=isoD(today());}
function loadAuth(){try{AUTH=JSON.parse(localStorage.getItem(AUTH_LS)||'null');}catch(e){AUTH=null;}}
function saveAuth(a){AUTH=a;try{if(a)localStorage.setItem(AUTH_LS,JSON.stringify(a));else localStorage.removeItem(AUTH_LS);}catch(e){}}
function emailOf(no){return String(no).replace(/[^0-9A-Za-z]/g,'').toLowerCase()+'@portal.gdp.local';}
function keepAuth(j){saveAuth({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||(Math.floor(Date.now()/1000)+(j.expires_in||3600))});}
function srvErr(j,status){var m=(j&&(j.message||j.msg||j.error_description||j.error))||('Error '+status);var e=new Error(m);e.status=status;e.code=j&&(j.code||j.error_code);return e;}
async function authPost(path,body){var r=await realFetch(URL0+'/auth/v1/'+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});var j=await r.json().catch(function(){return {};});if(!r.ok)throw srvErr(j,r.status);return j;}
var refreshing=null;
async function token(){
  if(!AUTH)throw srvErr({message:'Sin sesión'},401);
  if(AUTH.expires_at-60>Date.now()/1000)return AUTH.access_token;
  if(!refreshing)refreshing=authPost('token?grant_type=refresh_token',{refresh_token:AUTH.refresh_token}).then(keepAuth).finally(function(){refreshing=null;});
  await refreshing;return AUTH.access_token;
}
async function api(method,path,body,headers){
  var h={apikey:KEY,Authorization:'Bearer '+(AUTH?await token():KEY),'Content-Type':'application/json'};Object.assign(h,headers||{});
  var r=await realFetch(URL0+path,{method:method,headers:h,body:body==null?undefined:JSON.stringify(body)});
  var t=await r.text();var j=null;try{j=t?JSON.parse(t):null;}catch(e){}
  if(!r.ok){if(r.status===401&&AUTH)sessionLost();throw srvErr(j,r.status);}
  return j;
}
function rpc(name,args){return api('POST','/rest/v1/rpc/'+name,args||{});}
function sessionLost(){saveAuth(null);if(S&&S.session){var ui=S.ui;emptyState(ui);flash('Tu sesión ha caducado. Vuelve a entrar.','error');MODE='shared';render();}}

function rowsToState(lists){
  (lists||SHARED).forEach(function(L){var m=known[L]||new Map(),arr=[];m.forEach(function(j){try{arr.push(JSON.parse(j));}catch(e){}});
    if(L==='employees'&&role()!=='hr'){var have={};arr.forEach(function(x){have[x.id]=1;});DIR.forEach(function(d){if(!have[d.id])arr.push(Object.assign({_dir:1,center:'',category:'',start:'',phone:''},d));});}
    S[L]=arr;});
}
function applyRows(rows){var touched={};rows.forEach(function(r){if(!known[r.list])known[r.list]=new Map();var m=known[r.list];if(r.deleted)m.delete(r.k);else m.set(r.k,JSON.stringify(r.data));if(r.seq>lastSeq)lastSeq=r.seq;touched[r.list]=1;});return Object.keys(touched);}
async function fetchSince(seq){var all=[];for(;;){var rows=await api('GET','/rest/v1/p_items?select=list,k,data,deleted,seq&seq=gt.'+seq+'&order=seq.asc&limit=1000');all=all.concat(rows||[]);if(!rows||rows.length<1000)break;seq=rows[rows.length-1].seq;}return all;}
async function fullLoad(){
  var rows=await fetchSince(0);known={};lastSeq=0;applyRows(rows);
  if(role()!=='hr'){try{DIR=await rpc('p_directory')||[];}catch(e){DIR=[];}}else DIR=[];
  rowsToState();lastFull=Date.now();
}
async function startSession(){
  var m=await rpc('p_me');if(!m)throw new Error('Tu cuenta no está activa. Habla con RRHH.');
  S.session={eid:m.eid,role:m.role,realRole:m.role,sup:m.sup||[],dir:m.dir||[],prl:!!m.prl,adm:!!m.adm,admOn:!!m.adm_on,must:false};(function(){var ch=modeChoices();if(ch.length>1){var md=S.ui.cmode;if(ch.indexOf(md)>=0){S.session.role=md;S.session.mode=md;}else{S.session.role=ch[0];S.session.mode=null;}}else{S.session.mode=ch[0];}})();
  await fullLoad();
  var u=me();S.session.must=!!(u&&u.must);MODE='shared';
  clearInterval(pollT);pollT=setInterval(poll,8000);rtStart();
}
// Tiempo real: el servidor avisa «hay cambios» (sin datos) y la página los pide al momento con su sesión.
var RT=null,rtHb=null,rtRef=0,rtWait=1000,rtT=null;
function rtKick(){clearTimeout(rtT);rtT=setTimeout(function(){if(pending>0){rtKick();return;}poll();},250);}
function rtStart(){
  if(RT||!URL0||!KEY||!window.WebSocket)return;
  try{RT=new WebSocket(URL0.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(KEY)+'&vsn=1.0.0');}catch(e){RT=null;return;}
  var ws=RT;
  ws.onopen=function(){rtWait=1000;
    ws.send(JSON.stringify({topic:'realtime:portal-cambios',event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:String(++rtRef)}));
    clearInterval(rtHb);rtHb=setInterval(function(){try{ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++rtRef)}));}catch(e){}},25000);
    rtKick();};
  ws.onmessage=function(m){try{var j=JSON.parse(m.data);if(j.event==='broadcast')rtKick();}catch(e){}};
  ws.onclose=function(){clearInterval(rtHb);if(RT===ws)RT=null;setTimeout(rtStart,rtWait);rtWait=Math.min(rtWait*2,30000);};
  ws.onerror=function(){try{ws.close();}catch(e){}};
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&S&&S.session){if(!RT)rtStart();rtKick();}});
window.addEventListener('online',function(){if(S&&S.session){if(!RT)rtStart();rtKick();}});
async function poll(){
  if(!S.session||pending>0||document.hidden)return;
  try{
    if(Date.now()-lastFull>10*60000){await fullLoad();remoteRender();return;}
    var rows=await fetchSince(lastSeq);if(!rows.length||pending>0)return;
    var t=applyRows(rows);rowsToState(t);
    var u=me();if(u&&!u.must&&S.session.must)S.session.must=false;
    remoteRender();
  }catch(e){}
}
function save(){
  try{localStorage.setItem(LOCAL_KEY,JSON.stringify({ui:S.ui,fails:S.fails}));}catch(e){}
  if(MODE!=='shared'||!S.session)return;
  SHARED.forEach(function(L){
    var kn=known[L]||(known[L]=new Map()),cur=new Map();
    (S[L]||[]).forEach(function(x){if(x&&x._dir)return;cur.set(itemKey(x),x);});
    cur.forEach(function(x,k){var j=JSON.stringify(x);if(kn.get(k)!==j){kn.set(k,j);push(L,k,x,false);}});
    Array.from(kn.keys()).forEach(function(k){if(!cur.has(k)){var old=JSON.parse(kn.get(k));kn.delete(k);push(L,k,old,true);}});
  });
}
function push(L,k,data,del){
  pending++;
  pushQ=pushQ.then(function(){return api('POST','/rest/v1/p_items?on_conflict=list,k',[{list:L,k:k,data:data,deleted:!!del}],{Prefer:'resolution=merge-duplicates,return=minimal'});})
  .then(function(){pending--;},function(e){pending--;
    flash('No se ha podido guardar: '+(e.message||'error')+'. Se recargan los datos.','error');
    fullLoad().then(function(){render(false);},function(){render(false);});
  });
}
function remoteRender(){if(busyTyping()||document.querySelector('.demo-modal')){pendingRemote=true;return;}pendingRemote=false;var y=window.scrollY;render(false);window.scrollTo(0,y);}
var pendingRemote=false;
function busyTyping(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='file'&&a.closest('form');}
document.addEventListener('focusout',function(){setTimeout(function(){if(pendingRemote&&!busyTyping())remoteRender();},0);});
function nextId(){return Math.floor(Date.now()/1000)%1000000000*1000+Math.floor(Math.random()*1000);}
function boot(){
  loadLocalSession();loadAuth();
  if(!URL0||!KEY){MODE='offline';return render();}
  MODE='loading';render();
  if(AUTH){startSession().then(startView,function(e){if(AUTH)saveAuth(null);S.session=null;MODE='shared';render();});return;}
  rpc('p_needs_setup').then(function(need){MODE=need?'setup':'shared';render();},function(){MODE='offline';render();});
}
function startView(){var hv=location.hash.slice(1);if(S.session&&VIEWS[hv])S.ui.view=hv;if(S.session&&S.session.must)S.ui.view='misdatos';render();}
function goPersonal(){}
// Archivos privados: /_blob/<carpeta>/<archivo> se pide al almacén con la sesión de la persona.
async function storageGet(path){var r=await realFetch(URL0+'/storage/v1/object/portal/'+path.split('/').map(encodeURIComponent).join('/'),{headers:{apikey:KEY,Authorization:'Bearer '+await token()}});if(!r.ok)throw new Error('No se puede abrir el archivo');return r.blob();}
async function storagePut(folder,blob,ext){
  var path=folder+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+(ext||'');
  var r=await realFetch(URL0+'/storage/v1/object/portal/'+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+await token(),'Content-Type':blob.type||'application/octet-stream'},body:blob});
  if(!r.ok){var j=await r.json().catch(function(){return {};});throw srvErr(j,r.status);}
  return path;
}
window.fetch=function(input,init){var u=typeof input==='string'?input:(input&&input.url)||'';var m=/^\/_blob\/(.+)$/.exec(u);
  if(m)return storageGet(decodeURIComponent(m[1])).then(function(b){return new Response(b,{status:200});},function(){return new Response('',{status:404});});
  return realFetch(input,init);};
function flash(msg,cat){S.flash.push([cat||'success',msg]);}
function me(){return S.session?byId(S.employees,S.session.eid):null;}
function role(){return S.session&&S.session.role;}
function audit(){/* en la demo no se guarda auditoría */}

