/* ===== 37) Acogida de nuevos trabajadores ===== */
SHARED.push('onb','evcamps');
var ONB_TPL={hr:['Contrato firmado y alta en la Seguridad Social','Entregar EPIs y ropa de trabajo','Formación inicial de prevención de riesgos del puesto','Dar de alta en el portal (número de empleado y PIN provisional)','Entregar el manual de acogida y las normas de la empresa'],
  sup:['Presentar al equipo y enseñar la sección','Explicar el puesto, las máquinas y los turnos','Revisión con el trabajador al final del primer mes'],
  emp:['Entrar en el portal y cambiar el PIN provisional','Revisar mis datos personales en «Mis datos»','Leer y firmar los documentos de bienvenida','Leer el convenio y la información de la empresa']};
var ONB_WHO={hr:'RR. HH.',sup:'Encargado',emp:'Trabajador'};
function myScopes(){var s=S.session||{};return (s.sup||[]).concat(s.dir||[]);}
function localPut(L,x){var a=S[L]||(S[L]=[]),i=a.map(function(y){return String(y.id);}).indexOf(String(x.id));if(i>=0)a[i]=x;else a.push(x);
  (known[L]||(known[L]=new Map())).set(itemKey(x),JSON.stringify(x));}
function onbProg(p){var t=p.tasks||[],d=t.filter(function(x){return x.done;}).length;return {d:d,n:t.length,pc:t.length?Math.round(d/t.length*100):0};}
function onbVisible(){var r=role(),u=me()||{};return (S.onb||[]).filter(function(p){return p.active!==0&&(r==='hr'||((r==='sup'||r==='dir')&&inScope(p.section,myScopes()))||(r==='employee'||r==='committee')&&+p.eid===+u.id);});}
function onbMine(){var u=me()||{};return (S.onb||[]).filter(function(p){return p.active!==0&&+p.eid===+u.id;})[0];}
function onbCanTick(p,t){var r=role(),u=me()||{};return r==='hr'||(t.who==='emp'&&+p.eid===+u.id&&r!=='sup'&&r!=='dir')||(t.who==='sup'&&(r==='sup'||r==='dir')&&inScope(p.section,myScopes()));}
function onbTasks(p){return ['emp','sup','hr'].map(function(w){var ts=(p.tasks||[]).filter(function(t){return t.who===w;});if(!ts.length)return '';
  return '<div class="ob-grp"><h4>'+(w==='emp'?'👤 Lo que tienes que hacer tú':w==='sup'?'🧭 Encargado':'🏢 RR. HH.')+'</h4>'+ts.map(function(t){var can=onbCanTick(p,t);
    return '<label class="ob-task'+(t.done?' done':'')+(can?'':' ro')+'"><input type="checkbox"'+(t.done?' checked':'')+(can?' data-chg="onbtick" data-id="'+p.id+'" data-t="'+t.id+'"':' disabled')+'><span>'+esc(t.text)+(t.done&&t.at?'<small>✓ '+esc(fDMY(String(t.at).slice(0,10)))+(t.by?' · '+esc(t.by):'')+'</small>':'')+'</span></label>';}).join('')+'</div>';}).join('');}
function onbCard(p,open){var g=onbProg(p),e=byId(S.employees,p.eid)||{};
  return '<section class="card ob-card"><button class="sd-head" data-act="onbopen" data-id="'+p.id+'"><div><b>'+esc(p.name||e.name||'')+'</b>'+(g.pc===100?' <span class="chip">✅ Completada</span>':'')+'<p class="muted">'+esc(p.section||'Sin sección')+' · empieza el '+esc(fDMY(p.start||''))+'</p></div><div class="sd-prog"><span class="rp-bar"><i style="width:'+g.pc+'%;background:#2f8a57"></i></span><b>'+g.d+' de '+g.n+'</b></div></button>'+
    (open?'<div class="sd-body">'+onbTasks(p)+(role()==='hr'?'<div class="bk-btns"><button class="ghost" data-act="onbclose" data-id="'+p.id+'">Archivar plan</button></div>':'')+'</div>':'')+'</section>';}
document.addEventListener('change',function(e){var t=e.target;if(!t||t.getAttribute('data-chg')!=='onbtick')return;
  var id=+t.dataset.id,tid=t.dataset.t,on=t.checked,p=byId(S.onb,id);if(!p)return;
  if(role()==='hr'){var tk=(p.tasks||[]).filter(function(x){return x.id===tid;})[0];if(tk){tk.done=on?1:0;tk.at=on?nowStr():'';tk.by=on?(me()||{}).name||'':'';}return stay();}
  t.disabled=true;rpc('p_onb_tick',{p_id:id,p_tid:tid,p_done:on}).then(function(d){if(d)localPut('onb',d);stay();},function(err){flash('No se ha podido guardar: '+((err&&err.message)||err),'error');stay();});});
