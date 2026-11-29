/* ===== 38) Evaluación del desempeño ===== */
var EV_TPL=['Calidad del trabajo','Productividad y cumplimiento de plazos','Seguridad y prevención de riesgos','Trabajo en equipo','Iniciativa y resolución de problemas','Puntualidad y asistencia','Cumplimiento de normas y procedimientos','Polivalencia (sabe hacer varios puestos)'];
var EV_LBL=['Muy mejorable','Mejorable','Correcto','Bueno','Excelente'];
var EV={};
function evLoad(cid,force){if(EV[cid]&&!force&&!EV[cid].err)return;EV[cid]={loading:true};
  rpc('p_ev_list',{p_cid:cid}).then(function(r){EV[cid]={rows:r||[]};stay();},function(e){EV[cid]={err:(e&&e.message)||String(e)};stay();});}
function evCamps(){return (S.evcamps||[]).slice().sort(function(a,b){return String(b.created).localeCompare(String(a.created));});}
function evAvg(c,a){if(!a)return null;var s=0,n=0;(c.qs||[]).forEach(function(q){if(a[q.id]){s+=+a[q.id];n++;}});return n?s/n:null;}
function evName(eid){var e=byId(S.employees,eid);return e?e.name:'nº '+eid;}
function evOpen(c){return c.active!==0;}
function evScale(c,pre,vals,ro){return (c.qs||[]).map(function(q,i){var v=vals&&vals[q.id];return '<div class="sv-q"><p class="sv-qt"><span>'+(i+1)+'</span><b>'+esc(q.text)+'</b></p>'+
  (ro?'<div class="ev-ro">'+[1,2,3,4,5].map(function(k){return '<i class="'+(+v===k?'on sv-o'+k:'')+'">'+k+'</i>';}).join('')+'<small>'+(v?EV_LBL[v-1]:'–')+'</small></div>':
  '<div class="sv-scale">'+EV_LBL.map(function(l,k){return '<label class="sv-opt sv-o'+(k+1)+'"><input type="radio" name="'+pre+q.id+'" value="'+(k+1)+'"'+(+v===k+1?' checked':'')+' required><b>'+(k+1)+'</b><small>'+l+'</small></label>';}).join('')+'</div>')+'</div>';}).join('');}
function evCollect(c,form,pre){var a={},miss=null;(c.qs||[]).forEach(function(q,i){var x=form.querySelector('[name="'+pre+q.id+'"]:checked');if(x)a[q.id]=+x.value;else if(miss===null)miss=i+1;});return {a:a,miss:miss};}
function evNum(x){return x==null?'–':(Math.round(x*10)/10).toFixed(1).replace('.',',');}
function evCmp(c,row){return '<table class="ev-cmp"><thead><tr><th>Competencia</th>'+(c.self==1?'<th>Autoevaluación</th>':'')+'<th>Encargado</th></tr></thead><tbody>'+(c.qs||[]).map(function(q){var s=row.self&&row.self[q.id],v=row.sup&&row.sup[q.id];
  return '<tr><td>'+esc(q.text)+'</td>'+(c.self==1?'<td>'+(s?'<b class="ev-n sv-o'+s+'">'+s+'</b> '+EV_LBL[s-1]:'–')+'</td>':'')+'<td>'+(v?'<b class="ev-n sv-o'+v+'">'+v+'</b> '+EV_LBL[v-1]:'–')+'</td></tr>';}).join('')+
  '<tr class="sv-tot"><td>Media</td>'+(c.self==1?'<td><b>'+evNum(evAvg(c,row.self))+'</b></td>':'')+'<td><b>'+evNum(evAvg(c,row.sup))+'</b></td></tr></tbody></table>';}
