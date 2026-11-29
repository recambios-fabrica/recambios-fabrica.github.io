/* ---------- 1) Accidentes e incidentes ---------- */
var INC_KINDS=[['Accidente','Alguien se ha hecho daño'],['Casi accidente','Ha estado a punto de pasar algo, sin daños'],['Situación peligrosa','Algo que puede causar un accidente']];
var INC_CLAS=['Accidente con baja','Accidente sin baja','Accidente in itinere','Enfermedad profesional','Incidente sin daños','Condición o acto inseguro'];
function incIsAcc(x){return /^Accidente/.test(x.clas||x.kind||'');}
function incAll(){return (S.incidents||[]).slice().sort(function(a,b){return String(b.date+(b.time||'')).localeCompare(String(a.date+(a.time||'')));});}
function incMine(){var u=me()||{};return incAll().filter(function(x){return +x.eid===+u.id;});}
function incChip(x){return x.status==='Cerrado'?'<span class="chip chip-ok">Cerrado</span>':x.status==='En investigación'?'<span class="chip chip-wait">En investigación</span>':'<span class="chip chip-no">Abierto</span>';}
function incKindChip(x){return '<span class="chip '+(x.kind==='Accidente'?'chip-no':x.kind==='Casi accidente'?'chip-pend':'chip-info')+'">'+esc(x.clas||x.kind)+'</span>';}
function incOpenCount(){return (S.incidents||[]).filter(function(x){return x.status!=='Cerrado';}).length;}
function incMeasuresPend(){var n=0;(S.incidents||[]).forEach(function(x){(x.measures||[]).forEach(function(m){if(!m.done)n++;});});return n;}
function incDaysNoLost(){if(typeof SAFETY!=='undefined'&&SAFETY&&SAFETY.days!==null&&SAFETY.days!==undefined)return SAFETY.days;var l=(S.incidents||[]).filter(incIsAcc).map(function(x){return x.date;}).sort().pop();if(!l)return null;return Math.max(0,Math.round((today()-new Date(l+'T00:00:00'))/864e5));}
function incForm(){var t=prToday();
  return '<section class="card"><details'+(S.ui.incNew?' open':'')+'><summary data-act="incnew"><b>➕ Avisar de un accidente, casi accidente o situación peligrosa</b></summary>'+
  '<div class="pr-warn">Si hay un herido, primero atiéndelo y avisa a tu encargado. Si es grave, llama al <b>112</b>.</div>'+
  '<form data-a="increport"><label>¿Qué ha pasado?</label><select name="kind" required><option value="">Elige una opción</option>'+INC_KINDS.map(function(k){return '<option value="'+k[0]+'">'+k[0]+' · '+k[1]+'</option>';}).join('')+'</select>'+
  '<div class="grid two"><div><label>Día</label><input type="date" name="date" value="'+t+'" max="'+t+'" required></div><div><label>Hora (aproximada)</label><input type="time" name="time"></div></div>'+
  '<label>Dónde (zona o máquina)</label><input name="place" maxlength="120" placeholder="Ej. Nave 2, línea de servilletas 3">'+
  '<label>¿Quién se ha hecho daño? (si alguien)</label><input name="injured" maxlength="120" placeholder="Nombre, o «nadie»">'+
  '<label>Explica qué ha pasado</label><textarea name="desc" rows="4" maxlength="2000" required placeholder="Qué estabas haciendo, qué ha pasado y por qué crees que ha pasado"></textarea>'+
  '<label>Fotos (opcional, máx. 5)</label><input type="file" name="incfiles" accept="image/*" multiple>'+
  '<button class="primary">Enviar aviso</button></form></details></section>';}
