/* ===== 15) Sábados: el trabajador pide desde el calendario → lo autoriza el encargado de su sección → autorización final del director ===== */
var MODE_INFO={employee:['👤','Mi portal personal','Turnos, nóminas, vacaciones, ausencias, tickets a RR. HH.…'],hr:['🗂️','Recursos Humanos','Gestión del personal'],committee:['👥','Portal del comité de empresa','Información para la plantilla, consultas y horas sindicales'],sup:['🧭','Portal de encargado','Autorizar los sábados de tus secciones'],dir:['🎯','Portal de dirección','Autorización final de los sábados de tu área']};
function modeChoices(){var s=S.session;if(!s)return [];var c=[s.realRole==='hr'?'hr':'employee'];if(s.realRole==='committee')c.push('committee');if((s.sup||[]).length)c.push('sup');if((s.dir||[]).length)c.push('dir');return c;}
function vModeChoice(){var u=me()||{};
  return '<div class="login-page"><div class="login-card mode-card"><div class="crest big">G</div><h1>Hola, '+esc(String(u.name||'').split(' ')[0]||'')+'</h1><p>Tienes más de un acceso. ¿Cómo quieres entrar?</p>'+
  modeChoices().map(function(c){var i=MODE_INFO[c];return '<button class="mode-btn" data-act="cmode" data-v="'+c+'"><span>'+i[0]+'</span><b>'+i[1]+'</b><small>'+i[2]+'</small></button>';}).join('')+
  '<p class="muted" style="font-size:13px;margin-top:14px">Dentro del portal puedes cambiar de uno a otro cuando quieras desde el menú.</p><button class="ghost" data-act="logout" style="margin-top:6px">Cerrar sesión</button></div></div>';}
C.cmode=function(b){var v=b.dataset.v;if(modeChoices().indexOf(v)<0)return;var was=S.session.mode;S.session.mode=v;S.session.role=v;S.ui.cmode=v;S.ui.view='inicio';if(was)flash('Estás en: '+MODE_INFO[v][1]+'.','success');render();};
C.cswitch=function(){var ch=modeChoices(),i=ch.indexOf(role());C.cmode({dataset:{v:ch[(i+1)%ch.length]}});};
function modeSwitchLinks(){var r=role();return modeChoices().filter(function(c){return c!==r;}).map(function(c){return '<a href="#" data-act="cmode" data-v="'+c+'" class="nav-switch">⇄ '+(c==='employee'?'Ir a mi portal personal':c==='hr'?'Ir a Recursos Humanos':'Ir al '+MODE_INFO[c][1].charAt(0).toLowerCase()+MODE_INFO[c][1].slice(1))+'</a>';}).join('');}

function satSt(x){return x.status||'Pendiente encargado';}
function secNorm(s){return String(s||'').trim().toLowerCase();}
function inScope(sec,arr){sec=secNorm(sec);return !!sec&&(arr||[]).some(function(a){return secNorm(a)===sec;});}
function satScope(){var s=S.session||{},r=role();return r==='sup'?(s.sup||[]):r==='dir'?(s.dir||[]):[];}
function satNeed(){var r=role();return r==='sup'?'Pendiente encargado':r==='dir'?'Pendiente director':null;}
function satPendingCount(){var r=role();if(r==='hr')return S.satreq.filter(function(x){return /^Pendiente/.test(satSt(x));}).length;var need=satNeed(),sc=satScope();if(!need)return 0;return S.satreq.filter(function(x){return satSt(x)===need&&inScope(x.section,sc);}).length;}
function satLink(){var n=satPendingCount();return '<a href="#" data-go="sabados">'+(role()==='hr'?'Sábados':'Sábados por autorizar')+(n?' <span class="badge-amber">'+n+'</span>':'')+'</a>';}
function satChip(x){var st=satSt(x);return chip(st==='Autorizada'?'Autorizada':st==='Rechazada'?'Rechazada':st);}
function satSteps(x){var st=satSt(x),rej=st==='Rechazada';
  var enc=x.supBy?((rej&&!x.dirBy)?'⛔':'✅')+' Encargado: '+esc(x.supBy):(rej?'—':'⏳ Falta el encargado');
  var dir=x.dirBy?(rej?'⛔':'✅')+' Director: '+esc(x.dirBy):(rej?'—':(st==='Pendiente director'?'⏳ Falta el director':'⏳ Después, el director'));
  return '<div class="sat-steps"><span>📝 Pedido'+(x.created?' el '+esc(String(x.created).slice(8,10)+'/'+String(x.created).slice(5,7)):'')+'</span><span>'+enc+'</span><span>'+dir+'</span></div>'+
    (x.supNote?'<div class="lv-note">💬 Encargado: '+esc(x.supNote)+'</div>':'')+(x.dirNote?'<div class="lv-note">💬 Director: '+esc(x.dirNote)+'</div>':'');}