/* trabajador */
function evWorker(){var u=me()||{},cs=evCamps().filter(function(c){return sdIsMine(c);}),h='<div class="card-title-row"><div><h1>Mi evaluación</h1><p class="muted">Cómo valoras tu trabajo y cómo lo valora tu encargado. Sirve para hablar de lo que va bien y de lo que se puede mejorar.</p></div></div>';
  if(!cs.length)return h+'<section class="card"><p class="muted">No tienes ninguna evaluación.</p></section>';
  return h+cs.map(function(c){var R=EV[c.id];if(!R){evLoad(c.id);R={loading:true};}
    var b='<section class="card" id="ev-'+c.id+'"><span class="medical-badge">⭐ EVALUACIÓN</span><h2>'+esc(c.title)+'</h2><p class="muted">'+esc(c.period||'')+(c.deadline?' · hasta el '+esc(fDMY(c.deadline)):'')+'</p>';
    if(R.loading)return b+'<p class="muted">Cargando…</p></section>';if(R.err)return b+'<p class="error-text">'+esc(R.err)+'</p></section>';
    var row=(R.rows||[]).filter(function(x){return +x.eid===+u.id;})[0]||{};
    if(row.sup_at){b+=evCmp(c,row)+(row.sup_note?'<div class="ev-note"><b>Comentario del encargado</b><p>'+esc(row.sup_note).replace(/\n/g,'<br>')+'</p></div>':'');
      if(row.ack_at)return b+'<p class="muted">✅ La viste el '+esc(fDMY(String(row.ack_at).slice(0,10)))+'.'+(row.reply?'<br><span>Tu comentario:</span> <span class="no-tr">«'+esc(row.reply)+'»</span>':'')+'</p></section>';
      return b+'<form data-a="evack" data-id="'+c.id+'" class="sd-form"><label>Tu comentario (opcional)</label><textarea name="reply" rows="2" maxlength="1500" placeholder="Si quieres, añade lo que opinas de tu evaluación"></textarea>'+
        '<label class="check"><input type="checkbox" name="read" required> <span>He leído mi evaluación. <small class="muted">(No quiere decir que estés de acuerdo.)</small></span></label>'+signIdFields('ev-pin-'+c.id)+'<input id="ev-pin-'+c.id+'" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off"></div></div><button class="primary">Confirmar que la he visto</button></form></section>';}
    if(c.self==1&&!row.self_at&&evOpen(c))return b+'<p>Primero, puntúa tú mismo tu trabajo. Tu encargado lo verá antes de hacer su evaluación.</p><form data-a="evself" data-id="'+c.id+'">'+evScale(c,'s_',null,false)+
      '<label>¿Algo que quieras comentar? (opcional)</label><textarea name="note" rows="2" maxlength="1500" placeholder="Lo que crees que haces bien, lo que necesitas, formación que te interesa…"></textarea><button class="primary">Enviar mi autoevaluación</button></form></section>';
    return b+'<p class="muted">'+(row.self_at?'<span>✅ Has enviado tu autoevaluación.</span> ':'')+'<span>Cuando tu encargado haga tu evaluación te llegará un aviso.</span></p></section>';}).join('');}
