/* ---------- menú e inicio ---------- */
function prWorkerHub(){var r=role(),eb=epiBadge(),rp=rkPending().length,boss=(r==='sup'||r==='dir');
  var tl=function(g,i,t,d,n){return '<a href="#" data-go="'+g+'"><span>'+i+'</span><b>'+t+(n?' <span class="badge-red">'+n+'</span>':'')+'</b><small>'+d+'</small></a>';};
  return '<h1>Prevención de riesgos</h1><p class="muted">Tu seguridad en el trabajo: equipos de protección, avisos de seguridad y los riesgos de tu puesto.</p>'+
    '<section class="card"><div class="pr-tiles">'+tl('epis','🦺','EPIs',boss?'Peticiones de equipos de tu sección':'Pide equipos de protección y firma que los has recibido',eb)+
    tl('ropa','👕','Ropa y calzado',boss?'Peticiones de uniforme de tu sección':'Pide tu uniforme y calzado de seguridad',rpBadge())+
    tl('comunicados','📢','Comunicados y protocolos','Comunicados, charlas y qué hacer en una emergencia',ntPending().length)+
    tl('incidentes','⚠️','Avisos de seguridad','Avisa de un accidente, casi accidente o situación peligrosa',0)+
    (rkMine().length?tl('riesgos','📋','Riesgos de mi puesto','Lee y firma la ficha de riesgos de tu puesto',rp):'')+
    (ctMine().length?tl('citas','🩺','Mis citas médicas','Tu cita para el reconocimiento médico',ctPending().length):'')+'</div></section>';}
VIEWS.prevencion=[function(){return prMgr()?vPrlInicio():prWorkerHub();},['employee','committee','sup','dir','hr']];
NAV_IC.prevencion='<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/>';
var _layoutPr2=layout;layout=function(c){var h=_layoutPr2(c),r=role();if(h.indexOf('data-go="misdatos"')<0)return h;var n=0;
  if(r==='hr')n=incOpenCount()+epiBadge()+rpBadge();else if(r==='employee'||r==='committee'||r==='sup'||r==='dir')n=epiBadge()+rkPending().length+rpBadge()+ntPending().length+ctPending().length;else return h;
  var rmE=function(x,o,cl){var i=x.indexOf(o);if(i<0)return x;var j=x.indexOf(cl,i);if(j<0)return x;return x.slice(0,i)+x.slice(i,j).replace(/<a href="#" data-go="epis"[^>]*>[\s\S]*?<\/a>/g,'')+x.slice(j);};
  h=rmE(rmE(h,'<nav>','</nav>'),'<div class="mobile-more-panel">','<button class="mobile-logout"');
  var link='<a href="#" data-go="prevencion"'+(n?' class="nav-alert"':'')+'>'+navIc('prevencion')+'Prevención de riesgos'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';
  h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,link+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(link).join('')+h.slice(g);return h;};