/* --- trabajador: desde el calendario --- */
function satCell(k){if(role()!=='employee')return '';var d=parseD(k);if(d.getDay()!==6)return '';
  if(S.ui.satMode&&(S.ui.satSel||{})[k])return '<span class="vac-tag sel">Marcado</span>';
  var u=me(),x=S.satreq.filter(function(r){return r.eid===u.id&&r.date===k;}).sort(function(a,b){return satSt(a)==='Rechazada'?1:-1;})[0];
  if(!x)return S.ui.satMode&&k>=isoD(today())?'<span class="sat-tag can">＋ Pedir</span>':'';
  var st=satSt(x);return '<span class="sat-tag '+(st==='Autorizada'?'ok':st==='Rechazada'?'no':'pend')+'">'+(st==='Autorizada'?'🛠️ Trabajas':st==='Rechazada'?'Sábado rechazado':'Sábado pedido')+'</span>';}
function satCard(){if(role()!=='employee')return '';var u=me();if(!u)return '';var ts=isoD(today());
  var mine=S.satreq.filter(function(x){return x.eid===u.id;}),up=mine.filter(function(x){return x.date>=ts;}).sort(function(a,b){return a.date<b.date?-1:1;}),past=mine.filter(function(x){return x.date<ts;}).sort(function(a,b){return a.date<b.date?1:-1;}).slice(0,6);
  function row(x){var st=satSt(x);return '<div class="lv-row"><div class="lv-main"><b>Sábado '+esc(fDMY(x.date))+'</b> '+satChip(x)+(x.note?'<p><small>Tu comentario: '+esc(x.note)+'</small></p>':'')+satSteps(x)+'</div>'+(/^Pendiente/.test(st)&&x.date>=ts?'<button class="ghost" data-act="satcancel" data-id="'+x.id+'">Anular</button>':'')+'</div>';}
  return '<section class="card sat-card"><div class="card-title-row"><h2>🛠️ Trabajar en sábado</h2>'+(S.ui.satMode?'':'<button data-act="satmode"'+(u.center?'':' disabled')+'>Pedir sábados</button>')+'</div>'+
    '<p class="muted">Marca en el calendario los sábados que quieres venir a trabajar. Primero lo autoriza el <b>encargado de tu sección</b> y después el <b>director</b>. Aquí verás en qué paso está.</p>'+
    (u.center?'':'<div class="flash error">No tienes sección asignada en el portal. Pide a RR. HH. que te la ponga para poder pedir sábados.</div>')+
    (up.length?up.map(row).join(''):'<p class="muted">No tienes peticiones de sábado.</p>')+(past.length?'<details><summary class="muted">Sábados anteriores</summary>'+past.map(row).join('')+'</details>':'')+'</section>';}
function satSticky(){if(!S.ui.satMode)return '';var ks=Object.keys(S.ui.satSel||{}).sort();
  return '<div class="vac-sticky sat-sticky"><span><b>'+ks.length+' sábado'+(ks.length===1?'':'s')+' marcado'+(ks.length===1?'':'s')+'</b>'+(ks.length?' · '+ks.map(fDMY).join(', '):' · pulsa los sábados en el calendario')+'</span><span class="sat-send"><input id="satnote" maxlength="200" placeholder="Comentario para el encargado (opcional)"><button class="ghost" data-act="satquit">Cancelar</button> <button data-act="satsend"'+(ks.length?'':' disabled')+'>Enviar petición</button></span></div>';}
function satToggle(k){var d=parseD(k);
  if(d.getDay()!==6){flash('Solo se pueden pedir sábados.','error');return stay();}
  if(k<isoD(today())){flash('Ese sábado ya ha pasado.','error');return stay();}
  var u=me();if(S.satreq.some(function(x){return x.eid===u.id&&x.date===k&&satSt(x)!=='Rechazada';})){flash('Ese sábado ya lo has pedido.','error');return stay();}
  S.ui.satSel=S.ui.satSel||{};if(S.ui.satSel[k])delete S.ui.satSel[k];else S.ui.satSel[k]=1;var y=window.scrollY;stay();window.scrollTo(0,y);}
