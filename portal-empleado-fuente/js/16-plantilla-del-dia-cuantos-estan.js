/* ===== 19) Plantilla del día: cuántos están de baja, de vacaciones, con otro permiso y % (RR. HH. todo; director, sus secciones) ===== */
function absLink(){return '<a href="#" data-go="plantilla">📊 Presencia</a>';}
function absDate(){return S.ui.absDate||isoD(today());}
function absLoad(d){S._abs={date:d,loading:true};
  rpc('p_absence',{p_date:d}).then(function(rows){if(!S._abs||S._abs.date!==d)return;S._abs={date:d,rows:rows||[]};if(S.ui.view==='plantilla')remoteRender();},
    function(e){if(!S._abs||S._abs.date!==d)return;S._abs={date:d,err:(e&&e.message)||'error'};if(S.ui.view==='plantilla')remoteRender();});}
function pct(n,t){return t?Math.round(n*1000/t)/10:0;}
function pctTxt(n,t){return t?String(pct(n,t)).replace('.',',')+' %':'—';}
function absNames(d){if(role()!=='hr')return '';var g={baja:[],vac:[],otros:[]},seen={};
  S.leaves.filter(function(l){return l.status==='Aprobada'&&l.start<=d&&(l.end||l.start)>=d;})
    .sort(function(a,b){var o={'Baja médica':0,'Vacaciones':1};return (o[a.kind]!=null?o[a.kind]:2)-(o[b.kind]!=null?o[b.kind]:2);})
    .forEach(function(l){if(seen[l.eid])return;seen[l.eid]=1;var e=byId(S.employees,l.eid);if(!e||e.active===0)return;var t=l.kind==='Baja médica'?'baja':l.kind==='Vacaciones'?'vac':'otros';g[t].push(e.name+(e.center?' · '+e.center:'')+(t==='otros'?' ('+l.kind+')':'')+' — hasta el '+fDMY(l.end||l.start));});
  function box(k,lbl){return g[k].length?'<details class="abs-names"><summary>'+lbl+' ('+g[k].length+')</summary><ul>'+g[k].sort().map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></details>':'';}
  var h=box('baja','🤒 De baja')+box('vac','🏖️ De vacaciones')+box('otros','📝 Otros permisos');
  return h?'<section class="card"><h2>Quién falta</h2><p class="muted" style="font-size:13px">Solo lo ve RR. HH. Los directores ven únicamente los números.</p>'+h+'</section>':'';}
function vAusHoy(){var d=absDate(),r=role();
  if(!S._abs||S._abs.date!==d)absLoad(d);var A=S._abs||{};
  var dt=parseD(d),wd=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][dt.getDay()];
  var head='<div class="card-title-row"><div><h1>📊 Presencia</h1><p class="muted">Cuántas personas están de baja, de vacaciones o con otro permiso, y qué porcentaje de la plantilla supone.'+(r==='dir'||r==='sup'?' Solo tus secciones: <b>'+esc(((S.session||{})[r]||[]).join(', ')||'ninguna')+'</b>.':'')+'</p></div></div>'+
    '<div class="abs-nav"><button class="ghost" data-act="absday" data-d="-1">‹</button><input type="date" id="absdate" value="'+d+'"><button class="ghost" data-act="absday" data-d="1">›</button>'+(d!==isoD(today())?'<button data-act="absday" data-d="0">Hoy</button>':'')+'<span class="muted"><span>'+capF(wd)+'</span> '+esc(fDMY(d))+'</span></div>';
  if(A.loading)return head+'<section class="card"><p class="muted">Cargando…</p></section>';
  if(A.err)return head+'<section class="card"><div class="flash error">No se han podido cargar los datos: '+esc(A.err)+'</div><button data-act="absretry">Reintentar</button></section>';
  var rows=A.rows||[];if(!rows.length)return head+'<section class="card"><p class="muted">'+(r==='dir'||r==='sup'?'No hay personas en tus secciones o no tienes secciones asignadas. RR. HH. las asigna en tu ficha.':'No hay personal dado de alta.')+'</p></section>';
  var T={total:0,baja:0,vac:0,otros:0};rows.forEach(function(x){['total','baja','vac','otros'].forEach(function(k){T[k]+=+x[k]||0;});});
  var aus=T.baja+T.vac+T.otros,pres=T.total-aus;
  function kpi(lbl,n,cls,sub){return '<div class="abs-kpi '+cls+'"><small>'+lbl+'</small><b>'+n+'</b><span>'+sub+'</span></div>';}
  var kp='<div class="abs-kpis">'+kpi('Plantilla',T.total,'k-tot','personas')+kpi('🤒 De baja',T.baja,'k-baja',pctTxt(T.baja,T.total))+kpi('🏖️ De vacaciones',T.vac,'k-vac',pctTxt(T.vac,T.total))+kpi('📝 Otros permisos',T.otros,'k-otr',pctTxt(T.otros,T.total))+kpi('✅ Disponibles',pres,'k-pres',pctTxt(pres,T.total))+kpi('Total ausentes',aus,'k-aus',pctTxt(aus,T.total)+' de la plantilla')+'</div>';
  function bar(x){var t=+x.total||0;if(!t)return '';return '<div class="abs-bar" title="Baja '+pctTxt(x.baja,t)+' · Vacaciones '+pctTxt(x.vac,t)+' · Otros '+pctTxt(x.otros,t)+'"><i class="b-baja" style="width:'+pct(x.baja,t)+'%"></i><i class="b-vac" style="width:'+pct(x.vac,t)+'%"></i><i class="b-otr" style="width:'+pct(x.otros,t)+'%"></i></div>';}
  function tr(x,tot){var t=+x.total||0,a=(+x.baja||0)+(+x.vac||0)+(+x.otros||0);return '<tr'+(tot?' class="abs-total"':'')+'><td><b>'+esc(tot?'Total':x.section)+'</b>'+bar(x)+'</td><td>'+t+'</td><td>'+x.baja+' <small>'+pctTxt(x.baja,t)+'</small></td><td>'+x.vac+' <small>'+pctTxt(x.vac,t)+'</small></td><td>'+x.otros+' <small>'+pctTxt(x.otros,t)+'</small></td><td>'+(t-a)+' <small>'+pctTxt(t-a,t)+'</small></td><td><b class="'+(pct(a,t)>=20?'abs-hi':'')+'">'+pctTxt(a,t)+'</b></td></tr>';}
  var tbl='<section class="card"><h2>Por sección</h2><div style="overflow-x:auto"><table class="vac-table abs-table"><thead><tr><th>Sección</th><th>Plantilla</th><th>🤒 Baja</th><th>🏖️ Vacaciones</th><th>📝 Otros permisos</th><th>✅ Disponibles</th><th>% ausencia</th></tr></thead><tbody>'+
    rows.map(function(x){return tr(x,false);}).join('')+(rows.length>1?tr(Object.assign({section:'Total'},T),true):'')+'</tbody></table></div>'+
    '<div class="abs-legend"><span><i class="b-baja"></i>Baja</span><span><i class="b-vac"></i>Vacaciones</span><span><i class="b-otr"></i>Otros permisos (asuntos propios, permiso retribuido, cita médica…)</span></div>'+
    '<p class="muted" style="font-size:12px;margin-top:8px">Cuenta las ausencias <b>aprobadas</b> que incluyen ese día (las pendientes no). Si una persona tiene dos cosas el mismo día, cuenta una sola vez: primero baja, después vacaciones. Plantilla = cuentas activas del portal. Los porcentajes son sobre la plantilla de cada sección.</p></section>';
  return head+kp+absCal(d,rows)+absChart()+tbl+absNames(d)+absPeople(d,rows);}