A.evself=function(f,form){var cid=+form.dataset.id,c=byId(S.evcamps,cid);if(!c)return;var r=evCollect(c,form,'s_');
  if(r.miss!==null){flash('Te falta puntuar la '+r.miss+'.','error');return stay('ev-'+cid);}
  rpc('p_ev_self',{p_cid:cid,p_ans:r.a,p_note:f.note||''}).then(function(){flash('Autoevaluación enviada. ¡Gracias!','success');evLoad(cid,true);},function(e){flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
A.evack=function(f,form){var cid=+form.dataset.id;if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que la has leído.','error');return stay('ev-'+cid);}
  signCheck(f).then(function(r){if(r==='no'){flash('El número de empleado no coincide con tu cuenta.','error');return stay('ev-'+cid);}if(r!=='ok'){flash('El PIN no es correcto.','error');return stay('ev-'+cid);}
    return rpc('p_ev_ack',{p_cid:cid,p_reply:f.reply||''}).then(function(){flash('Hecho. Tu encargado y RR. HH. ven que la has leído.','success');evLoad(cid,true);});},
  function(e){flash('No se ha podido confirmar: '+((e&&e.message)||e),'error');stay();});};
/* encargado / RR. HH. */
function evPeople(c){var R=EV[c.id];return R&&R.rows?R.rows.filter(function(x){return x.can;}):[];}
function evEvalForm(c,row){return '<form data-a="evsup" data-id="'+c.id+'" data-e="'+row.eid+'" class="ev-form">'+
  (c.self==1?(row.self_at?'<div class="sv-anon">📝 <div><b>Su autoevaluación:</b> <span>media</span> <b>'+evNum(evAvg(c,row.self))+'</b> <span class="no-tr">('+(c.qs||[]).map(function(q,i){return (i+1)+': '+(row.self[q.id]||'–');}).join(' · ')+')</span>'+(row.self.note?'<br><i>«'+esc(row.self.note)+'»</i>':'')+'</div></div>':'<div class="sv-anon sv-noanon">📝 <div>Todavía no ha hecho su autoevaluación. Puedes evaluar igualmente.</div></div>'):'')+
  evScale(c,'v_'+row.eid+'_',row.sup,false)+'<label>Comentario para el trabajador: puntos fuertes, qué mejorar, formación…</label><textarea name="note" rows="3" maxlength="3000">'+esc(row.sup_note||'')+'</textarea>'+
  '<button class="primary">'+(row.sup_at?'Guardar cambios':'Enviar evaluación')+'</button> <button type="button" class="ghost" data-act="evcancel">Cancelar</button></form>';}
A.evsup=function(f,form){var cid=+form.dataset.id,eid=+form.dataset.e,c=byId(S.evcamps,cid);if(!c)return;var r=evCollect(c,form,'v_'+eid+'_');
  if(r.miss!==null){flash('Te falta puntuar la '+r.miss+'.','error');return stay();}
  var b=form.querySelector('button.primary');if(b)b.disabled=true;
  rpc('p_ev_sup',{p_cid:cid,p_eid:eid,p_ans:r.a,p_note:f.note||''}).then(function(){S.ui.evEdit=null;flash('Evaluación de '+evName(eid)+' enviada. Le llega un aviso para que la vea.','success');evLoad(cid,true);},
    function(e){if(b)b.disabled=false;flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
C.evedit=function(b){S.ui.evEdit=b.dataset.k;stay();};C.evcancel=function(){S.ui.evEdit=null;stay();};
C.evopen=function(b){var id=+b.dataset.id;S.ui.evOpen=+S.ui.evOpen===id?null:id;if(S.ui.evOpen)evLoad(id,true);stay();};
C.evclose=function(b){var c=byId(S.evcamps,+b.dataset.id);if(!c||!confirm('¿Cerrar «'+c.title+'»? Ya no se podrá evaluar, pero se guarda todo.'))return;c.active=0;flash('Evaluación cerrada.','success');stay();};
C.evnew=function(){S.ui.evNew=!S.ui.evNew;stay();};
function evStatus(c,x){return x.ack_at?'<span class="chip">✅ Vista</span>':x.sup_at?'<span class="chip">📨 Enviada</span>':(c.self==1&&x.self_at?'<span class="chip chip-wait">📝 Autoevaluada</span>':'<span class="chip chip-no">Pendiente</span>');}
function evTable(c){var R=EV[c.id];if(!R||R.loading)return '<p class="muted">Cargando…</p>';if(R.err)return '<p class="error-text">'+esc(R.err)+'</p>';
  var rows=evPeople(c).sort(function(a,b){return String(a.sec||'').localeCompare(String(b.sec||''))||evName(a.eid).localeCompare(evName(b.eid));});
  if(!rows.length)return '<p class="muted">No hay nadie de tus secciones en esta evaluación.</p>';
  var q=String(S.ui.evQ||'').toLowerCase(),fr=q?rows.filter(function(x){return (evName(x.eid)+' '+(x.sec||'')).toLowerCase().indexOf(q)>=0;}):rows;
  var done=rows.filter(function(x){return x.sup_at;}).length,ack=rows.filter(function(x){return x.ack_at;}).length;
  var h='<div class="sv-kpis"><div><small>Evaluados</small><b>'+done+'<i>/'+rows.length+'</i></b></div><div><small>Vistas por el trabajador</small><b>'+ack+'</b></div><div><small>Media del encargado</small><b>'+evNum((function(){var s=0,n=0;rows.forEach(function(x){var v=evAvg(c,x.sup);if(v!=null){s+=v;n++;}});return n?s/n:null;})())+'</b></div></div>'+
    (rows.length>8?'<input class="ev-search" placeholder="Buscar persona o sección" value="'+esc(S.ui.evQ||'')+'" data-inp="evq">':'');
  return h+'<div class="ev-list">'+fr.slice(0,150).map(function(x){var k=c.id+'_'+x.eid,ed=S.ui.evEdit===k;
    return '<div class="ev-row'+(ed?' open':'')+'"><div class="ev-rh"><div><b>'+esc(evName(x.eid))+'</b> '+evStatus(c,x)+'<small class="muted">'+esc(x.sec||'Sin sección')+(x.sup_at?' · media '+evNum(evAvg(c,x.sup)):'')+(c.self==1&&x.self_at?' · autoev. '+evNum(evAvg(c,x.self)):'')+'</small></div>'+
      (ed?'':(x.ack_at?'<button class="ghost" data-act="evedit" data-k="'+k+'">Ver</button>':evOpen(c)?'<button data-act="evedit" data-k="'+k+'">'+(x.sup_at?'Cambiar':'Evaluar')+'</button>':''))+'</div>'+
      (ed?(x.ack_at||!evOpen(c)?evCmp(c,x)+(x.sup_note?'<div class="ev-note"><b>Comentario</b><p>'+esc(x.sup_note)+'</p></div>':'')+(x.reply?'<div class="ev-note"><b>Respuesta del trabajador</b><p>'+esc(x.reply)+'</p></div>':'')+'<button class="ghost" data-act="evcancel">Cerrar</button>':evEvalForm(c,x)):'')+'</div>';}).join('')+'</div>'+(fr.length>150?'<p class="muted">Hay '+fr.length+' personas; busca para ver el resto.</p>':'');}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-inp')==='evq'){S.ui.evQ=t.value;clearTimeout(window._evqT);window._evqT=setTimeout(function(){var p=t.selectionStart;stay();var n=document.querySelector('[data-inp=evq]');if(n){n.focus();try{n.setSelectionRange(p,p);}catch(x){}}},250);}});
C.evxls=function(b){var c=byId(S.evcamps,+b.dataset.id),R=c&&EV[c.id];if(!R||!R.rows){flash('Abre la evaluación primero.','error');return stay();}
  if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var wb=XLSX.utils.book_new(),rows=evPeople(c).map(function(x){var e=byId(S.employees,x.eid)||{},o={'Nº':e.no||'','Nombre':e.name||'','Sección':x.sec||'','Estado':x.ack_at?'Vista':x.sup_at?'Enviada':x.self_at?'Autoevaluada':'Pendiente'};
    (c.qs||[]).forEach(function(q){if(c.self==1)o['Auto · '+q.text]=x.self?x.self[q.id]||'':'';o[q.text]=x.sup?x.sup[q.id]||'':'';});
    o['Media autoevaluación']=c.self==1&&evAvg(c,x.self)!=null?Math.round(evAvg(c,x.self)*100)/100:'';o['Media encargado']=evAvg(c,x.sup)!=null?Math.round(evAvg(c,x.sup)*100)/100:'';
    o['Comentario encargado']=x.sup_note||'';o['Respuesta trabajador']=x.reply||'';o['Visto el']=x.ack_at?fDMY(String(x.ack_at).slice(0,10)):'';return o;});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Evaluaciones');
  var secs={};evPeople(c).forEach(function(x){if(!x.sup)return;var s=x.sec||'Sin sección';(secs[s]=secs[s]||[]).push(x);});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(Object.keys(secs).sort().map(function(s){var o={'Sección':s,'Evaluados':secs[s].length};(c.qs||[]).forEach(function(q){var t=0;secs[s].forEach(function(x){t+=+x.sup[q.id]||0;});o[q.text]=Math.round(t/secs[s].length*100)/100;});return o;})),'Por sección');
  XLSX.writeFile(wb,'evaluacion-'+c.title.replace(/[^\wÀ-ÿ -]/g,'').slice(0,40).trim().replace(/\s+/g,'-')+'.xlsx');};
A.evcreate=function(f,form){var aud=f.aud||'all',secs=[].slice.call(form.querySelectorAll('[name=sec]:checked')).map(function(x){return x.value;}),nos=String(f.nos||'').split(/[\s,;]+/).map(function(x){return x.trim();}).filter(Boolean);
  var qs=String(f.qs||'').split('\n').map(function(x){return x.trim();}).filter(Boolean).slice(0,20);
  if(!String(f.title||'').trim()){flash('Escribe el nombre de la evaluación.','error');return stay();}
  if(!qs.length){flash('Escribe al menos una competencia.','error');return stay();}
  if(aud==='secs'&&!secs.length){flash('Marca al menos una sección.','error');return stay();}
  if(aud==='people'&&!nos.length){flash('Escribe al menos un número de empleado.','error');return stay();}
  var c={id:nextId(),title:f.title.trim(),period:String(f.period||'').trim(),self:f.self?1:0,aud:aud,secs:aud==='secs'?secs:[],nos:aud==='people'?nos:[],deadline:f.deadline||'',created:nowStr(),by:me().name,active:1,qs:qs.map(function(t,i){return {id:'c'+(i+1),text:t};})};
  var n=sdTargets(c).length;if(!n){flash('Con esa selección no hay nadie a quien evaluar.','error');return stay();}
  S.evcamps.push(c);S.ui.evNew=false;S.ui.evOpen=c.id;S.ui.sdAud3='all';evLoad(c.id,true);flash('Evaluación abierta para '+n+' personas. Les llega un aviso a ellas y a sus encargados.','success');stay();};
function evForm(){var aud=S.ui.sdAud3||'all',y=new Date().getFullYear();
  return '<form data-a="evcreate" class="sd-form"><label>Nombre</label><input name="title" required maxlength="120" value="Evaluación del desempeño '+y+'"><label>Periodo que se evalúa</label><input name="period" maxlength="80" value="Año '+y+'">'+
    '<label class="check"><input type="checkbox" name="self" checked> <span><b>Con autoevaluación</b>: cada trabajador se puntúa primero a sí mismo.</span></label>'+
    '<label>Para quién</label><div class="sd-aud">'+[['all','Toda la plantilla'],['secs','Unas secciones'],['people','Personas concretas']].map(function(o){return '<label class="medical-choice"><input type="radio" name="aud" value="'+o[0]+'" data-chg="evaud"'+(aud===o[0]?' checked':'')+'> <span>'+o[1]+'</span></label>';}).join('')+'</div>'+
    (aud==='secs'?'<div class="sd-secs">'+empSections().map(function(s){return '<label class="nt-chk"><input type="checkbox" name="sec" value="'+esc(s)+'"> '+esc(s)+'</label>';}).join('')+'</div>':'')+
    (aud==='people'?'<label>Números de empleado (separados por comas o espacios)</label><textarea name="nos" rows="2" placeholder="04821, 3596, 1815"></textarea>':'')+
    '<label>Competencias que se puntúan del 1 al 5 <small class="muted">(una por línea)</small></label><textarea name="qs" rows="9">'+esc(EV_TPL.join('\n'))+'</textarea>'+
    '<label>Fecha límite (opcional)</label><input type="date" name="deadline"><button class="primary">Abrir evaluación</button>'+
    '<p class="muted" style="font-size:12px">Evalúa el encargado o director de cada sección (o RR. HH. si no tiene). El trabajador ve su evaluación, puede comentarla y confirma con su número y PIN que la ha leído.</p></form>';}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-chg')==='evaud'){S.ui.sdAud3=t.value;stay();}});
function evBoss(){var r=role(),cs=evCamps(),open=S.ui.evOpen;
  var h='<div class="card-title-row"><div><h1>Evaluación del desempeño</h1><p class="muted">'+(r==='hr'?'Abre una evaluación, sigue cómo va y descarga los resultados.':'Evalúa a las personas de tus secciones. Ellas verán tu evaluación y tu comentario.')+'</p></div></div>';
  if(r==='hr')h+='<section class="card"><details'+(S.ui.evNew?' open':'')+'><summary data-act="evnew"><b>➕ Abrir una evaluación</b> <small class="muted">— vienen preparadas 8 competencias; puedes cambiarlas</small></summary>'+(S.ui.evNew?evForm():'')+'</details></section>';
  if(r!=='hr')cs=cs.filter(function(c){return evOpen(c);});
  if(!cs.length)return h+'<section class="card"><p class="muted">'+(r==='hr'?'Todavía no has abierto ninguna evaluación.':'No hay ninguna evaluación abierta.')+'</p></section>';
  if(r!=='hr'&&cs.length===1)open=cs[0].id;
  return h+cs.map(function(c){var isO=+open===+c.id;if(isO&&!EV[c.id])evLoad(c.id);
    var b='<section class="card sd-hr'+(c.active===0?' sd-closed':'')+'"><button class="sd-head" data-act="evopen" data-id="'+c.id+'"><div><b>'+esc(c.title)+'</b>'+(c.active===0?' <span class="chip chip-no">Cerrada</span>':'')+'<p class="muted">'+esc(c.period||'')+' · '+esc(sdAud(c))+' · '+(c.qs||[]).length+' competencias'+(c.self==1?' · con autoevaluación':'')+(c.deadline?' · hasta '+esc(fDMY(c.deadline)):'')+'</p></div></button>';
    if(isO)b+='<div class="sd-body">'+(r==='hr'?'<div class="bk-btns"><button data-act="evrefresh" data-id="'+c.id+'">↻ Actualizar</button><button class="primary" data-act="evxls" data-id="'+c.id+'">⬇ Descargar Excel</button>'+(c.active!==0?'<button class="ghost" data-act="evclose" data-id="'+c.id+'">Cerrar evaluación</button>':'')+'</div>':'')+evTable(c)+'</div>';
    return b+'</section>';}).join('');}
C.evrefresh=function(b){evLoad(+b.dataset.id,true);};
function vEvaluacion(){var r=role();return (r==='hr'||r==='sup'||r==='dir')?evBoss():evWorker();}
VIEWS.evaluacion=[vEvaluacion,['employee','hr','committee','sup','dir']];
NAV_IC.evaluacion='<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>';
function evPendingMine(){var r=role(),u=me()||{};if(r!=='employee'&&r!=='committee')return 0;var n=0;
  evCamps().forEach(function(c){if(!sdIsMine(c)||!evOpen(c))return;var R=EV[c.id];if(!R){evLoad(c.id);return;}var x=(R.rows||[]).filter(function(y){return +y.eid===+u.id;})[0]||{};
    if((x.sup_at&&!x.ack_at)||(c.self==1&&!x.self_at&&!x.sup_at))n++;});return n;}
function evNavShow(){var r=role(),u=me()||{};if(r==='hr')return true;if(r==='sup'||r==='dir')return evCamps().some(evOpen);return evCamps().some(function(c){return sdIsMine(c);});}
function onbNavShow(){var r=role();if(r==='hr')return true;return onbVisible().length>0;}
var _layoutEv=layout;layout=function(c){var h=_layoutEv(c),links='';
  var so=onbNavShow(),se=evNavShow(),pn=0,en=se?evPendingMine():0,emp=(role()==='employee'||role()==='committee');
  if(so){var p=onbMine();pn=p&&emp?(p.tasks||[]).filter(function(t){return t.who==='emp'&&!t.done;}).length:0;}
  if(so||se){var v=S.ui.view,go=(v==='acogida'&&so)||(v==='evaluacion'&&se)?v:(so&&!(en&&!pn)?'acogida':'evaluacion'),bn=pn+en,
      lb=so&&se?(emp?'Bienvenida y evaluación':'Acogida y evaluación'):so?(emp?'Bienvenida':'Acogida'):'Evaluación';
    links+='<a href="#" data-go="'+go+'"'+(bn?' class="nav-alert"':'')+'>'+navIc(go==='acogida'||!se?'acogida':'evaluacion')+lb+(bn?' <span class="badge-red">'+bn+'</span>':'')+'</a>';}
  if(!links)return h;h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,links+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(links).join('')+h.slice(g);
  h=navSwitchLast(h,'<nav>','</nav>');h=navSwitchLast(h,'<details class="mobile-more">','</details>');return h;};
var _vInicioEv=vInicio;vInicio=function(){var h=_vInicioEv(),r=role(),al='';
  if(r==='employee'||r==='committee'){var p=onbMine();if(p){var g=onbProg(p),pn=(p.tasks||[]).filter(function(t){return t.who==='emp'&&!t.done;}).length;
      if(g.pc<100)al+='<a class="medical-alert ob-alert" href="#" data-go="acogida"><span>👋</span><div><b>¡Bienvenido/a! Tu acogida va por el '+g.pc+'%</b><small>'+(pn?'Te quedan '+pn+' tareas por hacer':'Ya has hecho todas tus tareas')+'</small></div><em>Ver →</em></a>';}
    var en=evPendingMine();if(en)al+='<a class="medical-alert" href="#" data-go="evaluacion"><span>⭐</span><div><b>Tienes tu evaluación del desempeño pendiente</b><small>Entra para hacer tu autoevaluación o ver la de tu encargado</small></div><em>Ver →</em></a>';}
  if(!al)return h;var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;

/* Acogida y evaluación juntas: pestañas arriba */
(function(){var css=document.createElement('style');css.textContent='.ae-tabs{display:flex;gap:6px;margin:0 0 14px;flex-wrap:wrap}.ae-tabs a{padding:9px 16px;border-radius:999px;border:1px solid var(--line,#d6dde8);background:#fff;color:#16243a;text-decoration:none;font-weight:600}.ae-tabs a.on{background:#16243a;color:#fff;border-color:#16243a}.ae-tabs .badge-red{margin-left:6px}';document.head.appendChild(css);})();
function aeTabs(cur){if(!(onbNavShow()&&evNavShow()))return '';var emp=(role()==='employee'||role()==='committee'),p=emp?onbMine():null,pn=p?(p.tasks||[]).filter(function(t){return t.who==='emp'&&!t.done;}).length:0,en=evPendingMine();
  var t=function(k,i,l,n){return '<a href="#" data-go="'+k+'"'+(cur===k?' class="on"':'')+'>'+i+' <span>'+l+'</span>'+(n?'<span class="badge-red">'+n+'</span>':'')+'</a>';};
  return '<div class="ae-tabs">'+t('acogida','👋',emp?'Bienvenida':'Acogida',pn)+t('evaluacion','⭐','Evaluación',en)+'</div>';}
['acogida','evaluacion'].forEach(function(k){var f=VIEWS[k][0];VIEWS[k][0]=function(){return aeTabs(k)+f();};});

