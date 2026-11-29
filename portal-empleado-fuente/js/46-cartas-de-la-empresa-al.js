/* ===== 47) Cartas de la empresa al trabajador: amonestaciones con «Recibí notificación» ===== */
SHARED.push('letters');
var LT_FALTA=['leve','grave','muy grave'];
var LT_SAN=['Amonestación por escrito','Suspensión de empleo y sueldo'];
function ltSent(x){return !x.status||x.status==='sent';}
function ltAll(){return (S.letters||[]).filter(function(x){return x.active!==0&&ltSent(x);}).sort(function(a,b){return String(b.date+b.created).localeCompare(String(a.date+a.created));});}
function ltMine(){var u=me()||{};return ltAll().filter(function(x){return +x.eid===+u.id&&x.eid!=null;});}
function ltDraftsAll(){return (S.letters||[]).filter(function(x){return x.active!==0&&x.status==='draft';});}
function ltPending(){return ltMine().filter(function(x){return !x.ack_at;});}
function ltFecha(d){var m=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],p=String(d||'').split('-');return p.length===3?(+p[2])+' de '+m[+p[1]-1]+' de '+p[0]:'';}
function ltSan(x){return x.sanc==='Suspensión de empleo y sueldo'?'suspensión de empleo y sueldo de '+(x.days||'')+' día'+(+x.days===1?'':'s')+(x.from?' (del '+fDMY(x.from)+(x.to?' al '+fDMY(x.to):'')+')':''):'amonestación por escrito';}
function ltBody(x,e){var art='artículo '+esc(x.art||'')+(x.ap?', apartado '+esc(x.ap):'');
  return '<p style="text-align:right">'+esc(coName())+'<br>'+esc(coCif())+'<br>'+esc(coAddr1())+'<br>'+esc(coAddr2())+'</p><p>'+esc(coPlace())+', a '+ltFecha(x.date)+'</p><p><b>Sr./Sra. '+esc(e.name||x.name||'')+'</b> (nº de operario '+esc(e.no||x.no||'')+'),</p>'+
  '<p>Con el fin de dejar constancia, se efectúa la presente '+(x.sanc==='Suspensión de empleo y sueldo'?'comunicación de sanción':'amonestación')+' por escrito por su incumplimiento laboral de la norma recogida en el <b>'+art+'</b>, del '+esc(x.conv||'')+', tipificada como <b>falta '+esc(x.falta||'')+'</b>.</p>'+
  '<p><b>HECHOS:</b></p><div style="white-space:pre-line">'+esc(x.facts||'')+'</div>'+(x.quote?'<p><b>'+art.charAt(0).toUpperCase()+art.slice(1)+':</b></p><p><i>«'+esc(x.quote)+'»</i></p>':'')+(x.reason?'<div style="white-space:pre-line">'+esc(x.reason)+'</div>':'')+
  '<p>Por todo lo expuesto, y de acuerdo con lo establecido en el '+art+', del '+esc(x.conv||'')+', la empresa procede a <b>sancionarle mediante '+esc(ltSan(x))+'</b>, advirtiéndole expresamente de que, en caso de reincidencia o de repetirse este tipo de conducta, podrán adoptarse medidas disciplinarias de mayor gravedad, conforme a lo establecido en el convenio colectivo.</p>'+
  (x.prl?'<p>Asimismo, la empresa le recuerda la obligación de respetar y mantener en todo momento las protecciones y dispositivos de seguridad de la maquinaria, así como de cumplir estrictamente las normas de prevención de riesgos laborales.</p>':'')+(x.extra?'<div style="white-space:pre-line">'+esc(x.extra)+'</div>':'');}
function ltAckTxt(x,e){return x.ack_at?'Recibí notificación. Firmado electrónicamente por '+(e.name||x.name||'')+' · Nº de operario '+(e.no||x.no||'')+' · '+fDMY(String(x.ack_at).slice(0,10))+' a las '+String(x.ack_at).slice(11,16)+(x.ack_hash?' · Código '+String(x.ack_hash).slice(0,16):''):'';}
function ltForm(x,act,btn){var emps=S.employees.filter(function(e){return e.active!==0&&(!e.role||isStaffRole(e.role));}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});
  return '<form data-a="'+act+'"'+(x.id?' data-id="'+x.id+'"':'')+'>'+
  '<div class="grid two"><div><label>Trabajador/a</label><select name="eid" required><option value="">Elige…</option>'+emps.map(function(e){return '<option value="'+e.id+'"'+(+(x.target||x.eid)===+e.id?' selected':'')+'>'+esc(e.no)+' · '+esc(e.name)+'</option>';}).join('')+'</select></div><div><label>Fecha de la carta</label><input type="date" name="date" value="'+esc(x.date||prToday())+'" required></div></div>'+
  '<label>Convenio colectivo</label><input name="conv" required maxlength="120" value="'+esc(x.conv||S.ui.ltConv||'Convenio Colectivo de Artes Gráficas')+'">'+
  '<div class="grid two"><div><label>Artículo</label><input name="art" required maxlength="20" placeholder="Ej. 10.2.3" value="'+esc(x.art||'')+'"></div><div><label>Apartado</label><input name="ap" maxlength="20" placeholder="Ej. 9" value="'+esc(x.ap||'')+'"></div></div>'+
  '<div class="grid two"><div><label>Tipo de falta</label><select name="falta">'+LT_FALTA.map(function(f){return '<option'+(f===(x.falta||'grave')?' selected':'')+'>'+f+'</option>';}).join('')+'</select></div><div><label>Sanción</label><select name="sanc">'+LT_SAN.map(function(s){return '<option'+(s===x.sanc?' selected':'')+'>'+s+'</option>';}).join('')+'</select></div></div>'+
  '<div class="grid two"><div><label>Días de suspensión (si la hay)</label><input type="number" name="days" min="1" max="60" value="'+esc(x.days||'')+'"></div><div><label>Desde / hasta (si la hay)</label><div style="display:flex;gap:6px"><input type="date" name="from" value="'+esc(x.from||'')+'"><input type="date" name="to" value="'+esc(x.to||'')+'"></div></div></div>'+
  '<label>Hechos</label><textarea name="facts" rows="6" maxlength="4000" required placeholder="Qué ha pasado, cuándo (día y hora) y cómo se ha comprobado">'+esc(x.facts||'')+'</textarea>'+
  '<label>Texto del artículo del convenio (opcional)</label><textarea name="quote" rows="2" maxlength="1000" placeholder="Ej. La imprudencia en acto de servicio…">'+esc(x.quote||'')+'</textarea>'+
  '<label>Por qué es grave (opcional)</label><textarea name="reason" rows="3" maxlength="2000">'+esc(x.reason||'')+'</textarea>'+
  '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="prl"'+(x.prl===0||x.prl==='0'?'':' checked')+' style="width:auto"> Añadir el recordatorio de respetar las protecciones y las normas de prevención</label>'+
  '<label>Texto adicional (opcional)</label><textarea name="extra" rows="2" maxlength="2000">'+esc(x.extra||'')+'</textarea>'+
  '<button class="primary">'+btn+'</button></form>';}