function incWorkerView(){var u=me()||{},mine=incMine(),sc=(role()==='sup'||role()==='dir')?incAll().filter(function(x){return inScope(x.section,myScopes())&&+x.eid!==+u.id;}):[];
  var row=function(x,who){return '<div class="row wrap"><div><b>'+incKindChip(x)+' '+prD(x.date)+(x.time?' '+esc(x.time):'')+'</b><p>'+(who?'<span class="no-tr">'+esc(x.name||'')+'</span> · ':'')+'<span class="no-tr">'+esc(x.place||x.section||'')+'</span></p><p class="muted no-tr">'+esc(String(x.desc||'').slice(0,160))+'</p>'+
    ((x.measures||[]).length?'<p class="muted">Medidas: <span class="no-tr">'+(x.measures||[]).map(function(m){return esc(m.t)+(m.done?' ✅':'');}).join(' · ')+'</span></p>':'')+'</div>'+incChip(x)+'</div>';};
  return '<h1>Avisos de seguridad</h1><p class="muted">Avisa de cualquier accidente, casi accidente o situación peligrosa. Lo recibe el técnico de prevención para investigarlo y poner medidas. Avisar ayuda a que no vuelva a pasar.</p>'+incForm()+
    '<section class="card"><h2>Mis avisos</h2>'+(mine.map(function(x){return row(x,false);}).join('')||'<p class="muted">Todavía no has enviado ningún aviso.</p>')+'</section>'+
    ((role()==='sup'||role()==='dir')?'<section class="card"><h2>Avisos de tu sección</h2>'+(sc.map(function(x){return row(x,true);}).join('')||'<p class="muted">No hay avisos en tus secciones.</p>')+'</section>':'');}
function incMgrView(){var all=incAll(),t=S.ui.incTab||'open',qq=String(S.ui.incS||'').toLowerCase(),y=String(today().getFullYear());
  var tabs=[['open','Abiertos',function(x){return x.status!=='Cerrado';}],['closed','Cerrados',function(x){return x.status==='Cerrado';}],['all','Todos',function(){return true;}]];
  var cur=tabs.filter(function(x){return x[0]===t;})[0]||tabs[0],list=all.filter(cur[2]).filter(function(x){return !qq||(x.name+' '+x.no+' '+x.section+' '+x.place+' '+x.desc).toLowerCase().indexOf(qq)>=0;});
  var dn=incDaysNoLost(),k=function(l,v){return '<div><small>'+l+'</small><b>'+v+'</b></div>';};
  var h='<div class="card-title-row"><div><h1>Accidentes e incidentes</h1><p class="muted">Avisos de la plantilla, investigación de causas y medidas. Los accidentes con baja se comunican además en Delt@.</p></div><button class="primary" data-act="incxls">⬇ Registro (Excel)</button></div>'+
    '<section class="card"><div class="sv-kpis">'+k('Días sin accidentes',dn===null?'–':dn)+k('Accidentes '+y,all.filter(function(x){return incIsAcc(x)&&String(x.date).slice(0,4)===y;}).length)+k('Avisos abiertos',incOpenCount())+k('Medidas pendientes',incMeasuresPend())+'</div></section>'+incForm();
  h+='<section class="card"><div class="rp-tabs">'+tabs.map(function(x){return '<button class="'+(x[0]===cur[0]?'on':'ghost')+'" data-act="inctab" data-t="'+x[0]+'">'+x[1]+' <b>'+all.filter(x[2]).length+'</b></button>';}).join('')+'</div>'+
    '<input class="ev-search" data-inp="incs" placeholder="Buscar por nombre, nº, sección o lugar" value="'+esc(S.ui.incS||'')+'">'+(list.map(incCard).join('')||'<p class="muted">No hay ningún aviso aquí.</p>')+'</section>';
  return h;}