C.onbopen=function(b){var id=+b.dataset.id;S.ui.onbOpen=+S.ui.onbOpen===id?null:id;stay();};
C.onbclose=function(b){var p=byId(S.onb,+b.dataset.id);if(!p||!confirm('¿Archivar el plan de acogida de '+p.name+'?'))return;p.active=0;flash('Plan archivado.','success');stay();};
C.onbnew=function(){S.ui.onbNew=!S.ui.onbNew;stay();};
A.onbcreate=function(f){var e=byId(S.employees,+f.eid);if(!e){flash('Elige el trabajador.','error');return stay();}
  if((S.onb||[]).some(function(p){return p.active!==0&&+p.eid===+e.id;})){flash(e.name+' ya tiene un plan de acogida abierto.','error');return stay();}
  var n=0,tasks=[];['emp','sup','hr'].forEach(function(w){String(f['t_'+w]||'').split('\n').map(function(x){return x.trim();}).filter(Boolean).forEach(function(x){tasks.push({id:'t'+(++n),who:w,text:x,done:0,at:'',by:''});});});
  if(!tasks.length){flash('Escribe al menos una tarea.','error');return stay();}
  S.onb.push({id:nextId(),eid:e.id,name:e.name,section:String(e.center||'').trim(),start:f.start||isoD(today()),tasks:tasks,created:nowStr(),active:1});
  S.ui.onbNew=false;flash('Plan de acogida creado. A '+e.name+' le llega un aviso.','success');stay();};
function onbForm(){var emps=(S.employees||[]).filter(function(e){return e.active!==0;}).sort(function(a,b){return (+b.id||0)-(+a.id||0);});
  return '<form data-a="onbcreate" class="sd-form"><label>Trabajador nuevo</label><select name="eid" required><option value="">— Elige —</option>'+emps.map(function(e){return '<option value="'+e.id+'">'+esc(e.name)+' · nº '+esc(e.no)+(e.center?' · '+esc(e.center):'')+'</option>';}).join('')+'</select>'+
    '<label>Primer día</label><input type="date" name="start" value="'+isoD(today())+'">'+
    ['emp','sup','hr'].map(function(w){return '<label>'+(w==='emp'?'Tareas del trabajador':w==='sup'?'Tareas del encargado':'Tareas de RR. HH.')+' <small class="muted">(una por línea)</small></label><textarea name="t_'+w+'" rows="'+(ONB_TPL[w].length+1)+'">'+esc(ONB_TPL[w].join('\n'))+'</textarea>';}).join('')+
    '<button class="primary">Crear plan de acogida</button></form>';}
function vAcogida(){var r=role(),list=onbVisible().sort(function(a,b){return String(b.start).localeCompare(String(a.start));}),h;
  if(r==='employee'||r==='committee'){var p=onbMine();h='<div class="card-title-row"><div><h1>Bienvenida</h1><p class="muted">Tus primeros pasos en la empresa. Marca cada tarea cuando la hagas.</p></div></div>';
    if(!p)return h+'<section class="card"><p class="muted">No tienes ningún plan de acogida.</p></section>';var g=onbProg(p);
    return h+'<section class="card"><div class="ob-hero"><b>'+g.pc+'%</b><div><span class="rp-bar"><i style="width:'+g.pc+'%;background:#2f8a57"></i></span><small class="muted">'+g.d+' de '+g.n+' tareas hechas · empezaste el '+esc(fDMY(p.start))+'</small></div></div>'+onbTasks(p)+'</section>';}
  h='<div class="card-title-row"><div><h1>Acogida</h1><p class="muted">Lista de tareas para que cada persona nueva empiece bien: RR. HH., su encargado y el propio trabajador.</p></div></div>';
  if(r==='hr')h+='<section class="card"><details'+(S.ui.onbNew?' open':'')+'><summary data-act="onbnew"><b>➕ Nuevo plan de acogida</b></summary>'+(S.ui.onbNew?onbForm():'')+'</details></section>';
  if(!list.length)return h+'<section class="card"><p class="muted">No hay planes de acogida abiertos.</p></section>';
  return h+list.map(function(p){return onbCard(p,+S.ui.onbOpen===+p.id);}).join('');}
VIEWS.acogida=[vAcogida,['employee','hr','committee','sup','dir']];
NAV_IC.acogida='<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>';