function ltDrafts(){var l=ltDraftsAll();if(!l.length)return '';var op=S.ui.ltRev;
  return '<section class="card"><h2>Propuestas de prevención ('+l.length+')</h2><p class="muted">Cartas preparadas por el técnico de prevención. Revísalas, cámbialas si hace falta y envíalas, o descártalas. El trabajador no las ve hasta que las envías.</p>'+
  l.map(function(x){return '<div class="row wrap"><div><b class="no-tr">'+esc(x.no||'')+' · '+esc(x.name||'')+'</b><p><span>Propuesta por</span> <span class="no-tr">'+esc(x.prop_name||'')+'</span> <span>|</span> <span>'+prD(x.prop_at)+'</span> <span>|</span> <span>Falta</span> <span>'+esc(x.falta||'')+'</span></p></div><button class="primary" data-act="ltrev" data-id="'+x.id+'">Revisar y enviar</button><button class="ghost" data-act="ltdisc" data-id="'+x.id+'">Descartar</button></div>'+
    (+op===+x.id?'<div class="card" style="margin:6px 0 14px">'+ltForm(x,'ltsave','Enviar la carta al trabajador')+'</div>':'');}).join('')+'</section>';}
function ltMgr(){var l=ltAll(),emps=S.employees.filter(function(e){return e.active!==0&&isStaffRole(e.role);}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});
  return '<div class="card-title-row"><div><h1>Cartas al trabajador</h1><p class="muted">Amonestaciones y comunicaciones de sanción por escrito. El trabajador la recibe en el portal (con aviso al móvil) y firma «Recibí notificación» con su nº y su PIN. Solo la ven RR. HH. y el propio trabajador.</p></div></div>'+
  '<section class="card"><details'+(S.ui.ltNew?' open':'')+'><summary data-act="ltnew"><b>➕ Nueva carta</b></summary>'+ltForm({},'ltsave','Enviar la carta al trabajador')+'</details></section>'+ltDrafts()+
  '<section class="card"><h2>Cartas enviadas</h2>'+(l.map(function(x){var e=byId(S.employees,x.eid)||{};return '<div class="row wrap"><div><b class="no-tr">'+esc(e.no||'')+' · '+esc(e.name||x.name||'')+'</b><p>'+fDMY(x.date)+' <span>|</span> <span>Falta</span> <span>'+esc(x.falta||'')+'</span> <span>|</span> <span class="no-tr">art. '+esc(x.art||'')+(x.ap?'.'+esc(x.ap):'')+'</span></p></div>'+(x.ack_at?'<span class="chip chip-ok">Recibida '+fDMY(String(x.ack_at).slice(0,10))+'</span>':'<span class="chip chip-wait">Sin firmar</span>')+'<button class="ghost" data-act="ltprint" data-id="'+x.id+'">🖨️ Carta</button><button class="ghost" data-act="ltoff" data-id="'+x.id+'">Anular</button></div>';}).join('')||'<p class="muted">Todavía no hay cartas.</p>')+'</section>';}
function ltWorker(){var l=ltMine();
  return '<h1>Cartas de la empresa</h1><p class="muted">Comunicaciones de la empresa dirigidas a ti. Firmar «Recibí» solo indica que la has recibido; no significa que estés de acuerdo. Si quieres, puedes hablar con RR. HH. o con el comité de empresa.</p>'+
  (l.map(function(x){var u=me()||{};return '<section class="card" id="lt-'+x.id+'"><div class="no-tr">'+ltBody(x,u)+'</div>'+(x.ack_at?'<p class="muted">✅ <span class="no-tr">'+esc(ltAckTxt(x,u))+'</span></p>':
    '<form data-a="ltack" data-id="'+x.id+'"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" name="read" style="width:auto;margin-top:3px"> Recibí notificación de esta carta.</label>'+epiSignFields('lt'+x.id)+'<button class="primary">Firmar «Recibí»</button></form>')+'</section>';}).join('')||'<section class="card"><p class="muted">No tienes ninguna carta.</p></section>');}
function ltPrl(){var u=me()||{},l=(S.letters||[]).filter(function(x){return String(x.prop_by)===String(u.id);}).sort(function(a,b){return String(b.prop_at).localeCompare(String(a.prop_at));});
  return '<h1>Propuestas de amonestación</h1><p class="muted">Prepara la carta cuando un trabajador incumple una norma de seguridad (por ejemplo, quitar una protección). Le llega a RR. HH. para revisarla y enviarla; el trabajador no la ve hasta entonces.</p>'+
  '<section class="card"><details'+(S.ui.ltNew?' open':'')+'><summary data-act="ltnew"><b>➕ Nueva propuesta</b></summary>'+ltForm({},'ltprop','Enviar la propuesta a RR. HH.')+'</details></section>'+
  '<section class="card"><h2>Mis propuestas</h2>'+(l.map(function(x){return '<div class="row wrap"><div><b class="no-tr">'+esc(x.no||'')+' · '+esc(x.name||'')+'</b><p>'+prD(x.prop_at)+' <span>|</span> <span>Falta</span> <span>'+esc(x.falta||'')+'</span></p></div>'+(x.status==='draft'?'<span class="chip chip-wait">Pendiente de RR. HH.</span>':x.status==='discarded'?'<span class="chip">Descartada</span>':x.ack_at?'<span class="chip chip-ok">Enviada y recibida</span>':'<span class="chip chip-info">Enviada</span>')+'</div>';}).join('')||'<p class="muted">Todavía no has hecho ninguna propuesta.</p>')+'</section>';}