C.satmode=function(){var u=me();if(!u||!u.center){flash('No tienes sección asignada: habla con RR. HH.','error');return stay();}S.ui.satMode=true;S.ui.satSel={};S.ui.vacMode=false;S.ui.vacSel={};stay();};
C.satquit=function(){S.ui.satMode=false;S.ui.satSel={};stay();};
C.satsend=function(){var u=me(),ks=Object.keys(S.ui.satSel||{}).sort();if(!ks.length)return;var n=document.getElementById('satnote'),note=n?n.value.trim():'';
  ks.forEach(function(k){S.satreq.push({id:nextId(),eid:u.id,date:k,status:'Pendiente encargado',note:note,section:u.center||'',created:nowStr()});});
  S.ui.satMode=false;S.ui.satSel={};flash('Petición enviada: '+ks.length+' sábado'+(ks.length===1?'':'s')+'. Ahora lo tiene que autorizar tu encargado y después el director.','success');stay();};
C.satcancel=function(b){var x=byId(S.satreq,+b.dataset.id);if(!x||!/^Pendiente/.test(satSt(x))||!confirm('¿Anular la petición del sábado '+fDMY(x.date)+'?'))return;S.satreq=S.satreq.filter(function(y){return y.id!==x.id;});flash('Petición anulada.','success');stay();};

/* --- encargado / director / RR. HH. --- */
function vSabados(){
  var r=role(),hr=r==='hr',need=satNeed(),sc=satScope(),tab=S.ui.satTab||'pend';
  var mine=hr?S.satreq.slice():S.satreq.filter(function(x){return inScope(x.section,sc);});
  var pend=mine.filter(function(x){return hr?/^Pendiente/.test(satSt(x)):satSt(x)===need;});
  var list=tab==='pend'?pend:mine.filter(function(x){return pend.indexOf(x)<0;});
  var groups={};list.forEach(function(x){(groups[x.date]=groups[x.date]||[]).push(x);});
  var dates=Object.keys(groups).sort();if(tab!=='pend')dates.reverse();
  var html=dates.slice(0,60).map(function(d){var g=groups[d].sort(function(a,b){var ea=byId(S.employees,a.eid)||{},eb=byId(S.employees,b.eid)||{};return String(a.section).localeCompare(String(b.section))||String(ea.name).localeCompare(String(eb.name));});
    return '<section class="card"><div class="sat-head"><h2>Sábado '+esc(fDMY(d))+'</h2><span class="muted">'+g.length+' persona'+(g.length===1?'':'s')+'</span>'+(tab==='pend'&&!hr&&g.length>1?'<button class="success" data-act="satall" data-d="'+d+'">'+(r==='dir'?'Autorizar todos':'Dar el visto bueno a todos')+'</button>':'')+'</div>'+
    g.map(function(x){var e=byId(S.employees,x.eid)||{};return '<div class="lv-row"><div class="lv-main"><b>'+esc(e.name||'¿?')+'</b> <small class="muted">Nº '+esc(e.no||'')+' · '+esc(x.section||'Sin sección')+'</small> '+satChip(x)+(x.note?'<p><small>«'+esc(x.note)+'»</small></p>':'')+satSteps(x)+'</div>'+
      '<div class="lv-btns">'+(tab==='pend'&&!hr?'<button class="success" data-act="satok" data-id="'+x.id+'">'+(r==='dir'?'Autorizar':'Visto bueno')+'</button><button class="danger" data-act="satno" data-id="'+x.id+'">Rechazar</button>':'')+(hr?'<button class="ghost" data-act="satdel" data-id="'+x.id+'">Quitar</button>':'')+'</div></div>';}).join('')+'</section>';}).join('');
  var who=hr?'Todas las peticiones':r==='dir'?'Dirección':'Encargado';
  return '<h1>Sábados · '+who+'</h1><p class="muted">'+(hr?'Peticiones de todo el personal para trabajar en sábado.':'Tus secciones: <b>'+esc(sc.join(', ')||'ninguna')+'</b>.')+' Recorrido: el trabajador lo pide desde su calendario → el <b>encargado</b> de la sección da el visto bueno → el <b>director</b> del área da la autorización final.</p>'+
  '<div class="ctabs" style="margin:10px 0 14px"><button data-act="sattab" data-v="pend" class="'+(tab==='pend'?'on':'')+'">⏳ '+(hr?'Pendientes':'Por autorizar')+' <small>('+pend.length+')</small></button><button data-act="sattab" data-v="hist" class="'+(tab!=='pend'?'on':'')+'">Historial</button></div>'+
  (html||'<section class="card"><p class="muted">'+(tab==='pend'?(hr?'No hay peticiones pendientes.':'No tienes sábados por autorizar. ✅'):'Todavía no hay peticiones resueltas.')+'</p></section>');}
function satApprove(x){var r=role(),n=(me()||{}).name||'';
  if(r==='sup'&&satSt(x)==='Pendiente encargado'&&inScope(x.section,satScope())){x.status='Pendiente director';x.supBy=n;x.supAt=nowStr();return true;}
  if(r==='dir'&&satSt(x)==='Pendiente director'&&inScope(x.section,satScope())){x.status='Autorizada';x.dirBy=n;x.dirAt=nowStr();return true;}
  return false;}