C.absday=function(b){S.ui.absMonth=null;var n=+b.dataset.d;if(!n){S.ui.absDate=isoD(today());}else{var x=parseD(absDate());x.setDate(x.getDate()+n);S.ui.absDate=isoD(x);}stay();};
C.absretry=function(){S._abs=null;stay();};
document.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='absdate'&&/^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)){S.ui.absDate=ev.target.value;S.ui.absMonth=null;stay();}});
/* --- gráfica: evolución del % de ausencia (bajas, vacaciones, otros permisos) --- */
function absRange(){var m=S.ui.absRange||'30',t=today(),f,to;
  if(m==='mes'){f=new Date(t.getFullYear(),t.getMonth(),1);to=new Date(t.getFullYear(),t.getMonth()+1,0);}
  else if(m==='prox'){f=new Date(t);to=new Date(t);to.setDate(to.getDate()+30);}
  else if(m==='anio'){f=new Date(t.getFullYear(),0,1);to=new Date(t.getFullYear(),11,31);}
  else{f=new Date(t);f.setDate(f.getDate()-29);to=new Date(t);}
  return {mode:m,from:isoD(f),to:isoD(to)};}
function absRLoad(r){var key=r.from+'|'+r.to;S._absR={key:key,loading:true};
  rpc('p_absence_range',{p_from:r.from,p_to:r.to}).then(function(rows){if(!S._absR||S._absR.key!==key)return;S._absR={key:key,rows:rows||[]};if(S.ui.view==='plantilla')remoteRender();},
    function(e){if(!S._absR||S._absR.key!==key)return;S._absR={key:key,err:(e&&e.message)||'error'};if(S.ui.view==='plantilla')remoteRender();});}
