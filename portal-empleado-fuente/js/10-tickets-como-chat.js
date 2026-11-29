/* ---------- tickets como chat ---------- */
function msgTs(m){return +m.ts||Date.parse(m.created)||0;}
function tMine(){var u=me();if(!u)return [];var hr=role()==='hr';return S.tickets.filter(function(t){return hr||t.eid===u.id;});}
function tMsgs(tid){return S.tmsgs.filter(function(m){return m.tid===tid;}).sort(function(a,b){return msgTs(a)-msgTs(b);});}
function tRead(tid){var u=me();if(!u)return 0;var r=byId(S.treads,'tr-'+tid+'-'+u.id);return r?+r.at||0:0;}
function tUnread(t){var u=me();if(!u)return 0;var r=tRead(t.id);return S.tmsgs.filter(function(m){return m.tid===t.id&&m.sender!==u.id&&msgTs(m)>r;}).length;}
function tUnreadAll(){if(!S.session||!me())return 0;var r=role();if(r!=='hr'&&r!=='employee')return 0;return tMine().reduce(function(a,t){return a+tUnread(t);},0);}
function tLast(t){var ms=tMsgs(t.id);return ms.length?ms[ms.length-1]:null;}
function tMarkRead(tid){var u=me();if(!u)return;var id='tr-'+tid+'-'+u.id,r=byId(S.treads,id),last=tMsgs(tid).reduce(function(a,m){return Math.max(a,msgTs(m));},0),at=Math.max(Date.now(),last);
  if(r)r.at=at;else S.treads.push({id:id,tid:tid,eid:u.id,at:at});}