C.sattab=function(b){S.ui.satTab=b.dataset.v;stay();};
C.satok=function(b){var x=byId(S.satreq,+b.dataset.id);if(x&&satApprove(x))flash(role()==='dir'?'Sábado autorizado.':'Visto bueno dado: ahora lo tiene que autorizar el director.','success');stay();};
C.satall=function(b){var d=b.dataset.d,need=satNeed(),sc=satScope(),g=S.satreq.filter(function(x){return x.date===d&&satSt(x)===need&&inScope(x.section,sc);});
  if(!g.length||!confirm((role()==='dir'?'¿Autorizar':'¿Dar el visto bueno a')+' las '+g.length+' peticiones del sábado '+fDMY(d)+'?'))return;var k=0;g.forEach(function(x){if(satApprove(x))k++;});flash(k+' peticiones '+(role()==='dir'?'autorizadas.':'con visto bueno.'),'success');stay();};
C.satno=function(b){var x=byId(S.satreq,+b.dataset.id);if(!x)return;var why=prompt('Motivo del rechazo (lo verá el trabajador). Puedes dejarlo en blanco:','');if(why===null)return;
  var r=role(),n=(me()||{}).name||'';
  if(r==='sup'&&satSt(x)==='Pendiente encargado'){x.status='Rechazada';x.supBy=n;x.supAt=nowStr();x.supNote=why.trim();}
  else if(r==='dir'&&satSt(x)==='Pendiente director'){x.status='Rechazada';x.dirBy=n;x.dirAt=nowStr();x.dirNote=why.trim();}else return;
  flash('Petición rechazada.','success');stay();};
C.satdel=function(b){var x=byId(S.satreq,+b.dataset.id);if(!x||!confirm('¿Quitar esta petición de sábado?'))return;S.satreq=S.satreq.filter(function(y){return y.id!==x.id;});stay();};

/* --- RR. HH.: asignar secciones a encargados y directores --- */
function allSections(){var m={};S.employees.forEach(function(e){[e.center].concat(e.supSecs||[],e.dirSecs||[]).forEach(function(s){s=String(s||'').trim();if(s&&!m[secNorm(s)])m[secNorm(s)]=s;});});return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return a.localeCompare(b);});}
function scopeChips(e){return ((e.supSecs||[]).length?' <span class="chip chip-pend">🧭 Encargado: '+esc(e.supSecs.join(', '))+'</span>':'')+((e.dirSecs||[]).length?' <span class="chip chip-ok">🎯 Director: '+esc(e.dirSecs.join(', '))+'</span>':'');}
function scopeForm(e){var secs=allSections();function boxes(nm,have){return secs.map(function(s){return '<label class="scope-chk"><input type="checkbox" name="'+nm+'" value="'+esc(s)+'"'+(inScope(s,have)?' checked':'')+'> '+esc(s)+'</label>';}).join('')||'<small class="muted">Aún no hay secciones en las fichas.</small>';}
  return '<details class="scope-box"><summary>🧭 Encargado / 🎯 director de secciones (sábados)</summary><form data-a="scopes" data-id="'+e.id+'"><div class="grid two" style="margin:8px 0"><div><b>Es encargado de:</b><div class="scope-list">'+boxes('sup',e.supSecs)+'</div><input name="supNew" placeholder="Otra sección (separa con comas)"></div><div><b>Es director de:</b><div class="scope-list">'+boxes('dir',e.dirSecs)+'</div><input name="dirNew" placeholder="Otra sección (separa con comas)"></div></div><button>Guardar secciones</button></form></details>';}
A.scopes=function(f,form){var e=byId(S.employees,+form.dataset.id);if(!e)return stay();
  function pick(nm,extra){var a=[].map.call(form.querySelectorAll('input[name='+nm+']:checked'),function(i){return i.value;});String(extra||'').split(',').forEach(function(s){s=s.trim();if(s)a.push(s);});return a;}
  var sup=pick('sup',f.supNew),dir=pick('dir',f.dirNew);
  rpc('p_set_scopes',{p_target:e.id,p_sup:sup,p_dir:dir}).then(function(){return fullLoad();}).then(function(){flash('Secciones guardadas para '+e.name+'. '+(sup.length||dir.length?'Al volver a entrar le saldrá la opción de portal de '+(sup.length?'encargado':'')+(sup.length&&dir.length?' y de ':'')+(dir.length?'dirección':'')+'.':''),'success');stay();},function(x){flash('No se ha podido guardar: '+(x.message||x),'error');stay();});};