var _vInicioPr2=vInicio;vInicio=function(){var h=_vInicioPr2(),r=role();if(r!=='employee'&&r!=='committee'&&r!=='sup'&&r!=='dir')return h;var p=rkPending();if(!p.length)return h;
  var al='<a class="medical-alert" href="#" data-go="riesgos"><span>📋</span><div><b>Tienes que leer y firmar la ficha de riesgos de tu puesto</b><small class="no-tr">'+esc(p[0].title)+'</small></div><em>Ver →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;

/* botón «Volver» en los apartados de prevención */
function prBack(){var g=prlReal()?'inicio':'prevencion';return '<a href="#" class="pr-back" data-go="'+g+'">← Volver a Prevención de riesgos</a>';}
['epis','incidentes','riesgos','cae','inspecciones'].forEach(function(k){var v=VIEWS[k];if(!v)return;var f=v[0];v[0]=function(){return prBack()+f();};});
(function(){var st=document.createElement('style');st.textContent='.pr-back{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:8px 14px;border-radius:10px;background:#fff;border:1px solid var(--line,#e3e8ef);color:#133f6e;font-weight:600;text-decoration:none;font-size:14px}.pr-back:hover{background:#eef3fa}';document.head.appendChild(st);})();

/* contador de seguridad en el Inicio de todos */
var SAFETY=null;
var _fullLoadPr=fullLoad;fullLoad=async function(){var r=await _fullLoadPr.apply(this,arguments);try{SAFETY=await rpc('p_safety');}catch(e){SAFETY=null;}return r;};
function prSafeCard(){var x=SAFETY;if(!x||x.days===null||x.days===undefined)return '';
  return '<section class="card pr-safe"><div class="pr-safe-n">'+x.days+'</div><div class="pr-safe-t"><b>🛡️ Días sin accidentes</b><small><span>Récord: '+(x.record||x.days)+' días</span> <span>|</span> <span>Accidentes en '+today().getFullYear()+': '+(x.year||0)+'</span></small><small>Trabajar seguro es cosa de todos. Si ves algo peligroso, avísalo en «Prevención de riesgos».</small></div></section>';}
var _vInicioSafe=VIEWS.inicio[0];VIEWS.inicio[0]=function(){var h=_vInicioSafe(),c=prSafeCard();if(!c)return h;var w=h.indexOf('welcome-panel');if(w>=0){var cand=['<a class="medical-alert"','<section class="employee-job-card'].map(function(t){return h.indexOf(t,w);}).filter(function(i){return i>=0;});if(cand.length){var at0=Math.min.apply(null,cand);return h.slice(0,at0)+c+h.slice(at0);}}var k=h.indexOf('</h1>');if(k<0)return c+h;var e=h.indexOf('</p>',k);var at=(e>=0&&e-k<400)?e+4:k+5;return h.slice(0,at)+c+h.slice(at);};
(function(){var st=document.createElement('style');st.textContent='.pr-safe{display:flex;gap:16px;align-items:center;background:linear-gradient(135deg,#e3f5ea,#f4fbf6);border:1px solid #bfe5cc}.pr-safe-n{font-size:44px;font-weight:800;color:#1d7a43;min-width:76px;text-align:center;line-height:1}.pr-safe-t{display:flex;flex-direction:column;gap:3px}.pr-safe-t b{font-size:17px;color:#14532d}.pr-safe-t small{color:#3d5a47;font-size:13px}';document.head.appendChild(st);})();
/* PRL: fecha del último accidente con baja anterior al portal */
function prSafeCfg(){var x=SAFETY||{};return '<section class="card"><details'+(S.ui.safeOpen?' open':'')+'><summary data-act="safeopen"><b>✏️ Cambiar el contador de días sin accidentes</b></summary><p class="muted">El contador cuenta desde el último accidente registrado aquí (con o sin baja). Si hubo uno antes de usar el portal, pon su fecha para que el contador empiece bien.</p><form data-a="safeset"><label>Fecha del último accidente</label><input type="date" name="last" max="'+prToday()+'" value="'+esc(x.cfg||'')+'"><button class="primary">Guardar</button></form></details></section>';}
C.safeopen=function(){S.ui.safeOpen=!S.ui.safeOpen;stay();};
A.safeset=function(f){rpc('p_safety_set',{p_last:f.last||''}).then(function(r){SAFETY=r;S.ui.safeOpen=false;flash('Contador actualizado.','success');stay();},prErr);};


/* informe de investigación de accidente (modelo de la empresa) */
C.incprint=function(b){var x=byId(S.incidents||[],+b.dataset.id);if(!x)return;var w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para imprimir.','error');return stay();}
  var dias=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],dw=x.date?dias[new Date(x.date+'T12:00:00').getDay()]:'';
  var ck=function(c){return (x.clas===c?'☒':'☐')+' '+c;},logo=new URL('logo.png',location.href).href;
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Informe de investigación de accidente</title><style>body{font-family:Arial,sans-serif;margin:26px;color:#111;font-size:12.5px}h1{font-size:16px;text-align:center;margin:6px 0 14px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #888;padding:6px;vertical-align:top;text-align:left}th{background:#eef2f7;font-size:11.5px}.box{border:1px solid #888;padding:8px;min-height:60px;margin:8px 0;white-space:pre-line}.sg td{height:70px;font-size:11px;width:16.6%}.lb{font-weight:bold;margin-top:10px}</style></head><body>'+
    '<img src="'+logo+'" style="height:46px"><h1>INFORME INVESTIGACIÓN DE ACCIDENTE</h1><table>'+
    '<tr><th>Empresa</th><td>'+esc(coName())+'</td><th>Departamento/Sección</th><td>'+esc(x.section||'')+'</td></tr>'+
    '<tr><th>Lesionado</th><td colspan="3">'+esc(x.injured||x.name||'')+'</td></tr>'+
    '<tr><th>Categoría</th><td>'+esc(x.cat||'')+'</td><th>Lugar de trabajo</th><td>'+esc(x.place||'')+'</td></tr>'+
    '<tr><th>Horario del trabajador</th><td>'+esc(x.horario||'')+'</td><th>Fecha / hora / día</th><td>'+fDMY(x.date||'')+' · '+esc(x.time||'')+' · '+dw+'</td></tr>'+
    '<tr><td colspan="4">'+ck('Accidente con baja')+' &nbsp; '+ck('Accidente sin baja')+' &nbsp; '+ck('Enfermedad profesional')+' &nbsp; '+ck('Accidente in itinere')+'</td></tr>'+
    '<tr><th>Antigüedad en el puesto</th><td>'+esc(x.antPuesto||'')+'</td><th>Antigüedad en la empresa</th><td>'+esc(x.antEmpresa||'')+'</td></tr>'+
    '<tr><th>Edad</th><td>'+esc(x.edad||'')+'</td><th>Trabajador ETT</th><td>'+(x.ett?'Sí · '+esc(x.ett):'No')+'</td></tr>'+
    '<tr><th>Lesión</th><td>'+esc(x.injury||'')+'</td><th>Días de baja / parte Delt@</th><td>'+esc(x.bajaDays===undefined?'':String(x.bajaDays))+(x.deltaNo?' · '+esc(x.deltaNo):'')+'</td></tr></table>'+
    '<p class="lb">Descripción del accidente</p><div class="box">'+esc(x.desc||'')+'</div><p><b>Testigos presenciales:</b> '+esc(x.testigos||'')+'</p>'+
    '<p class="lb">CAUSA DEL ACCIDENTE</p><div class="box">'+esc(x.causes||'')+'</div>'+
    '<p class="lb">MEDIDAS CORRECTORAS / PREVENTIVAS</p><div class="box">'+(x.measures||[]).map(function(m){return '• '+esc(m.t)+(m.who?' — '+esc(m.who):'')+(m.due?' — plazo '+fDMY(m.due):'')+(m.done?' — HECHA':'');}).join('<br>')+'</div>'+
    '<table class="sg"><tr><th>Accidentado</th><th>Delegados de prevención</th><th>Técnico PRL</th><th>Encargado sección</th><th>Director sección</th><th>Servicio de prevención</th></tr><tr><td>(Nombre y firma)</td><td>(Nombres y firma)</td><td>'+esc(x.invBy||'')+'<br>(Nombre y firma)</td><td>(Nombre y firma)</td><td>(Nombre y firma)</td><td>(Nombre y firma)</td></tr></table>'+
    '<p style="font-size:11px;color:#555">Aviso nº '+x.id+' enviado en el portal el '+esc(String(x.reported_at||'').replace('T',' '))+'</p><script>window.print()<\/script></body></html>');w.document.close();};

