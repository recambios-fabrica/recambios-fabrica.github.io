/* ---------- horas sindicales con autorización de RR. HH. ---------- */
function uhSt(h){return h.status||'Autorizada';}
function uhUsed(eid,ym){return S.uhours.filter(function(h){return h.eid===eid&&String(h.date).slice(0,7)===ym&&uhSt(h)==='Autorizada';}).reduce(function(a,h){return a+(+h.hours||0);},0);}
function uhPend(eid,ym){return S.uhours.filter(function(h){return h.eid===eid&&String(h.date).slice(0,7)===ym&&uhSt(h)==='Pendiente';}).reduce(function(a,h){return a+(+h.hours||0);},0);}
function uhRow(h,hr,u){var e=byId(S.employees,h.eid)||{},st=uhSt(h);
  return '<div class="lv-row"><div class="lv-main"><b>'+esc(e.name||'¿?')+' · '+f1(+h.hours)+' h</b> '+chip(st)+'<p>'+esc(fDMY(h.date))+(h.from?' · '+esc(h.from)+'–'+esc(h.to||''):'')+(h.reason?' · '+esc(h.reason):'')+'</p><small class="muted">Pedido el '+esc(String(h.created||'').slice(0,16).replace('T',' '))+(h.resolvedBy?' · '+esc(st)+' por '+esc(h.resolvedBy):'')+'</small></div>'+
  '<div class="lv-btns">'+(hr&&st==='Pendiente'?'<button class="success" data-act="uhok" data-id="'+h.id+'">Autorizar</button><button class="danger" data-act="uhno" data-id="'+h.id+'">Denegar</button>':'')+
  ((hr||(h.eid===u.id&&st==='Pendiente'))?'<button class="ghost" data-act="uhdel" data-id="'+h.id+'">Quitar</button>':'')+'</div></div>';}
