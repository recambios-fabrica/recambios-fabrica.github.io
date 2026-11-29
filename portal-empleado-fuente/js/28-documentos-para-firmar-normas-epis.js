/* ===== 35) Documentos para firmar (normas, EPIs, formaciones…) ===== */
SHARED.push('sdocs','sdsigs');
function sdActive(e){return e&&e.active!==0&&e.active!==false&&isStaffRole(e.role);}
function sdTargets(d){var secs=(d.secs||[]).map(secNorm),nos=(d.nos||[]).map(function(x){return noNorm(x);});
  return S.employees.filter(sdActive).filter(function(e){if(d.aud==='secs')return secs.indexOf(secNorm(e.center))>=0;if(d.aud==='people')return nos.indexOf(noNorm(e.no))>=0;return true;});}
function sdIsMine(d){var u=me();if(!u||!d||d.active===0)return false;if(d.aud==='secs')return (d.secs||[]).map(secNorm).indexOf(secNorm(u.center))>=0;if(d.aud==='people')return (d.nos||[]).map(function(x){return noNorm(x);}).indexOf(noNorm(u.no))>=0;return true;}
function sdSig(did,eid){return S.sdsigs.filter(function(s){return +s.did===+did&&s.eid===eid;})[0]||null;}
function sdMine(){var u=me();return (S.sdocs||[]).filter(function(d){return sdIsMine(d)||sdSig(d.id,u.id);}).sort(function(a,b){return String(b.created).localeCompare(String(a.created));});}
function sdPendingCount(){var u=me();if(!u||role()==='hr'||role()==='sup'||role()==='dir')return 0;return sdMine().filter(function(d){return d.active!==0&&!sdSig(d.id,u.id);}).length;}
function sdAud(d){return d.aud==='secs'?'Secciones: '+(d.secs||[]).join(', '):d.aud==='people'?(d.nos||[]).length+' persona'+((d.nos||[]).length===1?'':'s'):'Toda la plantilla';}
/* --- vista del trabajador --- */
function sdWorkerView(){var u=me(),list=sdMine(),pend=list.filter(function(d){return d.active!==0&&!sdSig(d.id,u.id);}),done=list.filter(function(d){return sdSig(d.id,u.id);});
  var h='<div class="card-title-row"><div><h1>Documentos para firmar</h1><p class="muted">Normas, EPIs, formaciones y otros documentos de la empresa. Léelos y fírmalos con tu número de empleado y tu PIN.</p></div></div>';
  if(!pend.length)h+='<section class="card"><p>✅ No tienes documentos pendientes de firmar.</p></section>';
  pend.forEach(function(d){h+='<section class="card sd-card" id="sd-'+d.id+'"><span class="medical-badge">✍️ PENDIENTE DE FIRMA</span><h2>'+esc(d.title)+'</h2>'+(d.deadline?'<p class="muted">Fírmalo antes del <b>'+fechaLarga(d.deadline)+'</b>.</p>':'')+
    (d.desc?'<p class="sd-desc">'+esc(d.desc).replace(/\n/g,'<br>')+'</p>':'')+'<div class="sd-files"><b>Documento:</b> '+tFiles({files:d.files||[]})+'</div>'+
    '<form data-a="sdsign" data-id="'+d.id+'"><label class="check privacy-check"><input type="checkbox" name="read" required> He leído y entendido este documento.</label>'+
    signIdFields('sd-pin-'+d.id)+'<input id="sd-pin-'+d.id+'" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off"></div></div><button class="primary">Firmar documento</button><p class="muted privacy-sign-note">Tu firma queda registrada con fecha y hora. RR. HH. lo ve al momento.</p></form></section>';});
  if(done.length)h+='<section class="card"><h2>Ya firmados</h2>'+done.map(function(d){var s=sdSig(d.id,u.id);return '<div class="row wrap"><div><b>'+esc(d.title)+'</b><p class="muted">✅ Firmado el '+esc(fechaHora(s.at))+'</p></div><div>'+tFiles({files:d.files||[]})+'</div></div>';}).join('')+'</section>';
  return h;}
A.sdsign=function(f,form){var did=+form.dataset.id,u=me(),d=byId(S.sdocs,did);
  if(!d){flash('Ese documento ya no existe.','error');return stay();}
  if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has leído el documento.','error');return stay('sd-'+did);}
  if(sdSig(did,u.id)){flash('Ya habías firmado este documento.','success');return stay();}
  var b=form.querySelector('button');if(b)b.disabled=true;
  signCheck(f).then(function(r){
    if(r==='no'){if(b)b.disabled=false;flash('El número de empleado no coincide con tu cuenta. Escribe tu número y tu PIN para firmar.','error');return stay('sd-'+did);}
    if(r!=='ok'){if(b)b.disabled=false;flash('El PIN no es correcto. Escribe tu PIN para firmar.','error');return stay('sd-'+did);}
    S.sdsigs.push({id:'sd'+did+'e'+u.id,did:did,eid:u.id,title:d.title,at:nowStr()});
    flash('Documento firmado. RR. HH. ya lo ve.','success');stay();
  },function(e){if(b)b.disabled=false;flash('No se ha podido comprobar el PIN: '+((e&&e.message)||e),'error');stay('sd-'+did);});};
