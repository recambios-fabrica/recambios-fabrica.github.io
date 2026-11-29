/* ===== 45) Citaciones a reconocimiento médico ===== */
SHARED.push('medcites');
var CITE_TIPS='Es imprescindible llevar el DNI/NIE.\nPara la analítica de sangre hay que ir en ayunas de 4 horas como mínimo (se puede beber agua y tomar tu medicación).\nPara la analítica de orina te darán un kit para recoger la muestra.\nSi usas gafas o lentillas, llévalas puestas.\nSi estás de baja médica no te pueden hacer el reconocimiento.\nSé puntual. Si no puedes ir, avisa a prevención con 48 horas de antelación.';
function ctAll(){return (S.medcites||[]).filter(function(c){return c.active!==0;}).sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time));});}
function ctMine(){var u=me()||{};return ctAll().filter(function(c){return +c.eid===+u.id;});}
function ctNext(){var t=prToday();return ctMine().filter(function(c){return c.date>=t;});}
function ctPending(){return ctNext().filter(function(c){return !c.ack_at;});}
function ctWhen(c){var dias=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],d=new Date(c.date+'T12:00:00');return dias[d.getDay()]+' '+fDMY(c.date)+(c.time?' a las '+c.time:'');}
function ctCard(c,mgr){var e=byId(S.employees,c.eid)||{},past=c.date<prToday();
  return '<div class="row wrap" id="ct-'+c.id+'"><div><b>'+(mgr?'<span class="no-tr">'+esc(e.no||'')+' · '+esc(e.name||'')+'</span> <span>|</span> ':'')+'<span>'+ctWhen(c)+'</span></b><p class="no-tr">'+esc([c.place,c.address].filter(Boolean).join(' · '))+'</p>'+(c.provider?'<p class="muted no-tr">'+esc(c.provider)+'</p>':'')+
  (!mgr&&!past?'<p class="muted" style="white-space:pre-line">'+esc(c.tips||CITE_TIPS)+'</p>'+(c.ack_at?'':'<button class="primary" data-act="ctack" data-id="'+c.id+'">Me doy por enterado/a</button>'):'')+
  (mgr?'<div class="bk-btns"><button class="ghost" data-act="ctprint" data-id="'+c.id+'">🖨️ Carta</button><button class="ghost" data-act="ctoff" data-id="'+c.id+'">Anular</button></div>':'')+'</div>'+
  (c.ack_at?'<span class="chip chip-ok">Enterado/a</span>':past?'<span class="chip">Pasada</span>':'<span class="chip chip-wait">Sin confirmar</span>')+'</div>';}
function ctWorker(){var n=ctNext(),p=ctMine().filter(function(c){return c.date<prToday();});
  return '<h1>Mis citas médicas</h1><p class="muted">Citaciones para el reconocimiento médico (vigilancia de la salud). Confirma que te has enterado.</p>'+
  '<section class="card"><h2>Próximas</h2>'+(n.map(function(c){return ctCard(c,false);}).join('')||'<p class="muted">No tienes ninguna cita pendiente.</p>')+'</section>'+(p.length?'<section class="card"><h2>Anteriores</h2>'+p.map(function(c){return ctCard(c,false);}).join('')+'</section>':'');}
function ctMgr(){var l=ctAll(),t=prToday(),nx=l.filter(function(c){return c.date>=t;}),ps=l.filter(function(c){return c.date<t;}).reverse().slice(0,40);
  return '<div class="card-title-row"><div><h1>Citaciones a reconocimiento médico</h1><p class="muted">Avisa a cada trabajador de su cita: le llega al móvil con el día, la hora, el sitio y las indicaciones, y confirma que se ha enterado.</p></div><button class="primary" data-act="ctxls">⬇ Excel</button></div>'+
  '<section class="card"><details'+(S.ui.ctNew?' open':'')+'><summary data-act="ctnew"><b>➕ Nueva citación</b></summary><form data-a="ctsave">'+
  '<label>Nº de operario (uno o varios, separados por comas)</label><input name="nos" required placeholder="Ej. 3330, 3412">'+
  '<div class="grid two"><div><label>Día</label><input type="date" name="date" required min="'+t+'"></div><div><label>Hora (la primera persona)</label><input type="time" name="time" required></div></div>'+
  '<label>Minutos entre una persona y la siguiente (si son varias)</label><input type="number" name="step" min="0" max="120" value="0">'+
  '<div class="grid two"><div><label>Centro de reconocimiento</label><input name="place" required maxlength="120" value="'+esc(S.ui.ctPlace||'')+'" placeholder="Ej. RISK XXI Girona"></div><div><label>Dirección y población</label><input name="address" maxlength="160" value="'+esc(S.ui.ctAddr||'')+'"></div></div>'+
  '<label>Servicio de prevención</label><input name="provider" maxlength="120" value="'+esc(S.ui.ctProv||'')+'" placeholder="Ej. RISK XXI – Prl & Services">'+
  '<label>Indicaciones para el trabajador</label><textarea name="tips" rows="6" maxlength="2000">'+esc(CITE_TIPS)+'</textarea><button class="primary">Crear y avisar</button></form></details></section>'+
  '<section class="card"><h2>Próximas ('+nx.length+')</h2>'+(nx.map(function(c){return ctCard(c,true);}).join('')||'<p class="muted">No hay citas próximas.</p>')+'</section>'+
  (ps.length?'<section class="card"><h2>Anteriores</h2>'+ps.map(function(c){return ctCard(c,true);}).join('')+'</section>':'');}