function vHoras(){
  var hr=role()==='hr',u=me(),ym=S.ui.uhMonth||isoD(today()).slice(0,7),a=ym.split('-'),mName=cap(MONTHS[+a[1]-1])+' '+a[0],mem=uhMembers();
  var list=S.uhours.filter(function(h){return String(h.date).slice(0,7)===ym;}).sort(function(x,y){return x.date<y.date?1:-1;});
  var pend=S.uhours.filter(function(h){return uhSt(h)==='Pendiente';}).sort(function(x,y){return x.date<y.date?-1:1;});
  var table='<div style="overflow-x:auto"><table class="vac-table uh-table"><thead><tr><th>Persona</th><th>Horas del mes</th><th>Autorizadas</th><th>Pendientes</th><th>Le quedan</th>'+(hr?'<th>Crédito mensual</th>':'')+'</tr></thead><tbody>'+
    mem.map(function(e){var al=uhAllow(e.id),us=uhUsed(e.id,ym),pe=uhPend(e.id,ym),left=al-us,pc=al>0?Math.min(100,us/al*100):100;
      return '<tr'+(e.id===u.id?' class="uh-me"':'')+'><td><b>'+esc(e.name)+'</b>'+(e.id===u.id?' <small class="muted">(tú)</small>':'')+'</td><td>'+f1(al)+' h</td><td>'+f1(us)+' h</td><td>'+(pe?'<b style="color:#b26b00">'+f1(pe)+' h</b>':'—')+'</td>'+
      '<td><b class="'+(left<0?'uh-neg':'uh-pos')+'">'+f1(left)+' h</b><div class="uh-bar"><i style="width:'+pc.toFixed(1)+'%;'+(left<0?'background:#b42318':'')+'"></i></div>'+(pe&&left-pe<0?'<small style="color:#b42318">Si se autoriza lo pendiente: '+f1(left-pe)+' h</small>':'')+'</td>'+
      (hr?'<td><span style="display:flex;gap:6px;align-items:center"><input type="number" min="0" max="200" step="0.5" id="uhc-'+e.id+'" value="'+al+'" style="width:75px"><button data-act="uhsave" data-id="'+e.id+'">Guardar</button></span></td>':'')+'</tr>';}).join('')+'</tbody></table></div>';
  return '<section class="card"><div class="calendar-toolbar"><a class="calendar-arrow" href="#" data-act="uhmonth" data-d="-1">‹</a><h2>Horas sindicales · '+mName+'</h2><a class="calendar-arrow" href="#" data-act="uhmonth" data-d="1">›</a></div>'+
  '<p class="muted">Solo lo ven RR. HH. y el comité de empresa. Las horas cuentan como gastadas cuando RR. HH. las autoriza.</p>'+
  (mem.length?table:'<p class="muted">No hay miembros del comité dados de alta. RR. HH. puede crear sus cuentas con «Tipo de cuenta: Comité de empresa».</p>')+'</section>'+
  (hr?'<section class="card" id="uh-pend"><h2>Peticiones por autorizar'+(pend.length?' ('+pend.length+')':'')+'</h2>'+(pend.map(function(h){return uhRow(h,hr,u);}).join('')||'<p class="muted">No hay peticiones pendientes.</p>')+'</section>':'')+
  (role()==='committee'?'<section class="card"><h2>Pedir horas sindicales</h2><p class="muted">RR. HH. recibirá la petición y la autorizará o denegará.</p><form data-a="uhour"><div class="grid two"><div><label>Día</label><input type="date" name="date" value="'+isoD(today())+'" required></div><div><label>Horas</label><input type="number" name="hours" min="0.5" max="24" step="0.5" placeholder="Ej. 2,5" required></div></div><div class="grid two"><div><label>Desde (opcional)</label><input type="time" name="from"></div><div><label>Hasta (opcional)</label><input type="time" name="to"></div></div><label>Motivo (opcional)</label><input name="reason" maxlength="200" placeholder="Ej. Reunión comité, formación sindical…"><button class="primary">Enviar petición a RR. HH.</button></form></section>':'')+
  '<section class="card"><h2>Peticiones de '+mName+'</h2>'+(list.map(function(h){return uhRow(h,hr,u);}).join('')||'<p class="muted">No hay horas sindicales pedidas este mes.</p>')+'</section>';
}
A.uhour=function(f){var h=+String(f.hours).replace(',','.');if(!f.date||!(h>0)){flash('Indica el día y las horas.','error');return stay();}
  var ym=f.date.slice(0,7),u=me(),left=uhAllow(u.id)-uhUsed(u.id,ym)-uhPend(u.id,ym)-h;
  S.uhours.push({id:nextId(),eid:u.id,date:f.date,hours:h,from:f.from||'',to:f.to||'',reason:(f.reason||'').trim(),status:'Pendiente',created:nowStr()});
  S.ui.uhMonth=ym;flash('Petición enviada a RR. HH.: '+f1(h)+' h el '+fDMY(f.date)+'. '+(left<0?'⚠️ Si se autoriza, te pasarías del crédito de este mes en '+f1(-left)+' h.':'Si se autoriza, te quedarán '+f1(left)+' h este mes.'),left<0?'error':'success');stay();};
C.uhok=function(b){var h=byId(S.uhours,+b.dataset.id);if(!h)return;h.status='Autorizada';h.resolvedBy=(me()||{}).name||'RR. HH.';h.resolvedAt=nowStr();flash('Horas autorizadas.','success');stay();};
C.uhno=function(b){var h=byId(S.uhours,+b.dataset.id);if(!h)return;h.status='Denegada';h.resolvedBy=(me()||{}).name||'RR. HH.';h.resolvedAt=nowStr();flash('Horas denegadas.','success');stay();};
C.uhdel=function(b){var h=byId(S.uhours,+b.dataset.id);if(!h)return;if(role()!=='hr'&&(h.eid!==me().id||uhSt(h)!=='Pendiente'))return;if(!confirm('¿Quitar esta petición de horas sindicales?'))return;S.uhours=S.uhours.filter(function(x){return x.id!==h.id;});flash('Petición quitada.','success');stay();};