/* --- vista de RR. HH. --- */
function sdStats(d){var t=sdTargets(d),sig=0;t.forEach(function(e){if(sdSig(d.id,e.id))sig++;});return {t:t,n:t.length,s:sig};}
function sdHrView(){var secs=empSections(),open=S.ui.sdOpen,docs=(S.sdocs||[]).slice().sort(function(a,b){return String(b.created).localeCompare(String(a.created));});
  var aud=S.ui.sdAud||'all';
  var form='<section class="card"><details'+(S.ui.sdNew?' open':'')+'><summary data-act="sdnew"><b>➕ Enviar un documento para firmar</b></summary><form data-a="sdcreate" class="sd-form">'+
    '<label>Título</label><input name="title" required maxlength="120" placeholder="Ej. Normas de seguridad en la Nave 1">'+
    '<label>Explicación (opcional)</label><textarea name="desc" rows="3" maxlength="1500" placeholder="Qué es y por qué hay que firmarlo"></textarea>'+
    '<label>Documento en PDF</label><input type="file" name="sdfile" accept="application/pdf" required>'+
    '<label>Para quién</label><div class="sd-aud">'+[['all','Toda la plantilla'],['secs','Unas secciones'],['people','Personas concretas']].map(function(o){return '<label class="medical-choice"><input type="radio" name="aud" value="'+o[0]+'" data-chg="sdaud"'+(aud===o[0]?' checked':'')+'> <span>'+o[1]+'</span></label>';}).join('')+'</div>'+
    (aud==='secs'?'<div class="sd-secs">'+secs.map(function(s){return '<label class="nt-chk"><input type="checkbox" name="sec" value="'+esc(s)+'"> '+esc(s)+'</label>';}).join('')+'</div>':'')+
    (aud==='people'?'<label>Números de empleado (separados por comas o espacios)</label><textarea name="nos" rows="2" placeholder="04821, 3596, 1815"></textarea>':'')+
    '<label>Fecha límite (opcional)</label><input type="date" name="deadline">'+
    '<button class="primary">Enviar para firmar</button><p class="muted" style="font-size:12px">A cada persona le llega un aviso al móvil o al correo si los tiene activados.</p></form></details></section>';
  var list=docs.length?docs.map(function(d){var st=sdStats(d),pc=st.n?Math.round(st.s/st.n*100):0,isOpen=+open===+d.id;
    var h='<section class="card sd-hr'+(d.active===0?' sd-closed':'')+'"><button class="sd-head" data-act="sdopen" data-id="'+d.id+'"><div><b>'+esc(d.title)+'</b>'+(d.active===0?' <span class="chip chip-no">Cerrado</span>':'')+'<p class="muted">'+esc(sdAud(d))+' · enviado el '+esc(fDMY(String(d.created||'').slice(0,10)))+(d.deadline?' · límite '+esc(fDMY(d.deadline)):'')+'</p></div><div class="sd-prog"><span class="rp-bar"><i style="width:'+pc+'%;background:'+(pc===100?'#2f8a57':'#2f7de1')+'"></i></span><b>'+st.s+' de '+st.n+'</b></div></button>';
    if(isOpen){var pend=st.t.filter(function(e){return !sdSig(d.id,e.id);}),done=st.t.filter(function(e){return sdSig(d.id,e.id);});
      h+='<div class="sd-body"><div class="sd-files">'+tFiles({files:d.files||[]})+'</div><div class="bk-btns">'+(pend.length&&d.active!==0?'<button data-act="sdremind" data-id="'+d.id+'">🔔 Recordar a los '+pend.length+' que faltan</button>':'')+'<button class="primary" data-act="sdxls" data-id="'+d.id+'">⬇ Descargar Excel</button>'+(d.active!==0?'<button class="ghost" data-act="sdclose" data-id="'+d.id+'">Cerrar (ya no se puede firmar)</button>':'')+'</div>'+
        '<div class="sd-cols"><div><h3>Faltan ('+pend.length+')</h3>'+(pend.map(function(e){return '<div class="sd-p">'+esc(e.name)+' <small>nº '+esc(e.no)+' · '+esc(e.center||'')+'</small></div>';}).join('')||'<p class="muted">Nadie.</p>')+'</div>'+
        '<div><h3>Firmado ('+done.length+')</h3>'+(done.map(function(e){var s=sdSig(d.id,e.id);return '<div class="sd-p">✅ '+esc(e.name)+' <small>'+esc(fechaHora(s.at))+'</small></div>';}).join('')||'<p class="muted">Todavía nadie.</p>')+'</div></div></div>';}
    return h+'</section>';}).join(''):'<section class="card"><p class="muted">Todavía no has enviado ningún documento para firmar.</p></section>';
  return '<div class="card-title-row"><div><h1>Documentos para firmar</h1><p class="muted">Envía normas, EPIs, formaciones o protocolos a la plantilla y mira quién los ha firmado.</p></div></div>'+form+list;}