function absChart(){var r=absRange(),key=r.from+'|'+r.to;if(!S._absR||S._absR.key!==key)absRLoad(r);var R=S._absR||{};
  var modes=[['30','Últimos 30 días'],['mes','Este mes'],['prox','Próximos 30 días'],['anio','Este año (por meses)']];
  var head='<div class="abs-ch-head"><h2>📈 Evolución</h2><div class="abs-ch-btns">'+modes.map(function(m){return '<button class="'+(r.mode===m[0]?'on':'ghost')+'" data-act="absrange" data-v="'+m[0]+'">'+m[1]+'</button>';}).join('')+'</div>';
  if(R.loading)return '<section class="card">'+head+'</div><p class="muted">Cargando…</p></section>';
  if(R.err)return '<section class="card">'+head+'</div><div class="flash error">No se ha podido cargar la gráfica: '+esc(R.err)+'</div></section>';
  var rows=R.rows||[],secs={};rows.forEach(function(x){secs[x.section]=1;});secs=Object.keys(secs).sort();
  var sel=S.ui.absSec&&secs.indexOf(S.ui.absSec)>=0?S.ui.absSec:'';
  head+='<select id="abssec" class="abs-ch-sec"><option value="">Todas las secciones</option>'+secs.map(function(s){return '<option'+(s===sel?' selected':'')+'>'+esc(s)+'</option>';}).join('')+'</select></div>';
  var by={};rows.forEach(function(x){if(sel&&x.section!==sel)return;var k=r.mode==='anio'?x.d.slice(0,7):x.d;var b=by[k]||(by[k]={t:0,b:0,v:0,o:0,n:{}});b.t+=+x.total;b.b+=+x.baja;b.v+=+x.vac;b.o+=+x.otros;b.n[x.d]=1;});
  var keys=Object.keys(by).sort();if(!keys.length)return '<section class="card">'+head+'<p class="muted">Sin datos.</p></section>';
  var pts=keys.map(function(k){var b=by[k];return {k:k,b:pct(b.b,b.t),v:pct(b.v,b.t),o:pct(b.o,b.t),t:b.t/Object.keys(b.n).length};});
  var mx=Math.max(5,Math.ceil(Math.max.apply(null,pts.map(function(p){return p.b+p.v+p.o;}))/5)*5);
  var W=Math.max(640,pts.length*22+60),H=240,L=40,B=34,T=12,cw=(W-L-10)/pts.length,bw=Math.max(4,Math.min(26,cw*0.7)),ty=function(v){return T+(H-T-B)*(1-v/mx);},ts=isoD(today());
  var MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  var svg='<svg class="abs-svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Evolución del porcentaje de ausencia">';
  for(var g=0;g<=mx;g+=mx<=10?2:5){svg+='<line x1="'+L+'" x2="'+(W-6)+'" y1="'+ty(g)+'" y2="'+ty(g)+'" stroke="#e5e7eb"/><text x="'+(L-6)+'" y="'+(ty(g)+4)+'" text-anchor="end" font-size="11" fill="#6b7280">'+g+' %</text>';}
  pts.forEach(function(p,i){var x=L+i*cw+(cw-bw)/2,y0=ty(0),parts=[[p.b,'#dc2626','Baja'],[p.v,'#0284c7','Vacaciones'],[p.o,'#d97706','Otros permisos']];
    var lbl=r.mode==='anio'?MN[+p.k.slice(5,7)-1]:p.k.slice(8,10)+'/'+p.k.slice(5,7),tot=Math.round((p.b+p.v+p.o)*10)/10;
    var isT=r.mode!=='anio'&&p.k===ts,wd=r.mode!=='anio'&&[0,6].indexOf(parseD(p.k).getDay())>=0;
    if(isT)svg+='<rect x="'+(L+i*cw)+'" y="'+T+'" width="'+cw+'" height="'+(H-T-B)+'" fill="#fff7d6"/>';
    svg+='<g><title>'+(r.mode==='anio'?MN[+p.k.slice(5,7)-1]+' '+p.k.slice(0,4)+' (media diaria)':fDMY(p.k))+' · ausencia '+String(tot).replace('.',',')+' %\nBaja '+String(p.b).replace('.',',')+' % · Vacaciones '+String(p.v).replace('.',',')+' % · Otros '+String(p.o).replace('.',',')+' %</title>';
    parts.forEach(function(q){if(!q[0])return;var h=ty(0)-ty(q[0]);svg+='<rect x="'+x+'" y="'+(y0-h)+'" width="'+bw+'" height="'+h+'" fill="'+q[1]+'"'+(wd?' opacity=".55"':'')+'/>';y0-=h;});
    svg+='<rect x="'+(L+i*cw)+'" y="'+T+'" width="'+cw+'" height="'+(H-T-B)+'" fill="transparent"/></g>';
    if(r.mode==='anio'||pts.length<=16||i%Math.ceil(pts.length/16)===0||isT)svg+='<text x="'+(L+i*cw+cw/2)+'" y="'+(H-B+15)+'" text-anchor="middle" font-size="10.5" fill="'+(isT?'#b45309':'#4a5568')+'"'+(isT?' font-weight="bold"':'')+'>'+(isT?'Hoy':lbl)+'</text>';});
  svg+='<line x1="'+L+'" x2="'+(W-6)+'" y1="'+ty(0)+'" y2="'+ty(0)+'" stroke="#9ca3af"/></svg>';
  var avg=pts.reduce(function(a,p){return a+p.b+p.v+p.o;},0)/pts.length,pk=pts.reduce(function(a,p){return (p.b+p.v+p.o)>(a.b+a.v+a.o)?p:a;},pts[0]);
  return '<section class="card">'+head+'<div class="abs-ch-sum"><span>Media: <b>'+String(Math.round(avg*10)/10).replace('.',',')+' %</b></span><span>Pico: <b>'+String(Math.round((pk.b+pk.v+pk.o)*10)/10).replace('.',',')+' %</b> '+(r.mode==='anio'?MN[+pk.k.slice(5,7)-1]:fDMY(pk.k))+'</span></div>'+
    '<div class="abs-ch-wrap">'+svg+'</div>'+(function(){setTimeout(function(){var g=document.querySelector('.abs-svg'),w=g&&g.parentElement;if(w&&w.scrollWidth>w.clientWidth){var tl=g.querySelector('[data-today]');w.scrollLeft=tl?Math.max(0,(+tl.getAttribute('data-today'))*w.scrollWidth/(+g.getAttribute('width'))-w.clientWidth/2):(r.from>=isoD(today())?0:w.scrollWidth);}},0);return '';})()+'<div class="abs-legend"><span><i class="b-baja"></i>Baja</span><span><i class="b-vac"></i>Vacaciones</span><span><i class="b-otr"></i>Otros permisos</span></div>'+
    '<p class="muted" style="font-size:12px;margin-top:6px">% de la plantilla ausente cada día (ausencias aprobadas). '+(r.mode==='anio'?'Cada barra es la media diaria del mes. ':'Fines de semana más claros. ')+(r.mode==='prox'?'Los días futuros muestran lo que ya está aprobado (vacaciones, bajas con fecha de fin…). ':'')+'Se calcula con la plantilla actual del portal. Pasa el ratón (o mantén el dedo) sobre una barra para ver el detalle.</p></section>';}