function incCard(x){var op=+S.ui.incOpen===+x.id,ms=x.measures||[];
  return '<details class="pr-card" id="inc-'+x.id+'"'+(op?' open':'')+'><summary data-act="incopen" data-id="'+x.id+'">'+incKindChip(x)+'<b><span class="no-tr">'+esc(x.no||'')+' · '+esc(x.name||'')+'</span> · '+prD(x.date)+(x.time?' '+esc(x.time):'')+'</b><span class="muted no-tr">'+esc(x.section||'')+'</span>'+incChip(x)+'</summary><div>'+
  '<table class="pr-tbl"><tr><th>Aviso</th><td>'+esc(x.kind)+'</td></tr><tr><th>Enviado</th><td>'+prD(x.reported_at)+'</td></tr><tr><th>Lugar</th><td class="no-tr">'+esc(x.place||'–')+'</td></tr><tr><th>Persona afectada</th><td class="no-tr">'+esc(x.injured||'–')+'</td></tr><tr><th>Qué ha pasado</th><td class="no-tr">'+esc(x.desc||'')+'</td></tr></table>'+
  tFiles({files:x.files||[]})+
  '<h3>Investigación</h3><form data-a="incinv" data-id="'+x.id+'"><div class="grid two"><div><label>Clasificación</label><select name="clas"><option value="">Sin clasificar</option>'+INC_CLAS.map(function(c){return '<option'+(x.clas===c?' selected':'')+'>'+c+'</option>';}).join('')+'</select></div>'+
  '<div><label>Lesión y parte del cuerpo</label><input name="injury" maxlength="120" value="'+esc(x.injury||'')+'" placeholder="Ej. corte en la mano izquierda"></div></div>'+
  '<div class="grid two"><div><label>Días de baja</label><input type="number" name="bajaDays" min="0" max="999" value="'+esc(x.bajaDays||'')+'"></div><div><label>Nº de parte Delt@ (si hay baja)</label><input name="deltaNo" maxlength="40" value="'+esc(x.deltaNo||'')+'"></div></div>'+
  '<details class="inc-more"'+(x.cat||x.edad||x.testigos?' open':'')+'><summary><b>Datos del informe de investigación</b></summary>'+
  '<div class="grid two"><div><label>Categoría</label><input name="cat" maxlength="40" value="'+esc(x.cat||'')+'"></div><div><label>Horario del trabajador</label><input name="horario" maxlength="40" value="'+esc(x.horario||'')+'" placeholder="Ej. 14:00 a 22:00"></div></div>'+
  '<div class="grid two"><div><label>Antigüedad en el puesto</label><input name="antPuesto" maxlength="40" value="'+esc(x.antPuesto||'')+'"></div><div><label>Antigüedad en la empresa</label><input name="antEmpresa" maxlength="40" value="'+esc(x.antEmpresa||'')+'"></div></div>'+
  '<div class="grid two"><div><label>Edad</label><input name="edad" type="number" min="14" max="99" value="'+esc(x.edad||'')+'"></div><div><label>Trabajador de ETT (empresa)</label><input name="ett" maxlength="80" value="'+esc(x.ett||'')+'" placeholder="Vacío si no es de ETT"></div></div>'+
  '<label>Testigos presenciales</label><input name="testigos" maxlength="200" value="'+esc(x.testigos||'')+'"></details>'+
  '<label>Causas: ¿por qué ha pasado?</label><textarea name="causes" rows="3" maxlength="2000" placeholder="Causas directas y de fondo (máquina, método, formación, orden…)">'+esc(x.causes||'')+'</textarea>'+
  '<h3>Medidas</h3>'+(ms.length?'<ul class="pr-acts">'+ms.map(function(m,i){return '<li class="'+(m.done?'done':'')+'"><label style="display:inline-flex;gap:6px;align-items:center;margin:0"><input type="checkbox" data-act="incmdone" data-id="'+x.id+'" data-i="'+i+'"'+(m.done?' checked':'')+'> <span class="no-tr">'+esc(m.t)+'</span></label> <small class="muted no-tr">'+esc(m.who||'')+(m.due?' · '+fDMY(m.due):'')+'</small></li>';}).join('')+'</ul>':'<p class="muted">Sin medidas todavía.</p>')+
  '<div class="pr-row3"><input name="mt" maxlength="200" placeholder="Nueva medida (qué se va a hacer)"><input name="mwho" maxlength="60" placeholder="Responsable"><input type="date" name="mdue" value="'+prIn(15)+'"><span></span></div>'+
  '<div class="bk-btns"><button class="primary">Guardar investigación</button>'+'<button type="button" class="ghost" data-act="incprint" data-id="'+x.id+'">🖨️ Informe de investigación</button>'+(x.status==='Cerrado'?'<button type="button" class="ghost" data-act="incclose" data-id="'+x.id+'" data-v="0">Reabrir</button>':'<button type="button" data-act="incclose" data-id="'+x.id+'" data-v="1">Cerrar el caso</button>')+'</div>'+
  (x.invBy?'<p class="muted" style="font-size:13px">Última actualización: <span class="no-tr">'+esc(x.invBy)+'</span> · '+prD(x.invAt)+'</p>':'')+'</form></div></details>';}