function hhmm(m){var d=new Date(msgTs(m));if(isNaN(d))return '';var t=pad(d.getHours())+':'+pad(d.getMinutes()),k=isoD(d);return k===isoD(today())?t:fDMY(k)+' '+t;}
function nl2br(s){return esc(s).replace(/\n/g,'<br>');}
function tkLink(){var n=tUnreadAll();try{document.title=(n?'('+n+') ':'')+'Portal del empleado · García de Pou';}catch(e){}
  return '<a href="#" data-go="tickets"'+(n?' class="nav-alert"':'')+'>Tickets a RRHH'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';}
function tkBanner(){var n=tUnreadAll();if(!n||S.ui.view==='tickets')return '';return '<a href="#" data-go="tickets" class="tk-banner">💬 Tienes '+n+' mensaje'+(n===1?'':'s')+' nuevo'+(n===1?'':'s')+' en Tickets a RRHH. Pulsa para leer'+(n===1?'lo':'los')+'.</a>';}
function ausLink(){var hr=role()==='hr',n=hr?S.leaves.filter(function(l){return lvStatus(l.status)==='Pendiente';}).length:0;return '<a href="#" data-go="ausencias">'+(hr?'Ausencias':'Solicitar ausencias')+(n?' <span class="badge-amber">'+n+'</span>':'')+'</a>';}
function uhLink(){var n=S.uhours.filter(function(h){return h.status==='Pendiente';}).length;return '<a href="#" data-go="comite">Horas sindicales'+(n?' <span class="badge-amber">'+n+'</span>':'')+'</a>';}

function vTickets(){
  var hr=role()==='hr',u=me(),open=S.ui.tOpen;
  var rows=tMine().slice().sort(function(a,b){var la=tLast(a),lb=tLast(b);return (lb?msgTs(lb):0)-(la?msgTs(la):0);});
  var t=typeof open==='number'?byId(S.tickets,open):null;if(t&&!hr&&t.eid!==u.id)t=null;
  if(t&&tUnread(t)&&!document.hidden)tMarkRead(t.id);
  var listHtml='<button class="primary full" data-act="tnew">✏️ '+(hr?'Nuevo mensaje a un trabajador':'Nuevo ticket')+'</button>'+(rows.map(function(x){var n=tUnread(x),l=tLast(x),e=byId(S.employees,x.eid)||{};
    return '<a href="#" class="chat-item'+(t&&t.id===x.id?' on':'')+(n?' unread':'')+'" data-act="topen" data-id="'+x.id+'"><div class="ci-top"><b>'+esc(hr?(e.name||'¿?'):x.subject)+'</b><small>'+(l?hhmm(l):'')+'</small></div>'+
    '<div class="ci-sub">'+(hr?esc(x.subject)+' · ':'')+esc(x.cat||'')+' · '+esc(x.status||'')+'</div><div class="ci-last">'+(l?esc(String(l.message).slice(0,70)):'')+(n?'<span class="badge-red">'+n+'</span>':'')+'</div></a>';}).join('')||'<p class="muted" style="padding:10px">'+(hr?'Todavía no hay conversaciones.':'No tienes tickets. Pulsa «Nuevo ticket» para escribir a RR. HH.')+'</p>');
  var main;
  if(open==='new'){
    main='<div class="chat-head"><button class="ghost chat-back" data-act="tback">‹ Volver</button><b>'+(hr?'Nuevo mensaje a un trabajador':'Nuevo ticket a RR. HH.')+'</b></div><form data-a="ticket" class="chat-new">'+
      (hr?'<label>Trabajador</label><select name="eid" required><option value="">Selecciona</option>'+staffList().filter(function(e){return e.id!==u.id;}).map(function(e){return '<option value="'+e.id+'">'+esc(e.name)+' · '+esc(e.no)+'</option>';}).join('')+'</select>':
          '<label>Categoría</label><select name="category"><option>Nómina</option><option>Cambio de domiciliación bancaria</option><option>Turnos y fichaje</option><option>Vacaciones y ausencias</option><option>Certificados</option><option>Documentos</option><option>Otros</option></select>')+
      '<label>Asunto</label><input name="subject" required maxlength="120"><label>Mensaje</label><textarea name="message" rows="4"></textarea>'+(hr?'':'<div class="tf-bank" style="display:none">🏦 Para cambiar la cuenta donde cobras la nómina, indica el nuevo IBAN y adjunta una foto del <b>certificado de titularidad</b> del banco (o de la libreta / app donde salga tu nombre y el IBAN). A partir de qué nómina se aplica te lo confirmará RR. HH.</div>')+'<div class="tf-row">'+tFileInput()+'</div><button class="primary">Enviar</button></form>';
  }else if(t){var e=byId(S.employees,t.eid)||{};
    var msgs=tMsgs(t.id).map(function(m){var mine=m.sender===u.id,s=byId(S.employees,m.sender)||{};return '<div class="bub '+(mine?'me':'them')+'">'+(mine?'':'<div class="bub-who">'+esc(s.name||'RR. HH.')+'</div>')+'<div>'+trMsgHtml(m,t)+'</div>'+tFiles(m)+'<div class="bub-t">'+hhmm(m)+'</div></div>';}).join('');
    main='<div class="chat-head"><button class="ghost chat-back" data-act="tback">‹ Volver</button><div><b>'+esc(t.subject)+'</b><br><small class="muted">'+(hr?esc(e.name||'¿?')+' · Nº '+esc(e.no||'')+' · ':'')+esc(t.cat||'')+'</small></div><span style="margin-left:auto">'+chip(t.status||'Abierto')+'</span>'+
      (hr?(t.status!=='Resuelto'?'<button class="success" data-act="tclose" data-id="'+t.id+'">Marcar resuelto</button>':'<button class="ghost" data-act="treopen" data-id="'+t.id+'">Reabrir</button>'):'')+'</div>'+
      '<div class="chat-body">'+(msgs||'<p class="muted">Sin mensajes.</p>')+'</div>'+
      '<form data-a="treply" data-id="'+t.id+'" class="chat-foot"><textarea name="message" class="chat-input" rows="2" placeholder="Escribe un mensaje… (Intro para enviar, Mayús+Intro para salto de línea)"></textarea>'+tFileInput()+'<button class="primary">Enviar</button></form>'+
      (t.status==='Resuelto'?'<p class="muted" style="font-size:12px;margin:6px 0 0">Esta conversación está marcada como resuelta. '+(hr?'':'Si escribes, se vuelve a abrir.')+'</p>':'');
  }else main='<div class="chat-empty"><div style="font-size:40px">💬</div><p class="muted">Elige una conversación de la lista'+(hr?'':' o crea un ticket nuevo')+'.</p></div>';
  return '<h1>Tickets a RRHH</h1><p class="muted">'+(hr?'Conversaciones con el personal. Cuando alguien te escribe, el apartado parpadea en rojo hasta que lo lees.':'Escribe a RR. HH. y sigue la conversación aquí. Cuando te respondan, el apartado parpadeará en rojo.')+'</p>'+
    '<div class="chat-wrap'+(open!=null&&open!==''?' has-open':'')+'"><aside class="chat-list">'+listHtml+'</aside><section class="chat-main">'+main+'</section></div>';
}
C.topen=function(b){S.ui.tOpen=+b.dataset.id;tMarkRead(S.ui.tOpen);stay();};
C.tnew=function(){S.ui.tOpen='new';stay();};
C.tback=function(){S.ui.tOpen=null;stay();};
C.tclose=function(b){var t=byId(S.tickets,+b.dataset.id);if(!t)return;t.status='Resuelto';t.updated=nowStr();flash('Conversación marcada como resuelta.','success');stay();};
C.treopen=function(b){var t=byId(S.tickets,+b.dataset.id);if(!t)return;t.status='En curso';t.updated=nowStr();stay();};
A.ticket=function(f){
  var hr=role()==='hr',u=me();if(!f.subject.trim()||!f.message.trim()||(hr&&!f.eid)){flash('Completa '+(hr?'trabajador, ':'')+'asunto y mensaje.','error');return stay();}
  var id=nextId(),now=Date.now();
  S.tickets.push({id:id,eid:hr?+f.eid:u.id,cat:hr?'Mensaje de RR. HH.':f.category,subject:f.subject.trim(),message:f.message.trim(),status:hr?'En curso':'Abierto',created:nowStr(),updated:nowStr(),by:u.id});
  S.tmsgs.push({tid:id,sender:u.id,message:f.message.trim(),created:nowStr(),ts:now});
  S.ui.tOpen=id;tMarkRead(id);flash(hr?'Mensaje enviado.':'Ticket enviado a RR. HH.','success');stay();
};
A.treply=function(f,form){
  var t=byId(S.tickets,+form.dataset.id),u=me();if(!t||!f.message.trim())return stay();
  S.tmsgs.push({tid:t.id,sender:u.id,message:f.message.trim(),created:nowStr(),ts:Date.now()});t.updated=nowStr();
  if(role()==='hr'){if(t.status!=='Resuelto')t.status='En curso';}else if(t.status==='Resuelto')t.status='Abierto';
  tMarkRead(t.id);stay();
  setTimeout(function(){var n=document.querySelector('textarea.chat-input');if(n)n.focus();},0);
};
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&e.target&&e.target.classList&&e.target.classList.contains('chat-input')){e.preventDefault();var fm=e.target.form;if(!e.target.value.trim())return;if(fm.requestSubmit)fm.requestSubmit();else fm.querySelector('button').click();}});
document.addEventListener('change',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-chg');if(c==='lvq'){S.ui.lvQ=e.target.value;S.ui.lvEdit=null;stay();}});
function remoteRender(){
  var a=document.activeElement,ci=a&&a.classList&&a.classList.contains('chat-input')?{v:a.value,s:a.selectionStart,id:a.form&&a.form.dataset.id}:null;
  if(!ci&&(busyTyping()||document.querySelector('.demo-modal'))){pendingRemote=true;return;}
  pendingRemote=false;var y=window.scrollY;render(false);window.scrollTo(0,y);
  if(ci){var n=document.querySelector('textarea.chat-input');if(n&&(!ci.id||(n.form&&n.form.dataset.id===ci.id))){n.value=ci.v;n.focus();try{n.setSelectionRange(ci.s,ci.s);}catch(x){}}}
}