C.sdnew=function(){S.ui.sdNew=!S.ui.sdNew;stay();};
C.sdopen=function(b){S.ui.sdOpen=+S.ui.sdOpen===+b.dataset.id?null:+b.dataset.id;stay();};
document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-chg')==='sdaud'){S.ui.sdAud=t.value;S.ui.sdNew=true;
  var f=t.form,keep={title:f.title.value,desc:f.desc.value,deadline:f.deadline.value};stay();var g=document.querySelector('form[data-a=sdcreate]');if(g){g.title.value=keep.title;g.desc.value=keep.desc;g.deadline.value=keep.deadline;}}});
A.sdcreate=function(f,form){var inp=form.querySelector('[name=sdfile]'),files=inp&&inp.files,aud=f.aud||'all';
  if(!f.title.trim()){flash('Escribe el título del documento.','error');return stay();}
  if(!files||!files.length||!/\.pdf$/i.test(files[0].name)){flash('Elige el documento en PDF.','error');return stay();}
  var secs=[].slice.call(form.querySelectorAll('[name=sec]:checked')).map(function(x){return x.value;}),nos=String(f.nos||'').split(/[\s,;]+/).map(function(x){return x.trim();}).filter(Boolean);
  if(aud==='secs'&&!secs.length){flash('Marca al menos una sección.','error');return stay();}
  if(aud==='people'&&!nos.length){flash('Escribe al menos un número de empleado.','error');return stay();}
  var d={id:nextId(),title:f.title.trim(),desc:String(f.desc||'').trim(),aud:aud,secs:aud==='secs'?secs:[],nos:aud==='people'?nos:[],deadline:f.deadline||'',created:nowStr(),by:me().name,active:1,files:[]};
  if(!sdTargets(d).length){flash('Con esa selección no hay nadie a quien enviarlo.','error');return stay();}
  var b=form.querySelector('button.primary');if(b){b.disabled=true;b.textContent='Subiendo…';}
  tUpload('pub',[files[0]]).then(function(fs){d.files=fs;S.sdocs.push(d);S.ui.sdNew=false;S.ui.sdAud='all';S.ui.sdOpen=d.id;
    flash('Documento enviado a '+sdTargets(d).length+' personas para que lo firmen.','success');stay();},
    function(e){if(b){b.disabled=false;b.textContent='Enviar para firmar';}flash('No se ha podido subir el PDF: '+((e&&e.message)||e),'error');});};
C.sdremind=function(b){b.disabled=true;rpc('p_sdoc_remind',{p_did:+b.dataset.id}).then(function(n){flash('Recordatorio enviado a '+(n||0)+' personas.','success');stay();},function(e){b.disabled=false;flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
C.sdclose=function(b){var d=byId(S.sdocs,+b.dataset.id);if(!d)return;if(!confirm('¿Cerrar «'+d.title+'»? Ya no se podrá firmar, pero se guardan las firmas hechas.'))return;d.active=0;flash('Documento cerrado.','success');stay();};
C.sdxls=function(b){var d=byId(S.sdocs,+b.dataset.id);if(!d)return;if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var data=sdTargets(d).map(function(e){var s=sdSig(d.id,e.id);return {'Nº':e.no,'Nombre':e.name,'Sección':e.center||'','Firmado':s?'Sí':'No','Fecha y hora de la firma':s?fechaHora(s.at):''};});
  var wb=XLSX.utils.book_new(),ws=XLSX.utils.json_to_sheet(data);ws['!cols']=[{wch:8},{wch:32},{wch:22},{wch:9},{wch:22}];XLSX.utils.book_append_sheet(wb,ws,'Firmas');
  XLSX.writeFile(wb,'firmas-'+d.title.replace(/[^\wÀ-ÿ -]/g,'').slice(0,40).trim().replace(/\s+/g,'-')+'.xlsx');};
function vFirmas(){return role()==='hr'?sdHrView():sdWorkerView();}
VIEWS.firmas=[vFirmas,['employee','hr','committee']];
NAV_IC.firmas='<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 17c1.5-2 3-2 4 0s2.5 1 4-1"/>';
var _layoutSd=layout;layout=function(c){var h=_layoutSd(c),r=role();if(r!=='hr'&&r!=='employee'&&r!=='committee')return h;
  var n=sdPendingCount(),link='<a href="#" data-go="firmas"'+(n?' class="nav-alert"':'')+'>'+navIc('firmas')+'Documentos para firmar'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';
  h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,link+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(link).join('')+h.slice(g);
  return h;};
/* aviso en Inicio */
var _vInicioSd=vInicio;vInicio=function(){var h=_vInicioSd();if(role()==='hr')return h;var n=sdPendingCount();if(!n)return h;var d=sdMine().filter(function(x){return x.active!==0&&!sdSig(x.id,me().id);})[0];
  var al='<a class="medical-alert" href="#" data-go="firmas"><span>📄</span><div><b>Tienes '+n+' documento'+(n===1?'':'s')+' pendiente'+(n===1?'':'s')+' de firmar</b><small>'+esc(d.title)+(d.deadline?' · antes del '+fechaLarga(d.deadline):'')+'</small></div><em>Firmar →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;