C.absrange=function(b){S.ui.absRange=b.dataset.v;stay();};
document.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='abssec'){S.ui.absSec=ev.target.value;stay();}});
/* --- personas de una sección por turno (mañana, tarde, noche): RR. HH., directores y encargados de esa sección --- */
var TURNOS=[['M','🌅 Mañana'],['T','🌇 Tarde'],['N','🌙 Noche'],['P','🔁 Partido (mañana y tarde)'],['O','🕘 Otro horario'],['L','Libre hoy'],['X','Sin turno asignado']];
function turnoCls(s){var n=String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');if(!n.trim())return 'X';
  if(/libre|descanso|festiv/.test(n))return 'L';if(/partid|manana.{0,4}tarde|central|jornada completa/.test(n))return 'P';if(/otro horario|horario especial/.test(n))return 'O';if(/noche|nit|noct/.test(n))return 'N';if(/tarde|tarda/.test(n))return 'T';if(/manana|mati|mati|dia\b/.test(n))return 'M';return 'O';}
function personTurno(p){if(p.shift){var c=turnoCls(p.shift);if(c==='O'&&p.hs){var h=+String(p.hs).slice(0,2);c=h>=4&&h<12?'M':h>=12&&h<20?'T':'N';}return c;}return turnoCls(p.turno);}
function absPLoad(d,sec){var key=d+'|'+sec;S._absP={key:key,loading:true};
  rpc('p_absence_people',{p_date:d,p_sec:sec}).then(function(rows){if(!S._absP||S._absP.key!==key)return;S._absP={key:key,rows:rows||[]};if(S.ui.view==='plantilla')remoteRender();},
    function(e){if(!S._absP||S._absP.key!==key)return;S._absP={key:key,err:(e&&e.message)||'error'};if(S.ui.view==='plantilla')remoteRender();});}