C.rkprof=function(b){var r=byId(S.risks||[],+b.dataset.id);if(!r)return;var p=r.pf||{},w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para imprimir.','error');return stay();}
  var row=function(k,v){return '<tr><th>'+k+'</th><td>'+esc(v||'')+'</td></tr>';},logo=new URL('logo.png',location.href).href;
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Profesiograma</title><style>body{font-family:Arial,sans-serif;margin:30px;color:#111;font-size:13px}h1{text-align:center;font-size:18px;margin:8px 0 2px}h2{font-size:14px;background:#133f6e;color:#fff;padding:6px 10px;margin:16px 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px;text-align:left;vertical-align:top}th{width:32%;background:#eef2f7}.t{white-space:pre-line;border:1px solid #999;padding:8px}.sg td{height:60px}</style></head><body><img src="'+logo+'" style="height:44px">'+
    '<h1>PROFESIOGRAMA</h1><p style="text-align:center">'+(p.person?'Trabajador/a: <b>'+esc(p.person)+'</b> · ':'')+'Puesto: <b>'+esc(r.title)+'</b>'+(p.machine?' · Máquina: <b>'+esc(p.machine)+'</b>':'')+'</p>'+
    '<h2>DATOS DE LA EMPRESA</h2><table>'+row('Razón social',coName().toUpperCase())+row('CIF',coCif())+row('Centro de trabajo',coPlace().toUpperCase())+row('Dirección',(coAddr1()+', '+coAddr2()).toUpperCase())+row('Actividad',CO().activity.toUpperCase())+'</table>'+
    '<h2>DATOS DEL PUESTO</h2><table>'+(p.person?row('Nombre',p.person):'')+row('Puesto de trabajo',r.title)+row('Categoría profesional',p.category)+row('Jornada laboral',p.schedule)+row('Equipo de trabajo',p.machine)+row('Sustancias / materiales utilizados',p.substances)+row('Equipos de protección colectiva',p.epc)+row('Equipos de protección individual',(r.epis||[]).join(', '))+'</table>'+
    '<h2>TAREAS DEL PUESTO DE TRABAJO</h2><div class="t">'+esc(p.tasks||'')+'</div>'+
    (p.mmcw||p.mmcn||p.mmca?'<h2>MANIPULACIÓN MANUAL DE CARGAS</h2><table>'+row('Peso de las cajas',p.mmcw?p.mmcw+' kg':'')+row('Peso del artículo',p.mmca)+row('Nº de cajas por turno',p.mmcn)+'</table>':'')+
    '<h2>RIESGOS Y MEDIDAS PREVENTIVAS</h2><table><tr><th>Riesgo</th><th style="width:12%">Nivel</th><th>Medidas</th></tr>'+(r.rows||[]).map(function(x){return '<tr><td>'+esc(x.r)+'</td><td>'+esc(x.l)+'</td><td>'+esc(x.m)+'</td></tr>';}).join('')+'</table>'+
    '<table class="sg" style="margin-top:16px"><tr><th>Realizado</th><th>Revisado</th><th>Validado</th></tr><tr><td>'+esc(p.made||'')+'</td><td>'+esc(p.rev||'')+'</td><td>'+esc(p.val||'')+'</td></tr></table>'+
    '<p>'+esc(coName())+', '+esc(coPlace())+', a '+(p.date?fDMY(p.date):fDMY(prToday()))+'</p><script>window.print()<\/script></body></html>');w.document.close();};

