/* ===== 13) Ausencias gestionadas por RR. HH., chat de tickets con aviso en rojo, horas sindicales con autorización ===== */
var LEAVE_KINDS=['Vacaciones','Asuntos propios','Permiso retribuido','Baja médica','Cita médica','Otros'];
function fDMY(k){return k?String(k).slice(8,10)+'/'+String(k).slice(5,7)+'/'+String(k).slice(0,4):'';}
function lvStatus(s){return s==='Denegada'?'Rechazada':(s||'Pendiente');}
function chip(s){var c=/^(Aprobada|Autorizada|Resuelto)$/.test(s)?'ok':/^(Rechazada|Denegada)$/.test(s)?'no':/^(En curso)$/.test(s)?'info':'pend';return '<span class="chip chip-'+c+'">'+esc(s)+'</span>';}
function lvDays(l){try{return diffDays(parseD(l.end),parseD(l.start))+1;}catch(e){return 0;}}
function lvRange(l){return fDMY(l.start)+(l.end&&l.end!==l.start?' – '+fDMY(l.end):'')+' · '+lvDays(l)+(lvDays(l)===1?' día':' días');}
function kindOpts(sel){return LEAVE_KINDS.map(function(k){return '<option'+(k===sel?' selected':'')+'>'+esc(k)+'</option>';}).join('');}
function staffList(){return S.employees.filter(function(e){return e.active!==0&&e.active!==false;}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});}