function absPeople(d,secRows){var secs=secRows.map(function(x){return x.section;});if(!secs.length)return '';
  var sec=secs.indexOf(S.ui.absPSec)>=0?S.ui.absPSec:secs[0],key=d+'|'+sec;if(!S._absP||S._absP.key!==key)absPLoad(d,sec);var P=S._absP||{},hr=role()==='hr';
  var fil=S.ui.absPF||'',only=!!S.ui.absPOnly;
  var head='<div class="abs-ch-head"><h2>👥 Personal por turno <small class="muted absp-day">'+esc(fDMY(d))+'</small></h2><select id="abspsec" class="abs-ch-sec">'+secs.map(function(s){return '<option'+(s===sec?' selected':'')+'>'+esc(s)+'</option>';}).join('')+'</select></div>';
  if(P.loading)return '<section class="card" id="absp">'+head+'<p class="muted">Cargando…</p></section>';
  if(P.err)return '<section class="card" id="absp">'+head+'<div class="flash error">No se ha podido cargar: '+esc(P.err)+(/p_absence_people/.test(P.err)?' (falta actualizar la base de datos)':'')+'</div></section>';
  var ppl=P.rows||[],g={};ppl.forEach(function(p){var c=personTurno(p);(g[c]=g[c]||[]).push(p);});
  var tabs='<div class="abs-ch-btns absp-tabs"><button class="'+(!fil?'on':'ghost')+'" data-act="abspf" data-v="">Todos los turnos</button>'+TURNOS.filter(function(t){return g[t[0]]||'MTN'.indexOf(t[0])>=0;}).map(function(t){var l=g[t[0]]||[],f=l.filter(function(p){return p.t;}).length;return '<button class="'+(fil===t[0]?'on':'ghost')+'" data-act="abspf" data-v="'+t[0]+'">'+t[1]+' <small>'+l.length+(f?' · '+f+(f===1?' falta':' faltan'):'')+'</small></button>';}).join('')+
    '<input type="search" id="abspq" class="absp-q" placeholder="🔎 Buscar persona o nº…" value="'+esc(S.ui.absPQ||'')+'" autocomplete="off"><label class="absp-only"><input type="checkbox" id="absponly"'+(only?' checked':'')+'> Solo quien falta</label></div>';
  function st(p){if(p.t==='baja')return '<span class="absp-st s-baja">🤒 Baja</span>';if(p.t==='vac')return '<span class="absp-st s-vac">🏖️ Vacaciones</span>';if(p.t)return '<span class="absp-st s-otr">📝 '+esc(p.kind||'Permiso')+'</span>';return '<span class="absp-st s-ok">✅ Trabaja</span>';}
  function row(p){var tsel=hr?'<select class="absp-tsel" data-eid="'+p.eid+'" title="Turno fijo de esta persona">'+(function(){var o=['','Mañana','Tarde','Noche','Partido (mañana y tarde)'],cur=p.turno||'',h=o.map(function(v){return '<option value="'+v+'"'+(cur===v?' selected':'')+'>'+(v||'— turno —')+'</option>';}).join('');if(cur&&o.indexOf(cur)<0)h+='<option selected value="'+esc(cur)+'">'+esc(cur)+'</option>';return h+'<option value="__otro">🕘 Otro horario…</option>';})()+'</select>':'';
    var hay=absNrm((p.name||'')+' '+(p.no||''));return '<div class="absp-row'+(p.t?' is-out':'')+'" data-q="'+esc(hay)+'"'+(absPHide(hay)?' style="display:none"':'')+'><div><b>'+esc(p.name||('Nº '+p.no))+'</b><small class="muted"> · nº '+esc(p.no)+(p.shift?' · '+esc(p.shift)+(p.hs?' '+esc(p.hs)+'–'+esc(p.he||''):''):(p.turno&&personTurno(p)==='O'?' · '+esc(p.turno):''))+'</small></div><div class="absp-r">'+st(p)+(p.t&&p.hasta?'<small class="muted">hasta el '+esc(fDMY(p.hasta))+'</small>':'')+tsel+'</div></div>';}
  var cols=TURNOS.filter(function(t){return (!fil||fil===t[0])&&(g[t[0]]||[]).length;}).map(function(t){var l=g[t[0]].slice().sort(function(a,b){return (!!b.t)-(!!a.t)||String(a.name).localeCompare(String(b.name));}),f=l.filter(function(p){return p.t;});
    var show=only?f:l;return '<div class="absp-col"><div class="absp-ch"><b>'+t[1]+'</b><span>'+l.length+(l.length===1?' persona':' personas')+' · <b class="'+(f.length?'abs-hi':'')+'">'+f.length+(f.length===1?' falta':' faltan')+'</b> · '+(l.length-f.length)+(l.length-f.length===1?' trabaja':' trabajan')+'</span></div>'+(show.map(row).join('')||'<p class="muted" style="padding:8px">Nadie falta en este turno.</p>')+'</div>';}).join('');
  var noT=(g.X||[]).length;if(S.ui.absPQ)setTimeout(absPFilterDom,0);if(S.ui.absScroll){S.ui.absScroll=false;setTimeout(function(){var x=document.getElementById('absp');if(x)x.scrollIntoView({behavior:'smooth',block:'start'});},50);}
  return '<section class="card" id="absp">'+head+tabs+'<div class="absp-grid">'+(cols||'<p class="muted">Nadie en esta sección.</p>')+'</div><p class="muted" id="abspnone" style="display:none">Nadie coincide con la búsqueda.</p>'+
    '<p class="muted" style="font-size:12px;margin-top:8px">El turno sale del horario de ese día («Turnos»); si no hay, del turno fijo de la persona. '+(noT?'<b>'+noT+' persona'+(noT>1?'s':'')+' sin turno asignado</b>'+(hr?': pónselo con el desplegable de cada persona.':': RR. HH. tiene que ponérselo.'):'')+' Solo se ven las ausencias aprobadas; no se muestra el motivo de la baja.</p></section>';}