function vIncidentes(){return prMgr()?incMgrView():incWorkerView();}
VIEWS.incidentes=[vIncidentes,['employee','committee','sup','dir','hr']];
NAV_IC.incidentes='<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>';
C.incnew=function(){S.ui.incNew=!S.ui.incNew;stay();};
C.inctab=function(b){S.ui.incTab=b.dataset.t;stay();};
C.incopen=function(b){S.ui.incOpen=+S.ui.incOpen===+b.dataset.id?0:+b.dataset.id;stay();};
A.increport=function(f,form){var u=me()||{},fs=prFiles(form,'incfiles');
  if(!f.kind||!String(f.desc||'').trim()){flash('Elige qué ha pasado y explícalo.','error');return stay();}
  if(fs.length>5){flash('Como máximo 5 fotos.','error');return stay();}
  prBusy(form,true,'Enviando…');
  (fs.length?tUpload('prl/'+u.id,fs):Promise.resolve([])).then(function(att){
    return rpc('p_inc_report',{p_kind:f.kind,p_date:f.date||prToday(),p_time:f.time||'',p_place:f.place||'',p_injured:f.injured||'',p_desc:f.desc,p_files:att});
  }).then(function(d){localPut('incidents',d);S.ui.incNew=false;flash('Aviso enviado. Gracias: el técnico de prevención lo revisará.','success');stay();},function(e){prBusy(form,false);prErr(e);});};
A.incinv=function(f,form){var x=byId(S.incidents||[],+form.dataset.id);if(!x)return;var u=me()||{};
  x.clas=f.clas||'';['cat','horario','antPuesto','antEmpresa','edad','ett','testigos'].forEach(function(k){if(f[k]!==undefined)x[k]=String(f[k]).trim();});x.injury=String(f.injury||'').trim();x.bajaDays=f.bajaDays===''?'':Math.max(0,+f.bajaDays||0);x.deltaNo=String(f.deltaNo||'').trim();x.causes=String(f.causes||'').trim();
  if(String(f.mt||'').trim())x.measures=(x.measures||[]).concat([{t:f.mt.trim(),who:String(f.mwho||'').trim(),due:f.mdue||'',done:0}]);
  if(x.status==='Abierto')x.status='En investigación';x.invBy=u.name||'';x.invAt=nowStr();S.ui.incOpen=x.id;flash('Investigación guardada.','success');stay('inc-'+x.id);};
C.incmdone=function(b){var x=byId(S.incidents||[],+b.dataset.id);if(!x)return;var m=(x.measures||[])[+b.dataset.i];if(!m)return;m.done=m.done?0:1;m.doneAt=m.done?prToday():'';S.ui.incOpen=x.id;stay('inc-'+x.id);};
C.incclose=function(b){var x=byId(S.incidents||[],+b.dataset.id);if(!x)return;
  if(b.dataset.v==='1'){if(!x.clas||!x.causes){flash('Para cerrar el caso, indica la clasificación y las causas y pulsa «Guardar investigación».','error');return stay('inc-'+x.id);}
    if((x.measures||[]).some(function(m){return !m.done;})&&!confirm('Hay medidas sin hacer. ¿Cerrar el caso igualmente?'))return;
    x.status='Cerrado';x.closedAt=nowStr();}else{x.status='En investigación';x.closedAt='';}
  S.ui.incOpen=x.id;stay('inc-'+x.id);};
C.incxls=function(){prXls('registro-accidentes-incidentes',[['Accidentes e incidentes',incAll().map(function(x){return {'Fecha':x.date,'Hora':x.time||'','Sección':x.section||'','Lugar':x.place||'','Aviso':x.kind,'Clasificación':x.clas||'','Persona afectada':x.injured||'','Lesión':x.injury||'','Días de baja':x.bajaDays===undefined?'':x.bajaDays,'Parte Delt@':x.deltaNo||'',
  'Qué ha pasado':x.desc||'','Causas':x.causes||'','Medidas':(x.measures||[]).map(function(m){return m.t+(m.who?' ('+m.who+')':'')+(m.due?' · '+m.due:'')+(m.done?' · HECHA':'');}).join('; '),'Estado':x.status,'Avisado por':(x.no||'')+' '+(x.name||''),'Fecha del aviso':String(x.reported_at||'').replace('T',' '),'Cerrado':String(x.closedAt||'')};})]]);};

document.addEventListener('input',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-inp')==='incs'){S.ui.incS=t.value;clearTimeout(window._incT);window._incT=setTimeout(function(){var p=t.selectionStart;stay();var n=document.querySelector('[data-inp=incs]');if(n){n.focus();try{n.setSelectionRange(p,p);}catch(x){}}},300);}});