function vAusencias(){
  if(role()==='hr')return vAusHR();
  var rows=S.leaves.filter(function(l){return l.eid===me().id;}).slice().sort(function(a,b){return String(b.created||'').localeCompare(String(a.created||''))||(b.id-a.id);});
  return '<h1>Solicitar ausencia</h1><div class="grid two"><section class="card"><form data-a="leave"><label>Tipo de ausencia</label><select name="kind" required><option value="">Selecciona</option>'+kindOpts('')+'</select><div class="grid two"><div><label>Desde</label><input type="date" name="start_date" required></div><div><label>Hasta</label><input type="date" name="end_date" required></div></div><label>Comentario</label><textarea name="comment" rows="4"></textarea><div class="tf-row">'+lvFileInput()+'</div><p class="muted" style="font-size:12.5px;margin:0 0 8px">Si es una ausencia médica o un permiso, adjunta la foto del justificante o del papel que te pidan. También puedes añadirlo después desde «Mis solicitudes».</p><button class="primary">Enviar solicitud</button></form></section>'+
  '<section class="card"><h2>Mis solicitudes</h2>'+(rows.map(function(r){var st=lvStatus(r.status);
    return '<div class="lv-row"><div class="lv-main"><b>'+esc(r.kind)+'</b> '+chip(st)+(r.hrMod?' <span class="chip chip-info">Modificada por RR. HH.</span>':'')+'<p>'+lvRange(r)+'</p>'+(r.comment?'<small>Tu comentario: '+esc(r.comment)+'</small>':'')+(r.hrNote?'<div class="lv-note">💬 RR. HH.: '+esc(r.hrNote)+'</div>':'')+lvFiles(r)+'</div>'+
    '<div class="lv-btns">'+lvAddBtn(r)+(st==='Pendiente'?'<button class="ghost" data-act="lvcancel" data-id="'+r.id+'">Anular</button>':'')+'</div></div>';}).join('')||'<p class="muted">No has enviado solicitudes.</p>')+'</section></div>';
}
function vAusHR(){
  var f=S.ui.lvF||'Pendiente',q=S.ui.lvQ||'',emps=staffList(),ed=S.ui.lvEdit;
  var cnt={Pendiente:0,Aprobada:0,Rechazada:0,Todas:S.leaves.length};S.leaves.forEach(function(l){cnt[lvStatus(l.status)]=(cnt[lvStatus(l.status)]||0)+1;});
  var list=S.leaves.filter(function(l){return (f==='Todas'||lvStatus(l.status)===f)&&(!q||String(l.eid)===q);})
    .sort(function(a,b){var pa=lvStatus(a.status)==='Pendiente'?0:1,pb=lvStatus(b.status)==='Pendiente'?0:1;return pa-pb||(pa===0?String(a.start).localeCompare(String(b.start)):String(b.start).localeCompare(String(a.start)));});
  function tab(k,l){return '<button data-act="lvf" data-v="'+k+'" class="'+(f===k?'on':'')+'">'+l+' <small>('+(cnt[k]||0)+')</small></button>';}
  function lvRowH(l){var e=byId(S.employees,l.eid)||{},st=lvStatus(l.status);
    if(ed===l.id)return '<div class="lv-row lv-edit"><form data-a="lvedit" data-id="'+l.id+'" style="width:100%"><b>'+esc(e.name||'¿?')+' · Nº '+esc(e.no||'')+'</b>'+
      '<div class="grid two"><div><label>Tipo</label><select name="kind">'+kindOpts(l.kind)+'</select></div><div><label>Estado</label><select name="status">'+['Pendiente','Aprobada','Rechazada'].map(function(s){return '<option'+(s===st?' selected':'')+'>'+s+'</option>';}).join('')+'</select></div></div>'+
      '<div class="grid two"><div><label>Desde</label><input type="date" name="start" value="'+esc(l.start)+'" required></div><div><label>Hasta</label><input type="date" name="end" value="'+esc(l.end)+'" required></div></div>'+
      '<label>Nota para el trabajador (la verá en sus solicitudes)</label><textarea name="hrNote" rows="2">'+esc(l.hrNote||'')+'</textarea>'+
      '<div class="row" style="gap:8px;justify-content:flex-start"><button class="primary">Guardar cambios</button><button type="button" class="ghost" data-act="lvx">Cancelar</button></div></form></div>';
    return '<div class="lv-row"><div class="lv-main"><b>'+esc(e.name||'¿?')+'</b> <small class="muted">Nº '+esc(e.no||'')+'</small> '+chip(st)+(l.hrMod?' <span class="chip chip-info">Modificada</span>':'')+(l.byHR?' <span class="chip chip-info">Registrada por RR. HH.</span>':'')+
      '<p><b>'+esc(l.kind)+'</b> · '+lvRange(l)+(Array.isArray(l.files)&&l.files.length?' <span class="chip chip-info">📎 '+l.files.length+'</span>':'')+'</p>'+(l.comment?'<small>«'+esc(l.comment)+'»</small>':'')+(l.hrNote?'<div class="lv-note">💬 '+esc(l.hrNote)+'</div>':'')+lvFiles(l)+
      (l.resolvedBy?'<small class="muted">'+esc(st)+' por '+esc(l.resolvedBy)+(l.resolvedAt?' el '+esc(fechaHora(l.resolvedAt)):'')+'</small>':'')+'</div>'+
      '<div class="lv-btns">'+(st!=='Aprobada'?'<button class="success" data-act="leave" data-id="'+l.id+'" data-v="Aprobada">Aprobar</button>':'')+(st!=='Rechazada'?'<button class="danger" data-act="leave" data-id="'+l.id+'" data-v="Rechazada">Rechazar</button>':'')+
      '<button class="ghost" data-act="lvedit" data-id="'+l.id+'">Modificar</button><button class="ghost" data-act="lvdel" data-id="'+l.id+'">Quitar</button>'+lvAddBtn(l)+'</div></div>';}
  var rows;
  if(q)rows=list.map(lvRowH).join('');
  else{ /* agrupadas por persona: al pulsar el nombre se ven todas sus solicitudes */
    var grp={},ord=[];list.forEach(function(l){if(!grp[l.eid]){grp[l.eid]=[];ord.push(l.eid);}grp[l.eid].push(l);});
    var sq=lvNrm(S.ui.lvS).trim();if(sq)ord=ord.filter(function(eid){return !lvHide(lvHay(eid));});
    rows=ord.map(function(eid){var e=byId(S.employees,eid)||{},all=S.leaves.filter(function(x){return x.eid===eid;}),c={Pendiente:0,Aprobada:0,Rechazada:0};all.forEach(function(x){c[lvStatus(x.status)]=(c[lvStatus(x.status)]||0)+1;});
      var open=S.ui.lvOpen===eid,files=all.reduce(function(n,x){return n+(Array.isArray(x.files)?x.files.length:0);},0);
      var mine=all.slice().sort(function(a,b){var pa=lvStatus(a.status)==='Pendiente'?0:1,pb=lvStatus(b.status)==='Pendiente'?0:1;return pa-pb||(pa===0?String(a.start).localeCompare(String(b.start)):String(b.start).localeCompare(String(a.start)));});
      return '<div class="lvp'+(open?' open':'')+'"><button class="lvp-h" data-act="lvopen" data-eid="'+eid+'"><span class="lvp-n"><b>'+esc(e.name||'¿?')+'</b> <small class="muted">Nº '+esc(e.no||'')+(e.center?' · '+esc(e.center):'')+'</small></span><span class="lvp-c">'+
        (c.Pendiente?'<span class="chip chip-pend">⏳ '+c.Pendiente+'</span>':'')+(c.Aprobada?'<span class="chip chip-ok">✅ '+c.Aprobada+'</span>':'')+(c.Rechazada?'<span class="chip chip-no">⛔ '+c.Rechazada+'</span>':'')+(files?'<span class="chip chip-info">📎 '+files+'</span>':'')+
        '<span class="lvp-t">'+all.length+(all.length===1?' solicitud':' solicitudes')+' '+(open?'▲':'▼')+'</span></span></button>'+
        (open?'<div class="lvp-b">'+mine.map(lvRowH).join('')+'</div>':'<div class="lvp-p">'+grp[eid].slice(0,3).map(function(l){return '<span>'+esc(l.kind)+' · '+esc(lvRange(l))+'</span>';}).join('')+(grp[eid].length>3?'<span>+'+(grp[eid].length-3)+' más</span>':'')+'</div>')+'</div>';}).join('');
    if(sq){var shown={};ord.forEach(function(x){shown[x]=1;});
      var oth=staffList().filter(function(e){return !shown[e.id]&&!lvHide(lvHay(e.id));}).slice(0,12);
      rows+=oth.map(function(e){var n=S.leaves.filter(function(x){return x.eid===e.id;}).length;
        return '<div class="lvp lvp-other"><div class="lvp-h"><span class="lvp-n"><b>'+esc(e.name)+'</b> <small class="muted">Nº '+esc(e.no||'')+(e.center?' · '+esc(e.center):'')+'</small></span><span class="lvp-c">'+(n?'<span class="muted" style="font-size:13px">'+(f==='Todas'?'':'Nada en esta pestaña · ')+n+(n===1?' solicitud':' solicitudes')+' en total</span><button class="ghost" data-act="lvseeall" data-eid="'+e.id+'">Ver sus solicitudes</button>':'<span class="muted" style="font-size:13px">No tiene ninguna solicitud</span>')+'</span></div></div>';}).join('');
      if(!rows)rows='<p class="muted">Nadie coincide con «'+esc(S.ui.lvS)+'». Busca por nombre, nº de operario, sección o tipo.</p>';}}
  return '<h1>Ausencias del personal</h1><p class="muted">Aquí ves todas las solicitudes. Puedes aprobarlas, rechazarlas o modificarlas (fechas, tipo o estado), y dejar una nota que verá el trabajador.</p>'+
  '<section class="card"><div class="ctabs">'+tab('Pendiente','⏳ Pendientes')+tab('Aprobada','✅ Aprobadas')+tab('Rechazada','⛔ Rechazadas')+tab('Todas','Todas')+'</div>'+
  '<input type="search" id="lvsearch" class="lv-search" placeholder="🔎 Buscar por nombre, nº, sección o tipo (vacaciones, baja…)" value="'+esc(q?'':(S.ui.lvS||''))+'" autocomplete="off">'+'<label style="margin-top:8px">Persona'+(q?' <button class="ghost lv-clr" data-act="lvclr">✕ Ver todas las personas</button>':'')+'</label><select data-chg="lvq"><option value="">Todas las personas</option>'+emps.map(function(e){return '<option value="'+e.id+'"'+(String(e.id)===q?' selected':'')+'>'+esc(e.name)+' · '+esc(e.no)+'</option>';}).join('')+'</select>'+
  '<div style="margin-top:12px">'+(rows||'<p class="muted">No hay ausencias '+(f==='Todas'?'':f==='Pendiente'?'pendientes':f==='Aprobada'?'aprobadas':'rechazadas')+(q?' de esta persona':'')+'.</p>')+'</div></section>'+
  '<section class="card"><details><summary><b>➕ Registrar una ausencia a un trabajador</b> <small class="muted">(p. ej. una baja médica que te comunican)</small></summary><form data-a="lvhr" style="margin-top:10px"><label>Trabajador</label><select name="eid" required><option value="">Selecciona</option>'+emps.map(function(e){return '<option value="'+e.id+'">'+esc(e.name)+' · '+esc(e.no)+'</option>';}).join('')+'</select>'+
  '<div class="grid two"><div><label>Tipo</label><select name="kind" required>'+kindOpts('Baja médica')+'</select></div><div><label>Estado</label><select name="status"><option>Aprobada</option><option>Pendiente</option></select></div></div>'+
  '<div class="grid two"><div><label>Desde</label><input type="date" name="start" required></div><div><label>Hasta</label><input type="date" name="end" required></div></div><label>Nota para el trabajador (opcional)</label><textarea name="hrNote" rows="2"></textarea><button class="primary">Registrar ausencia</button></form></details></section>';
}
C.leave=function(b){var l=byId(S.leaves,+b.dataset.id);if(!l)return;l.status=b.dataset.v;l.resolvedBy=(me()||{}).name||'RR. HH.';l.resolvedAt=nowStr();if(S.ui.lvEdit===l.id)S.ui.lvEdit=null;flash('Ausencia '+(l.status==='Aprobada'?'aprobada':'rechazada')+'.','success');stay();};
C.lvf=function(b){S.ui.lvF=b.dataset.v;S.ui.lvEdit=null;stay();};
function lvNrm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function lvHide(h){var w=lvNrm(S.ui.lvS).trim().split(/\s+/).filter(Boolean);return w.length&&!w.every(function(x){return h.indexOf(x)>=0;});}
var lvST=null;document.addEventListener('input',function(ev){if(!ev.target||ev.target.id!=='lvsearch')return;S.ui.lvS=ev.target.value;if(S.ui.lvQ){S.ui.lvQ='';S.ui.lvOpen=null;}clearTimeout(lvST);
  lvST=setTimeout(function(){var el=document.getElementById('lvsearch'),pos=el?el.selectionStart:null;stay();setTimeout(function(){var n=document.getElementById('lvsearch');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}}},0);},250);});