A.ltprop=function(f){if(!f.eid||!String(f.art||'').trim()||!String(f.facts||'').trim()){flash('Indica el trabajador, el artículo y los hechos.','error');return stay();}
  var d={target:f.eid};['date','conv','art','ap','falta','sanc','days','from','to','facts','quote','reason','extra'].forEach(function(k){d[k]=String(f[k]||'').trim();});d.prl=f.prl?1:0;
  rpc('p_letter_propose',{p_data:d}).then(function(x){localPut('letters',x);S.ui.ltNew=false;flash('Propuesta enviada a RR. HH. para revisarla.','success');stay();},prErr);};
function vCartas(){return prlReal()?ltPrl():role()==='hr'?ltMgr():ltWorker();}
VIEWS.cartas=[vCartas,['employee','committee','sup','dir','hr','prl']];
NAV_IC.cartas='<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>';
C.ltnew=function(){S.ui.ltNew=!S.ui.ltNew;stay();};
A.ltsave=function(f,form){var did=form&&+form.dataset.id;var e=byId(S.employees,+f.eid);if(!e){flash('Elige el trabajador.','error');return stay();}
  if(!String(f.art||'').trim()||!String(f.facts||'').trim()){flash('Indica el artículo y los hechos.','error');return stay();}
  if(f.sanc==='Suspensión de empleo y sueldo'&&!(+f.days>0)){flash('Indica los días de suspensión.','error');return stay();}
  if(!confirm('¿Enviar la carta a '+e.name+'? Le llegará un aviso al móvil y la verá en el portal.'))return;
  var x={id:did||nextId(),eid:+e.id,name:e.name,no:e.no,date:f.date,conv:String(f.conv||'').trim(),art:f.art.trim(),ap:String(f.ap||'').trim(),falta:f.falta,sanc:f.sanc,days:f.days||'',from:f.from||'',to:f.to||'',
    facts:f.facts.trim(),quote:String(f.quote||'').trim(),reason:String(f.reason||'').trim(),prl:f.prl?1:0,extra:String(f.extra||'').trim(),by:(me()||{}).name||'',created:nowStr(),active:1};
  x.status='sent';x.sent_at=nowStr();if(did){var old=byId(S.letters||[],did);if(old){x=Object.assign(old,x);}else S.letters=(S.letters||[]).concat([x]);S.ui.ltRev=0;}else S.letters=(S.letters||[]).concat([x]);S.ui.ltConv=x.conv;S.ui.ltNew=false;flash('Carta enviada. Cuando el trabajador firme el «Recibí», lo verás aquí.','success');stay();};
C.ltrev=function(b){S.ui.ltRev=+S.ui.ltRev===+b.dataset.id?0:+b.dataset.id;stay();};
C.ltdisc=function(b){var x=byId(S.letters||[],+b.dataset.id);if(!x||!confirm('¿Descartar esta propuesta? No se enviará al trabajador.'))return;x.status='discarded';x.disc_at=nowStr();stay();};
C.ltoff=function(b){var x=byId(S.letters||[],+b.dataset.id);if(!x||!confirm('¿Anular esta carta? El trabajador dejará de verla.'))return;x.active=0;stay();};
A.ltack=function(f,form){var id=+form.dataset.id;if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que la has recibido.','error');return stay('lt-'+id);}
  rpc('p_letter_ack',{p_id:id,p_no:f.eno||'',p_pin:f.pin||''}).then(function(d){localPut('letters',d);flash('Firmado el «Recibí».','success');stay();},function(e){flash('No se ha podido firmar: '+((e&&e.message)||e),'error');stay('lt-'+id);});};
C.ltprint=function(b){var x=byId(S.letters||[],+b.dataset.id);if(!x)return;var e=byId(S.employees,x.eid)||{},w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para imprimir.','error');return stay();}
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Carta</title><style>body{font-family:Arial,sans-serif;margin:46px 56px;color:#111;font-size:14px;line-height:1.5}.sg{display:flex;justify-content:space-between;margin-top:46px}.sg div{width:45%}</style></head><body>'+ltBody(x,e)+
    '<div class="sg"><div>Atentamente,<br><br><br><br>GARCÍA DE POU, S.A.</div><div style="text-align:right">Recibí notificación,<br>'+(x.ack_at?'<small>'+esc(ltAckTxt(x,e))+'</small><br>':'<br><br><br>')+'<b>'+esc(String(e.name||x.name||'').toUpperCase())+'</b><br>Nº de operario '+esc(e.no||x.no||'')+'</div></div><script>window.print()<\/script></body></html>');w.document.close();};