function absNrm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function absPHide(h){var w=absNrm(S.ui.absPQ).trim().split(/\s+/).filter(Boolean);return w.length&&!w.every(function(x){return h.indexOf(x)>=0;});}
function absPFilterDom(){var box=document.getElementById('absp');if(!box)return;var n=0;[].forEach.call(box.querySelectorAll('.absp-row'),function(r){var h=absPHide(r.getAttribute('data-q')||'');r.style.display=h?'none':'';if(!h)n++;});
  [].forEach.call(box.querySelectorAll('.absp-col'),function(c){var v=[].some.call(c.querySelectorAll('.absp-row'),function(r){return r.style.display!=='none';});c.style.display=v||!S.ui.absPQ?'':'none';});
  var m=document.getElementById('abspnone');if(m)m.style.display=n||!S.ui.absPQ?'none':'';}
document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='abspq'){S.ui.absPQ=ev.target.value;absPFilterDom();}});
C.abspf=function(b){S.ui.absPF=b.dataset.v;stay();};
document.addEventListener('change',function(ev){var t=ev.target;if(!t)return;
  if(t.id==='abspsec'){S.ui.absPSec=t.value;S.ui.absPF='';stay();}
  else if(t.id==='absponly'){S.ui.absPOnly=t.checked;stay();}
  else if(t.classList&&t.classList.contains('absp-tsel')){var eid=+t.dataset.eid,e=byId(S.employees,eid);if(!e){flash('No se encuentra la persona.','error');return;}
    var v=t.value;if(v==='__otro'){var hh=prompt('Horario de '+e.name+' (por ejemplo: 9:00 a 17:00, o 7:00-13:00 y 15:00-18:00):','');if(hh==null||!hh.trim()){stay();return;}v='Otro horario '+hh.trim();}t.value=v;e.turno=v;if(S._absP&&S._absP.rows)S._absP.rows.forEach(function(p){if(p.eid===eid)p.turno=v;});flash('Turno guardado: '+e.name+' → '+(v||'sin turno'),'success');stay();}});