function lvHay(eid){var e=byId(S.employees,eid)||{},no=String(e.no||'');return lvNrm([e.name,no,no.replace(/^0+/,''),e.center].concat(S.leaves.filter(function(x){return x.eid===eid;}).map(function(x){return x.kind+' '+lvStatus(x.status);})).join(' '));}
C.lvseeall=function(b){S.ui.lvF='Todas';S.ui.lvOpen=+b.dataset.eid;stay();};
C.lvclr=function(){S.ui.lvQ='';S.ui.lvEdit=null;stay();};
C.lvopen=function(b){var e=+b.dataset.eid;S.ui.lvOpen=S.ui.lvOpen===e?null:e;S.ui.lvEdit=null;stay();};
C.lvedit=function(b){S.ui.lvEdit=+b.dataset.id;stay();};
C.lvx=function(){S.ui.lvEdit=null;stay();};
C.lvdel=function(b){var l=byId(S.leaves,+b.dataset.id);if(!l||!confirm('¿Quitar esta ausencia? El trabajador dejará de verla.'))return;S.leaves=S.leaves.filter(function(x){return x.id!==l.id;});flash('Ausencia quitada.','success');stay();};
C.lvcancel=function(b){var l=byId(S.leaves,+b.dataset.id);if(!l||lvStatus(l.status)!=='Pendiente'||!confirm('¿Anular esta solicitud?'))return;S.leaves=S.leaves.filter(function(x){return x.id!==l.id;});flash('Solicitud anulada.','success');stay();};
A.lvedit=function(f,form){var l=byId(S.leaves,+form.dataset.id);if(!l)return stay();
  if(!f.start||!f.end||f.end<f.start){flash('Revisa las fechas.','error');return stay();}
  var changed=l.kind!==f.kind||l.start!==f.start||l.end!==f.end;
  l.kind=f.kind;l.start=f.start;l.end=f.end;l.hrNote=(f.hrNote||'').trim();if(changed)l.hrMod=1;
  if(lvStatus(l.status)!==f.status){l.status=f.status;l.resolvedBy=(me()||{}).name||'RR. HH.';l.resolvedAt=nowStr();}
  l.modAt=nowStr();S.ui.lvEdit=null;flash('Ausencia actualizada.','success');stay();};
A.lvhr=function(f){if(!f.eid||!f.kind||!f.start||!f.end||f.end<f.start){flash('Elige trabajador, tipo y fechas.','error');return stay();}
  var st=f.status==='Pendiente'?'Pendiente':'Aprobada';
  S.leaves.push({id:nextId(),eid:+f.eid,kind:f.kind,start:f.start,end:f.end,comment:'',hrNote:(f.hrNote||'').trim(),status:st,byHR:1,created:nowStr(),resolvedBy:st==='Aprobada'?((me()||{}).name||'RR. HH.'):'',resolvedAt:st==='Aprobada'?nowStr():''});
  flash('Ausencia registrada.','success');stay();};