/* menú, Inicio */
var _layoutLt=layout;layout=function(c){var h=_layoutLt(c),r=role();if(h.indexOf('data-go="misdatos"')<0)return h;var link='';
  if(r==='hr'){var nd=ltDraftsAll().length;link='<a href="#" data-go="cartas"'+(nd?' class="nav-alert"':'')+'>'+navIc('cartas')+'Cartas al trabajador'+(nd?' <span class="badge-red">'+nd+'</span>':'')+'</a>';}
  else if((r==='employee'||r==='committee'||r==='sup'||r==='dir')&&ltMine().length){var n=ltPending().length;link='<a href="#" data-go="cartas"'+(n?' class="nav-alert"':'')+'>'+navIc('cartas')+'Cartas de la empresa'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';}
  if(!link)return h;h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,link+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(link).join('')+h.slice(g);return h;};
var _vInicioLt=VIEWS.inicio[0];VIEWS.inicio[0]=function(){var h=_vInicioLt(),r=role();if(r!=='employee'&&r!=='committee'&&r!=='sup'&&r!=='dir')return h;var n=ltPending().length;if(!n)return h;
  var al='<a class="medical-alert" href="#" data-go="cartas"><span>✉️</span><div><b>Tienes una carta de la empresa</b><small>Léela y firma que la has recibido</small></div><em>Ver →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};

/* ===== 41) Técnico de prevención de riesgos (PRL) =====
   RR. HH. da el acceso en «Directores y encargados». La persona entra con su nº y PIN
   y elige «Prevención de riesgos». Ve y gestiona EPIs, formaciones y revisiones,
   reconocimientos médicos y documentos para firmar de toda la plantilla.
   No ve nóminas, ausencias, fichajes ni datos personales (el servidor lo impide). */
MODE_INFO.prl=['🦺','Prevención de riesgos','EPIs, formación, reconocimientos y documentos de seguridad'];
var _modeChoicesPrl=modeChoices;modeChoices=function(){var c=_modeChoicesPrl();if(S.session&&S.session.prl&&c.indexOf('prl')<0)c.push('prl');return c;};
var _modeSwPrl=modeSwitchLinks;modeSwitchLinks=function(){return _modeSwPrl().replace('Ir al prevención de riesgos','Ir a Prevención de riesgos');};
var PRLCTX=0,LAYCTX=0,_rolePrl=role,PRL_VIEWS=['formaciones','firmas','epis','incidentes','riesgos','cae','inspecciones','prevencion','ropa','comunicados','citas','ergo'];
role=function(){var r=_rolePrl();if(r==='prl'){if(LAYCTX)return 'sup';if(PRLCTX)return 'hr';}return r;};
function prlReal(){return _rolePrl()==='prl';}
function prlAsHr(fn){PRLCTX++;try{return fn();}finally{PRLCTX--;}}
var _renderPrl=render;render=function(){var a=PRLCTX,b=LAYCTX;PRLCTX=0;LAYCTX=0;try{return _renderPrl.apply(this,arguments);}finally{PRLCTX=a;LAYCTX=b;}};
/* certificados de aptitud que sube el técnico: carpeta prl/<trabajador> (el trabajador lo ve, el técnico también) */
var _storagePutPrl=storagePut;storagePut=function(folder,blob,ext){if(PRLCTX&&prlReal()&&folder!=='pub'&&String(folder).indexOf('prl/')!==0)folder='prl/'+folder;return _storagePutPrl(folder,blob,ext);};
PRL_VIEWS.forEach(function(k){var v=VIEWS[k];if(!v)return;var f=v[0];v[0]=function(){return prlReal()?prlAsHr(f):f();};if(v[1].indexOf('prl')<0)v[1].push('prl');});
['inicio','misdatos','privacidad','convenio','empresa','organigrama','ayuda'].forEach(function(k){if(VIEWS[k]&&VIEWS[k][1].indexOf('prl')<0)VIEWS[k][1].push('prl');});
function prlWrap(o){Object.keys(o).forEach(function(k){var f=o[k];if(typeof f!=='function'||f._prl)return;
  var g=function(){if(prlReal()&&PRL_VIEWS.indexOf(S.ui.view)>=0){PRLCTX++;try{return f.apply(this,arguments);}finally{PRLCTX--;}}return f.apply(this,arguments);};g._prl=1;o[k]=g;});}

/* menú propio */
function prlNav(){var pe=(S.epis||[]).filter(function(e){return e.status==='Pendiente';}).length;
  var n=function(k,t,x){return '<a href="#" data-go="'+k+'"'+(x||'')+'>'+navIc(k)+t+'</a>';};
  return n('inicio','Inicio')+n('epis','EPIs'+(pe?' <span class="badge-red">'+pe+'</span>':''),pe?' class="nav-alert"':'')+n('formaciones','Formaciones y revisiones')+n('firmas','Documentos para firmar')+(function(){var io=incOpenCount();return n('incidentes','Accidentes e incidentes'+(io?' <span class="badge-red">'+io+'</span>':''),io?' class="nav-alert"':'');})()+(function(){var rb=rpBadge();return n('ropa','Ropa y calzado'+(rb?' <span class="badge-red">'+rb+'</span>':''),rb?' class="nav-alert"':'');})()+n('comunicados','Comunicados y protocolos')+n('citas','Citaciones médicas')+n('ergo','Evaluaciones ergonómicas')+n('cartas','Propuestas de amonestación')+n('riesgos','Riesgos por puesto')+n('cae','Empresas externas')+n('inspecciones','Inspecciones y simulacros')+
    n('convenio','Convenio y salarios')+n('organigrama','Organigrama')+n('empresa','Información de empresa')+n('ayuda','Ayuda')+n('misdatos','Mis datos')+
    modeSwitchLinks().replace(/⇄ /g,navIc('_sw'));}
function prlBetween(h,open,close,ins){var a=h.indexOf(open);if(a<0)return h;a+=open.length;var b=h.indexOf(close,a);if(b<0)return h;return h.slice(0,a)+ins+h.slice(b);}
var _layoutPrl=layout;layout=function(c){if(!prlReal())return _layoutPrl(c);var h;LAYCTX++;try{h=_layoutPrl(c);}finally{LAYCTX--;}
  var nav=prlNav();h=prlBetween(h,'<nav>','</nav>',nav);h=prlBetween(h,'<div class="mobile-more-panel">','<button class="mobile-logout"',nav);
  h=h.replace(/<a href="#" data-go="sabados"[^>]*>[\s\S]*?<\/a>/,'<a href="#" data-go="epis">'+navIc('epis')+'EPIs</a>');
  return h.replace(/ · ENCARGADO</,' · PREVENCIÓN<').replace('<em>ENCARGADO</em>','<em>PREVENCIÓN</em>');};

/* Inicio del técnico */
function prlTrState(){var t0=isoD(today()),lim=isoD(new Date(today().getTime()+60*864e5)),last={},r={ex:[],soon:[],uns:0};
  (S.trainings||[]).forEach(function(t){if(!t.sign)r.uns++;var k=t.eid+'|'+String(t.title||'').trim().toLowerCase();if(!last[k]||String(t.done)>String(last[k].done))last[k]=t;});
  Object.keys(last).forEach(function(k){var t=last[k];if(!t.expires)return;if(t.expires<t0)r.ex.push(t);else if(t.expires<=lim)r.soon.push(t);});
  r.ex.sort(function(a,b){return String(a.expires).localeCompare(String(b.expires));});r.soon.sort(function(a,b){return String(a.expires).localeCompare(String(b.expires));});return r;}
function prlTrRow(t){var e=byId(S.employees,t.eid)||{};return '<div class="row wrap"><div><b class="no-tr">'+esc(e.no||'')+' · '+esc(e.name||'')+'</b><p><span class="no-tr">'+esc(t.title)+'</span> · '+fDMY(t.expires)+'</p></div></div>';}
function vPrlInicio(){var ep=S.epis||[],pe=ep.filter(function(e){return e.status==='Pendiente';}),ak=ep.filter(function(e){return e.status==='Entregado';}),tr=prlTrState();
  var staff=S.employees.filter(function(e){return e.active&&isStaffRole(e.role);});
  var camps=(S.campaigns||[]).filter(function(c){return c.active;}).map(function(c){var n=staff.filter(function(e){return consentOf(c.id,e.id);}).length;return {c:c,n:n,t:staff.length};});
  var docs=(S.sdocs||[]).filter(function(d){return d.active!==0;}).map(function(d){var t=sdTargets(d),s=0;t.forEach(function(e){if(sdSig(d.id,e.id))s++;});return {d:d,s:s,t:t.length};}).filter(function(x){return x.s<x.t;});
  var k=function(l,v){return '<div><small>'+l+'</small><b>'+v+'</b></div>';};
  var h='<h1>Prevención de riesgos</h1><p class="muted">EPIs, formación, reconocimientos médicos y documentos de seguridad de toda la plantilla.</p>'+prSafeCard()+prSafeCfg()+
    '<section class="card"><div class="sv-kpis">'+k('EPIs por entregar',pe.length)+k('Ropa por entregar',(S.ropa||[]).filter(function(x){return x.status==='Pendiente';}).length)+k('EPIs sin acuse de recibo',ak.length)+k('Formaciones caducadas',tr.ex.length)+k('Caducan en 60 días',tr.soon.length)+k('Accidentes e incidentes abiertos',incOpenCount())+k('Días sin accidentes',incDaysNoLost()===null?'–':incDaysNoLost())+k('Documentos de contratas por revisar',caeAlerts())+k('Acciones fuera de plazo',insLate())+'</div></section>';
  var tl=function(g,i,t,d){return '<a href="#" data-go="'+g+'"><span>'+i+'</span><b>'+t+'</b><small>'+d+'</small></a>';};
  h+='<section class="card"><div class="pr-tiles">'+tl('incidentes','⚠️','Accidentes e incidentes','Avisos, investigación y medidas')+tl('riesgos','📋','Riesgos por puesto','Fichas que firma cada trabajador')+tl('cae','🏗️','Empresas externas','Documentación de las contratas')+tl('inspecciones','🔎','Inspecciones y simulacros','Checklist y acciones correctoras')+tl('epis','🦺','EPIs','Peticiones y catálogo')+tl('ropa','👕','Ropa y calzado','Uniformes y calzado por sección')+tl('comunicados','📢','Comunicados y protocolos','Comunicados, charlas y emergencias')+tl('citas','🩺','Citaciones médicas','Avisar a cada trabajador de su cita')+tl('ergo','🧍','Evaluaciones ergonómicas','OCRA, ROSA y Snook-Ciriello')+tl('formaciones','🎓','Formaciones y revisiones','Formación y reconocimientos')+'</div></section>';
  h+='<div class="grid two"><section class="card"><h2>🦺 EPIs</h2>'+(pe.slice(0,6).map(function(e){return '<div class="row wrap"><div><b class="no-tr">'+esc(e.no||'')+' · '+esc(e.name||'')+'</b><p><span class="no-tr">'+esc(e.section||'')+'</span> · '+epiFmt(e.req_at)+'</p></div><em>Pendiente</em></div>';}).join('')||'<p class="muted">No hay peticiones pendientes.</p>')+
    '<button data-go="epis">Ver EPIs</button></section>';
  h+='<section class="card"><h2>🎓 Formación</h2>'+(tr.ex.length||tr.soon.length?(tr.ex.length?'<h3>Caducadas</h3>'+tr.ex.slice(0,6).map(prlTrRow).join(''):'')+(tr.soon.length?'<h3>Caducan pronto</h3>'+tr.soon.slice(0,6).map(prlTrRow).join(''):''):'<p class="muted">No hay formaciones caducadas ni por caducar.</p>')+
    (tr.uns?'<p class="muted">Formaciones sin firmar por el trabajador: '+tr.uns+'</p>':'')+'<button data-go="formaciones">Ver formaciones</button></section></div>';
  h+='<div class="grid two"><section class="card"><h2>🩺 Reconocimientos médicos</h2>'+(camps.map(function(x){return '<div class="row wrap"><div><b class="no-tr">'+esc(x.c.title)+'</b><p>Han respondido '+x.n+' de '+x.t+'</p></div></div>';}).join('')||'<p class="muted">No hay campañas abiertas.</p>')+'<button data-go="formaciones">Gestionar campañas</button></section>';
  h+='<section class="card"><h2>✍️ Documentos para firmar</h2>'+(docs.slice(0,6).map(function(x){return '<div class="row wrap"><div><b class="no-tr">'+esc(x.d.title)+'</b><p>Firmado por '+x.s+' de '+x.t+'</p></div></div>';}).join('')||'<p class="muted">Todos los documentos están firmados.</p>')+'<button data-go="firmas">Ver documentos</button></section></div>';
  h+='<section class="card"><h2>📁 Registro de prevención</h2><p class="muted">Excel con EPIs entregados, formación, reconocimientos y documentos firmados, con fecha, hora y huella de cada firma. Útil si hay una inspección.</p><button class="primary" data-act="prlxls">Descargar registro (Excel)</button></section>';
  return h;}
var _vInicioPrl=VIEWS.inicio[0];VIEWS.inicio[0]=function(){return prlReal()?vPrlInicio():_vInicioPrl();};

/* RR. HH.: dar o quitar el acceso de prevención */
function prlAccCard(){var l=S.employees.filter(function(e){return +e.prl===1&&e.active!==0;});
  return '<section class="card prl-acc"><h2>🦺 Técnico de prevención de riesgos (PRL)</h2><p class="muted">Gestiona EPIs, formaciones y revisiones, reconocimientos médicos y documentos para firmar de toda la plantilla. No ve nóminas, ausencias, fichajes ni datos personales.</p>'+
    (l.map(function(e){return '<div class="row wrap"><div><b class="no-tr">'+esc(e.name)+'</b><p>Nº de operario <span class="no-tr">'+esc(e.no)+'</span></p></div><button class="ghost" data-act="prloff" data-id="'+e.id+'">Quitar acceso</button></div>';}).join('')||'<p class="muted">Todavía no hay nadie con acceso de prevención.</p>')+
    '<form data-a="prlon"><label for="prlno">Nº de operario</label><input id="prlno" name="no" required inputmode="numeric" placeholder="Ej. 3330"><button class="primary">Dar acceso de prevención</button></form></section>';}
var _vAccesosPrl=VIEWS.accesos[0];VIEWS.accesos[0]=function(){var h=_vAccesosPrl();return role()==='hr'?h+prlAccCard():h;};
function prlSet(e,on){return rpc('p_set_prl',{p_target:e.id,p_on:on}).then(function(){e.prl=on?1:0;localPut('employees',e);
    flash(on?e.name+' ya tiene acceso de prevención. Entra con su nº de operario y su PIN y elige «Prevención de riesgos».':'Acceso de prevención quitado a '+e.name+'.','success');stay();},
  function(err){flash('No se ha podido guardar: '+((err&&err.message)||err),'error');stay();});}
A.prlon=function(f){var n=noNorm(f.no),e=S.employees.filter(function(x){return x.active!==0&&noNorm(x.no)===n;})[0];
  if(!e){flash('No hay nadie activo con ese nº de operario.','error');return stay();}
  if(+e.prl===1){flash(e.name+' ya tiene acceso de prevención.','success');return stay();}
  if(!confirm('¿Dar acceso de prevención de riesgos a '+e.name+' (nº '+e.no+')?\n\nVerá EPIs, formaciones, reconocimientos médicos y documentos para firmar de toda la plantilla.'))return;
  prlSet(e,true);};
C.prloff=function(b){var e=byId(S.employees,+b.dataset.id);if(!e||!confirm('¿Quitar el acceso de prevención a '+e.name+'?'))return;prlSet(e,false);};
prlWrap(A);prlWrap(C);

/* ===== 46) Administrador de la web =====
   Gestiona los permisos (encargados, directores, prevención, comité, RR. HH. y administradores) y el organigrama.
   No ve nóminas, ausencias, fichajes ni datos personales: el servidor solo le da nombre, nº, sección y permisos.
   Mientras no haya ningún administrador, RR. HH. sigue pudiendo hacerlo (así da el primer acceso). */
MODE_INFO.adm=['⚙️','Administración de la web','Permisos de acceso y organigrama'];
var _modeChoicesAdm=modeChoices;modeChoices=function(){if(S.session&&S.session.realRole==='ext')return ['adm'];var c=_modeChoicesAdm();if(S.session&&S.session.adm&&c.indexOf('adm')<0)c.push('adm');return c;};
var _modeSwAdm=modeSwitchLinks;modeSwitchLinks=function(){return _modeSwAdm().replace(/Ir al administración de la web/i,'Ir a Administración de la web');};
var ADMCTX=0,ADMLAY=0,ADMP=[],ADM_VIEWS=['accesos','organigrama'],_roleAdm=role;
role=function(){var r=_roleAdm();if(r==='ext')r='adm';if(r==='adm'){if(ADMLAY)return 'employee';if(ADMCTX)return 'hr';}return r;};
function admReal(){var r=_roleAdm();return r==='adm'||r==='ext';}
function admOn(){return !!(S.session&&S.session.admOn);}
function hrCfgLocked(){return _roleAdm()==='hr'&&admOn();}
var _renderAdm=render;render=function(){var a=ADMCTX,b=ADMLAY;ADMCTX=0;ADMLAY=0;try{return _renderAdm.apply(this,arguments);}finally{ADMCTX=a;ADMLAY=b;}};
function admAsHr(fn){ADMCTX++;try{return fn();}finally{ADMCTX--;}}
ADM_VIEWS.forEach(function(k){var v=VIEWS[k];if(!v)return;var f=v[0];v[0]=function(){return admReal()?admAsHr(f):f.apply(this,arguments);};if(v[1].indexOf('adm')<0)v[1].push('adm');});
['ayuda','privacidad','misdatos'].forEach(function(k){if(VIEWS[k]&&VIEWS[k][1].indexOf('adm')<0)VIEWS[k][1].push('adm');});
VIEWS.inicio[1].indexOf('adm')<0&&VIEWS.inicio[1].push('adm');
function admWrap(o){Object.keys(o).forEach(function(k){var f=o[k];if(typeof f!=='function'||f._adm)return;
  var g=function(){if(admReal()&&ADM_VIEWS.indexOf(S.ui.view)>=0){ADMCTX++;try{return f.apply(this,arguments);}finally{ADMCTX--;}}return f.apply(this,arguments);};g._adm=1;o[k]=g;});}

/* datos: el administrador recibe solo la lista mínima de personas */
function admLoadPeople(){return rpc('p_adm_people').then(function(l){ADMP=l||[];},function(){ADMP=[];});}
var _fullLoadAdm=fullLoad;fullLoad=async function(){await _fullLoadAdm.apply(this,arguments);if(S.session&&S.session.adm){await admLoadPeople();if(admReal())rowsToState(['employees']);}};
var _rowsAdm=rowsToState;rowsToState=function(lists){_rowsAdm(lists);if(admReal()&&(!lists||lists.indexOf('employees')>=0)&&ADMP.length)S.employees=ADMP.map(function(x){return Object.assign({},x);});};
var _saveAdm=save;save=function(){if(!admReal())return _saveAdm();var i=SHARED.indexOf('employees');if(i>=0)SHARED.splice(i,1);try{return _saveAdm();}finally{if(i>=0)SHARED.splice(i,0,'employees');}};
var _cmodeAdm=C.cmode;C.cmode=function(b){var was=_roleAdm();_cmodeAdm(b);if(was==='adm'||_roleAdm()==='adm'){rowsToState(['employees']);render();}};

/* menú propio */
function admNav(){var n=function(k,t){return '<a href="#" data-go="'+k+'">'+navIc(k)+t+'</a>';};
  return n('inicio','Inicio')+n('accesos','Permisos y accesos')+n('organigrama','Organigrama')+n('ayuda','Ayuda')+n('misdatos','Mis datos')+modeSwitchLinks().replace(/⇄ /g,navIc('_sw'));}
NAV_IC.accesos=NAV_IC.accesos||'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>';
var _layoutAdm=layout;layout=function(c){if(!admReal())return _layoutAdm(c);var h;ADMLAY++;try{h=_layoutAdm(c);}finally{ADMLAY--;}
  var nav=admNav();h=prlBetween(h,'<nav>','</nav>',nav);h=prlBetween(h,'<div class="mobile-more-panel">','<button class="mobile-logout"',nav);
  h=h.replace(/<footer class="mobile-nav">[\s\S]*?(<details class="mobile-more">)/,function(m,d){return '<footer class="mobile-nav">'+'<a href="#" data-go="inicio">'+navIc('inicio')+'<span>Inicio</span></a><a href="#" data-go="accesos">'+navIc('accesos')+'<span>Permisos</span></a><a href="#" data-go="organigrama">'+navIc('organigrama')+'<span>Organigrama</span></a>'+d;});
  return h.replace(/ · (EMPLEADO|TRABAJADOR)</,' · ADMINISTRACIÓN<').replace(/<em>(EMPLEADO|TRABAJADOR)<\/em>/,'<em>ADMINISTRACIÓN</em>');};

/* Inicio del administrador */
function vAdmInicio(){var P=S.employees.filter(function(e){return e.active!==0;}),c=function(f){return P.filter(f).length;};
  var k=function(l,v){return '<div><small>'+l+'</small><b>'+v+'</b></div>';};
  var tl=function(g,i,t,d){return '<a href="#" data-go="'+g+'"><span>'+i+'</span><b>'+t+'</b><small>'+d+'</small></a>';};
  return '<h1>⚙️ Administración de la web</h1><p class="muted">Desde aquí decides quién puede hacer qué en el portal. No ves nóminas, ausencias, fichajes ni datos personales de la plantilla.</p>'+
    '<section class="card"><div class="sv-kpis">'+k('Personas en el portal',P.length)+k('RR. HH.',c(function(e){return e.role==='hr';}))+k('Comité de empresa',c(function(e){return e.role==='committee';}))+
      k('Encargados',c(function(e){return (e.supSecs||[]).length;}))+k('Directores',c(function(e){return (e.dirSecs||[]).length;}))+k('Prevención',c(function(e){return +e.prl===1;}))+k('Administradores',c(function(e){return +e.adm===1;}))+'</div></section>'+
    '<section class="card"><div class="pr-tiles">'+tl('accesos','🔐','Permisos y accesos','RR. HH., comité, encargados, directores, prevención y administradores')+tl('organigrama','🏢','Organigrama','Cambiar puestos y nombres')+tl('ayuda','❓','Ayuda','Preguntas frecuentes del portal')+'</div></section>';}
var _vInicioAdm=VIEWS.inicio[0];VIEWS.inicio[0]=function(){return admReal()?vAdmInicio():_vInicioAdm.apply(this,arguments);};

/* Permisos: RR. HH., comité y administradores (el administrador; o RR. HH. si aún no hay administrador) */
function admPick(id,ph){return '<input name="no" required inputmode="numeric" placeholder="'+(ph||'Nº de operario')+'" id="'+id+'">';}
function admRoleCard(){var P=S.employees.filter(function(e){return e.active!==0;}),me0=S.session.eid;
  var row=function(e,act,lbl){return '<div class="row wrap"><div><b class="no-tr">'+esc(e.name||'')+'</b><p><span>Nº de operario</span> <span class="no-tr">'+esc(e.no||'')+'</span></p></div>'+(+e.id===+me0?'<em>Tú</em>':'<button class="ghost" data-act="'+act+'" data-id="'+e.id+'">'+lbl+'</button>')+'</div>';};
  var hr=P.filter(function(e){return e.role==='hr';}),cm=P.filter(function(e){return e.role==='committee';}),ad=P.filter(function(e){return +e.adm===1;});
  return '<div class="grid two"><section class="card"><h2>🗂️ Recursos Humanos</h2><p class="muted">Gestionan el día a día: vacaciones, ausencias, nóminas, tickets, fichajes y fichas.</p>'+(hr.map(function(e){return row(e,'admrole0','Quitar de RR. HH.');}).join('')||'<p class="muted">Nadie.</p>')+
      '<form data-a="admrole" data-v="hr">'+admPick('admhr')+'<button class="primary">Hacer de RR. HH.</button></form></section>'+
    '<section class="card"><h2>👥 Comité de empresa</h2><p class="muted">Entran en su portal personal y en el del comité.</p>'+(cm.map(function(e){return row(e,'admrole0','Quitar del comité');}).join('')||'<p class="muted">Nadie.</p>')+
      '<form data-a="admrole" data-v="committee">'+admPick('admcm')+'<button class="primary">Añadir al comité</button></form></section></div>'+
    '<section class="card"><h2>⚙️ Administradores de la web</h2><p class="muted">Cambian los permisos y el organigrama. No ven datos personales. '+(ad.length?'':'<b>Mientras no haya ninguno, lo hace RR. HH.</b>')+'</p>'+(ad.map(function(e){return row(e,'admoff','Quitar acceso');}).join('')||'<p class="muted">Todavía no hay ningún administrador.</p>')+
      '<form data-a="admon">'+admPick('admno')+'<button class="primary">Dar acceso de administrador</button></form>'+
      '<details style="margin-top:14px"><summary><b>¿Es alguien de fuera de la empresa? Crear su cuenta</b></summary><p class="muted">Tendrá solo la parte de administración: no sale en la plantilla ni tiene portal personal.</p><form data-a="admext"><div class="grid two"><div><label for="axno">Nº de usuario</label><input id="axno" name="no" required inputmode="numeric" placeholder="Ej. 0192"></div><div><label for="axname">Nombre y apellidos</label><input id="axname" name="name" required maxlength="80"></div>'+
      '<div><label for="axco">Empresa</label><input id="axco" name="company" maxlength="80"></div><div><label for="axpin">PIN provisional (6 cifras)</label><input id="axpin" name="pin" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="new-password"></div></div><p class="muted" style="font-size:13px">La primera vez que entre, el portal le pedirá cambiar el PIN por uno suyo.</p><button class="primary">Crear cuenta de administrador externo</button></form></details></section>';}
var _vAccAdm=VIEWS.accesos[0];VIEWS.accesos[0]=function(){
  if(hrCfgLocked())return '<h1>🔐 Permisos y accesos</h1><section class="card"><p>Los permisos (RR. HH., comité, encargados, directores y prevención) los gestiona el <b>administrador de la web</b>.</p><p class="muted">Si hace falta un cambio, pídeselo al administrador.</p></section>';
  var h=_vAccAdm.apply(this,arguments);if(role()!=='hr'&&!admReal())return h;
  h=h.replace('<h1>🧭 Directores y encargados por sección</h1>','<h1>🔐 Permisos y accesos</h1>'+admRoleCard()+'<h2 style="margin-top:22px">🧭 Directores y encargados por sección</h2>').replace('Aquí RR. HH. decide','Aquí se decide');
  return h;};
function admFind(no){var n=noNorm(no);return S.employees.filter(function(x){return x.active!==0&&noNorm(x.no)===n;})[0];}
function admAfter(p,msg){return p.then(function(){return fullLoad();}).then(function(){flash(msg,'success');stay();},function(x){flash('No se ha podido guardar: '+((x&&x.message)||x),'error');stay();});}
A.admrole=function(f,form){var to=form.dataset.v,e=admFind(f.no);if(!e){flash('No hay nadie activo con ese nº de operario.','error');return stay();}
  if(e.role===to){flash(e.name+' ya está.','success');return stay();}
  if(!confirm(to==='hr'?'¿Dar a '+e.name+' (nº '+e.no+') acceso de Recursos Humanos?\n\nVerá y gestionará los datos de toda la plantilla.':'¿Añadir a '+e.name+' (nº '+e.no+') al comité de empresa?'))return;
  admAfter(rpc('p_set_role',{p_target:e.id,p_role:to}),to==='hr'?e.name+' ya es de RR. HH. Al volver a entrar le saldrá.':e.name+' ya es del comité.');};
C.admrole0=function(b){var e=byId(S.employees,+b.dataset.id);if(!e||!confirm('¿Quitar a '+e.name+' de '+(e.role==='hr'?'RR. HH.':'el comité')+'? Seguirá con su portal personal.'))return;
  admAfter(rpc('p_set_role',{p_target:e.id,p_role:'employee'}),e.name+' ya solo tiene su portal personal.');};
A.admon=function(f){var e=admFind(f.no);if(!e){flash('No hay nadie activo con ese nº de operario.','error');return stay();}
  if(+e.adm===1){flash(e.name+' ya es administrador.','success');return stay();}
  if(!confirm('¿Dar acceso de administrador de la web a '+e.name+' (nº '+e.no+')?\n\nPodrá cambiar los permisos de todos y el organigrama.'+(admOn()?'':'\n\nA partir de ahora los permisos los cambiará el administrador, no RR. HH.')))return;
  admAfter(rpc('p_set_adm',{p_target:e.id,p_on:true}).then(function(){if(S.session&&+e.id===+S.session.eid)S.session.adm=true;S.session.admOn=true;}),e.name+' ya es administrador. Entra con su nº y PIN y elige «Administración de la web».');};
A.admext=function(f){var no=String(f.no||'').trim(),nm=String(f.name||'').trim(),pin=String(f.pin||'').trim();
  if(!no||!nm){flash('Escribe el número y el nombre.','error');return stay();}if(!/^\d{6}$/.test(pin)){flash('El PIN provisional debe tener 6 cifras.','error');return stay();}
  if(!confirm('¿Crear la cuenta de administrador externo nº '+no+' para '+nm+'?\n\nPodrá cambiar los permisos de todos y el organigrama. No verá datos personales.'+(admOn()?'':'\n\nA partir de ahora los permisos los cambiará el administrador, no RR. HH.')))return;
  admAfter(rpc('p_create_ext_admin',{p_no:no,p_name:nm,p_company:String(f.company||'').trim(),p_pin:pin}).then(function(){S.session.admOn=true;}),'Cuenta creada. '+nm+' ya puede entrar con el nº '+no+' y el PIN provisional; tendrá que cambiarlo.');};
C.admoff=function(b){var e=byId(S.employees,+b.dataset.id);if(!e||!confirm('¿Quitar el acceso de administrador a '+e.name+'?'))return;
  admAfter(rpc('p_set_adm',{p_target:e.id,p_on:false}),'Acceso de administrador quitado a '+e.name+'.');};
/* que RR. HH. vea el aviso al día (si ya hay administrador) */
var _fullLoadAdm2=fullLoad;fullLoad=async function(){await _fullLoadAdm2.apply(this,arguments);if(S.session&&_roleAdm()==='hr'){try{var m=await rpc('p_me');if(m)S.session.admOn=!!m.adm_on;}catch(e){}}};
/* RR. HH. con administrador: no edita el organigrama ni da permisos desde otras pantallas */
var _vOrgAdm=VIEWS.organigrama[0];VIEWS.organigrama[0]=function(){if(!hrCfgLocked())return _vOrgAdm.apply(this,arguments);S.ui.orgEditMode=false;
  return _vOrgAdm.apply(this,arguments).replace(/<button[^>]*data-act="orgedit"[^>]*>[\s\S]*?<\/button>/g,'').replace(/Pulsa «Editar organigrama»[^.<]*\.?/,'Lo cambia el administrador de la web.');};
var _layoutAdm2=layout;layout=function(c){var h=_layoutAdm2(c);if(hrCfgLocked())h=h.replace(/(<a href="#" data-go="accesos"[^>]*>[\s\S]*?)Directores y encargados(<\/a>)/g,'$1Permisos y accesos$2');return h;};
/* Mis datos del administrador: solo su PIN, avisos y protección de datos */
var _vMisAdm=VIEWS.misdatos[0];VIEWS.misdatos[0]=function(){var h=_vMisAdm.apply(this,arguments);if(!admReal())return h;
  var d=document.createElement('div');d.innerHTML=h;var keep=[];[].slice.call(d.querySelectorAll('section')).forEach(function(sc){var t=(sc.querySelector('h2')||{}).textContent||'';
    if(/Cambiar PIN|Protección de datos|Avisos/.test(t)&&!keep.some(function(k){return k.contains(sc);}))keep.push(sc);});
  var u=me()||{};return '<h1>Mis datos</h1><section class="card"><h2 class="no-tr">'+esc(u.name||'')+'</h2><p><span>Nº de usuario</span> <b class="no-tr">'+esc(u.no||'')+'</b></p><p class="muted">Acceso de administración de la web.</p></section>'+keep.map(function(k){return k.outerHTML;}).join('');};
admWrap(A);admWrap(C);