/* --- calendario del mes: % de ausencia por día; al pulsar un día se ve abajo quién hay en la sección --- */
function absCal(d,secRows){var mon=S.ui.absMonth||d.slice(0,7),y=+mon.slice(0,4),m=+mon.slice(5,7)-1,first=new Date(y,m,1),last=new Date(y,m+1,0),from=isoD(first),to=isoD(last),key=from+'|'+to;
  if(!S._absM||S._absM.key!==key){S._absM={key:key,loading:true};rpc('p_absence_range',{p_from:from,p_to:to}).then(function(r){if(S._absM&&S._absM.key===key){S._absM={key:key,rows:r||[]};if(S.ui.view==='plantilla')remoteRender();}},function(e){if(S._absM&&S._absM.key===key){S._absM={key:key,err:(e&&e.message)||'error'};if(S.ui.view==='plantilla')remoteRender();}});}
  var M=S._absM,secs=secRows.map(function(x){return x.section;}),sec=secs.indexOf(S.ui.absCSec)>=0?S.ui.absCSec:'';
  var MN=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  var head='<div class="abs-ch-head"><h2>🗓️ Calendario</h2><div class="abs-ch-btns"><button class="ghost" data-act="absmon" data-d="-1">‹</button><b class="abs-cal-m">'+MN[m]+' '+y+'</b><button class="ghost" data-act="absmon" data-d="1">›</button></div><select id="abscsec" class="abs-ch-sec"><option value="">Todas mis secciones</option>'+secs.map(function(x){return '<option'+(x===sec?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select></div>';
  if(M.loading)return '<section class="card">'+head+'<p class="muted">Cargando…</p></section>';
  if(M.err)return '<section class="card">'+head+'<div class="flash error">No se ha podido cargar: '+esc(M.err)+'</div></section>';
  var by={};(M.rows||[]).forEach(function(x){if(sec&&x.section!==sec)return;var b=by[x.d]||(by[x.d]={t:0,b:0,v:0,o:0});b.t+=+x.total;b.b+=+x.baja;b.v+=+x.vac;b.o+=+x.otros;});
  var ts=isoD(today()),off=(first.getDay()+6)%7,cells='';
  ['L','M','X','J','V','S','D'].forEach(function(w){cells+='<div class="abs-cal-w">'+w+'</div>';});
  for(var i=0;i<off;i++)cells+='<div class="abs-cal-e"></div>';
  for(var dd=1;dd<=last.getDate();dd++){var k=isoD(new Date(y,m,dd)),b=by[k]||{t:0,b:0,v:0,o:0},a=b.b+b.v+b.o,p=b.t?a*100/b.t:0,wk=[0,6].indexOf(new Date(y,m,dd).getDay())>=0;
    var bg=a?'rgba(220,38,38,'+Math.min(.12+p/40,.75).toFixed(2)+')':'#fff';
    cells+='<button class="abs-cal-d'+(k===d?' on':'')+(k===ts?' today':'')+(wk?' wk':'')+'" data-act="absday2" data-d="'+k+'" style="background:'+bg+'" title="'+esc(fDMY(k))+' · faltan '+a+' de '+b.t+(a?' (baja '+b.b+', vacaciones '+b.v+', otros '+b.o+')':'')+'"><span class="n">'+dd+'</span>'+(a?'<span class="p">'+String(Math.round(p*10)/10).replace('.',',')+' %</span><span class="c">'+(b.b?'🤒'+b.b+' ':'')+(b.v?'🏖️'+b.v+' ':'')+(b.o?'📝'+b.o:'')+'</span>':'<span class="p ok">—</span>')+'</button>';}
  return '<section class="card">'+head+'<div class="abs-cal">'+cells+'</div><p class="muted" style="font-size:12px;margin-top:8px">Cuanto más rojo, más gente falta ese día. <b>Pulsa un día</b> para ver abajo, en «👥 Personal por turno», quién falta y quién trabaja en cada sección.</p></section>';}
C.absmon=function(b){var mon=S.ui.absMonth||absDate().slice(0,7),y=+mon.slice(0,4),m=+mon.slice(5,7)-1+(+b.dataset.d);var x=new Date(y,m,1);S.ui.absMonth=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');stay();};
C.absday2=function(b){S.ui.absDate=b.dataset.d;S.ui.absMonth=b.dataset.d.slice(0,7);if(S.ui.absCSec)S.ui.absPSec=S.ui.absCSec;S.ui.absScroll=true;stay();};
document.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='abscsec'){S.ui.absCSec=ev.target.value;if(ev.target.value)S.ui.absPSec=ev.target.value;stay();}});