function vCitas(){return prMgr()?ctMgr():ctWorker();}
VIEWS.citas=[vCitas,['employee','committee','sup','dir','hr']];
NAV_IC.citas='<path d="M4 5h16v15H4z"/><path d="M8 3v4M16 3v4M4 10h16M12 13v4M10 15h4"/>';
C.ctnew=function(){S.ui.ctNew=!S.ui.ctNew;stay();};
A.ctsave=function(f){var nos=String(f.nos||'').split(/[,;\s]+/).map(function(x){return x.trim();}).filter(Boolean),es=[],bad=[];
  nos.forEach(function(n){var e=S.employees.filter(function(x){return x.active!==0&&noNorm(x.no)===noNorm(n);})[0];if(e)es.push(e);else bad.push(n);});
  if(bad.length){flash('No encuentro estos nº de operario: '+bad.join(', '),'error');return stay();}
  if(!es.length||!f.date||!f.time||!String(f.place||'').trim()){flash('Indica nº de operario, día, hora y centro.','error');return stay();}
  var st=+f.step||0,hm=f.time.split(':'),m0=(+hm[0])*60+(+hm[1]);
  es.forEach(function(e,i){var m=m0+i*st,tm=('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2);
    S.medcites=(S.medcites||[]).concat([{id:nextId()+i,eid:+e.id,date:f.date,time:tm,place:f.place.trim(),address:String(f.address||'').trim(),provider:String(f.provider||'').trim(),tips:String(f.tips||'').trim(),created:nowStr(),by:(me()||{}).name||'',active:1}]);});
  S.ui.ctPlace=f.place.trim();S.ui.ctAddr=String(f.address||'').trim();S.ui.ctProv=String(f.provider||'').trim();S.ui.ctNew=false;
  flash(es.length>1?'Citaciones creadas para '+es.length+' personas. Les llegará el aviso.':'Citación creada. Le llegará el aviso.','success');stay();};
C.ctoff=function(b){var c=byId(S.medcites||[],+b.dataset.id);if(!c||!confirm('¿Anular esta citación?'))return;c.active=0;stay();};
C.ctack=function(b){rpc('p_cite_ack',{p_id:+b.dataset.id}).then(function(d){localPut('medcites',d);flash('Gracias. Recuerda las indicaciones.','success');stay();},prErr);};
C.ctxls=function(){prXls('citaciones-reconocimiento',[['Citaciones',ctAll().map(function(c){var e=byId(S.employees,c.eid)||{};return {'Nº de operario':e.no||'','Nombre':e.name||'','Día':c.date,'Hora':c.time,'Centro':c.place||'','Dirección':c.address||'','Servicio de prevención':c.provider||'','Enterado':c.ack_at?String(c.ack_at).replace('T',' '):'No'};})]]);};
C.ctprint=function(b){var c=byId(S.medcites||[],+b.dataset.id);if(!c)return;var e=byId(S.employees,c.eid)||{},w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para imprimir.','error');return stay();}
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Citación examen de salud</title><style>body{font-family:Arial,sans-serif;margin:36px;color:#111;font-size:14px}h1{font-size:18px;text-align:center}.b{border:1px solid #333;padding:12px;margin:14px 0}li{margin:4px 0}</style></head><body><img src="'+new URL('logo.png',location.href).href+'" style="height:44px">'+
    '<h1>CITACIÓN PARA EXAMEN DE SALUD LABORAL</h1><p>'+esc(coPlace())+', a '+fDMY(prToday())+'</p><p>Sr./Sra. <b>'+esc(e.name||'')+'</b> (nº de operario '+esc(e.no||'')+')</p>'+
    '<p>Le comunicamos la cita para su reconocimiento médico (vigilancia de la salud)'+(c.provider?' con <b>'+esc(c.provider)+'</b>':'')+':</p>'+
    '<div class="b"><b>Día:</b> '+ctWhen(c)+'<br><b>Centro:</b> '+esc(c.place||'')+(c.address?'<br><b>Dirección:</b> '+esc(c.address):'')+'</div>'+
    '<p><b>Indicaciones:</b></p><ul>'+String(c.tips||CITE_TIPS).split(/\n+/).filter(Boolean).map(function(l){return '<li>'+esc(l)+'</li>';}).join('')+'</ul>'+
    '<p style="margin-top:30px">Recibí: ___________________________ &nbsp; Fecha: ____________</p><script>window.print()<\/script></body></html>');w.document.close();};
/* aviso en Inicio y en el hub */
var _vInicioCt=VIEWS.inicio[0];VIEWS.inicio[0]=function(){var h=_vInicioCt(),r=role();if(r!=='employee'&&r!=='committee'&&r!=='sup'&&r!=='dir')return h;var c=ctPending()[0];if(!c)return h;
  var al='<a class="medical-alert" href="#" data-go="citas"><span>🩺</span><div><b>Tienes una cita para el reconocimiento médico</b><small>'+ctWhen(c)+' · <span class="no-tr">'+esc(c.place||'')+'</span></small></div><em>Ver →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
['citas'].forEach(function(k){var v=VIEWS[k];var f=v[0];v[0]=function(){return prBack()+f();};});

