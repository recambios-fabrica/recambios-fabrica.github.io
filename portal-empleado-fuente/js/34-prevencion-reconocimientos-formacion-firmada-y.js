/* ===== 41) Prevención: reconocimientos, formación firmada y registro para inspección ===== */
/* --- Reconocimientos médicos: crear campaña (faltaba) y servicio de prevención en el texto --- */
var _vFormacionesP=vFormaciones;vFormaciones=function(){var h=_vFormacionesP();
  h=h.replace('<div class="medical-new-details">','<div><label>Servicio de prevención o mutua que lo hace</label><input name="provider" required maxlength="120" placeholder="Ej. nombre del servicio de prevención ajeno"></div><div class="medical-new-details">');
  h=h.replace('<label>Observaciones (opcional)</label><input name="notes">',
    '<div class="grid two"><div><label>Horas</label><input name="hours" type="number" min="0.5" step="0.5" required placeholder="Ej. 2"></div><div><label>Modalidad</label><select name="mode"><option>Presencial</option><option>En línea</option><option>Mixta</option></select></div></div>'+
    '<label>Contenido (temas que se han dado)</label><textarea name="content" rows="2" maxlength="1000" required placeholder="Ej. Riesgos del puesto de bobinadora, uso de EPIs, actuación en emergencias"></textarea>'+
    '<div class="grid two"><div><label>Impartida por</label><input name="trainer" maxlength="120" required placeholder="Persona o empresa"></div><div><label>Tipo</label><select name="kind"><option>Inicial (al entrar)</option><option>Cambio de puesto o de equipos</option><option>Periódica / reciclaje</option><option>Específica del puesto</option></select></div></div>'+
    '<label class="check"><input type="checkbox" name="in_hours" checked> <span>Dentro de la jornada de trabajo (o descontada de ella)</span></label>'+
    '<label>Observaciones (opcional)</label><input name="notes">');
  h=h.replace('<h1>Formaciones y revisiones</h1>','<div class="card-title-row"><div><h1>Formaciones y revisiones</h1></div><button class="ghost" data-act="trxls">⬇ Registro de formación (Excel)</button></div>');
  return h;};
VIEWS.formaciones[0]=vFormaciones;
A.campaign=function(f){if(!String(f.title||'').trim()){flash('Escribe el nombre de la campaña.','error');return stay();}
  if(!String(f.provider||'').trim()){flash('Indica qué servicio de prevención o mutua hace los reconocimientos.','error');return stay();}
  S.campaigns.push({id:nextId(),title:f.title.trim(),period:String(f.exam_period||'').trim(),deadline:f.deadline||'',details:String(f.details||'').trim(),provider:f.provider.trim(),active:1,created:nowStr()});
  flash('Campaña creada. El personal ya puede autorizar o renunciar desde «Mis datos».','success');stay();};
var _medTextP=medText;medText=function(c){var h=_medTextP(c);return h.replace('<span class="pending-mark">[PENDIENTE: servicio de prevención / mutua]</span>',c&&c.provider?'<b>'+esc(c.provider)+'</b>':'el servicio de prevención de la empresa');};
var _actHtmlP=actHtml;actHtml=function(cid,eid){var h=_actHtmlP(cid,eid),k=consentOf(cid,eid);if(!k||!k.hash)return h;
  return h+'<p class="muted act-verif">Hora del servidor: '+esc(String(k.srv_at||k.at||'').replace('T',' '))+' · Código de verificación: '+esc(String(k.hash).slice(0,16))+'</p>';};
/* --- Formación: alta con horas, contenido y formador; el trabajador la firma --- */
A.training=function(f){
  if(!f.employee_id||!String(f.title||'').trim()||!f.completed_on){flash('Indica trabajador, formación y fecha de realización.','error');return stay();}
  if(!f.hours||!String(f.content||'').trim()||!String(f.trainer||'').trim()){flash('Indica las horas, el contenido y quién la ha impartido.','error');return stay();}
  S.trainings.push({id:nextId(),eid:+f.employee_id,title:f.title.trim(),done:f.completed_on,expires:f.expires_on||'',status:'Completada',notes:String(f.notes||'').trim(),
    hours:+f.hours,mode:f.mode||'',content:f.content.trim(),trainer:f.trainer.trim(),kind:f.kind||'',in_hours:f.in_hours?1:0,created:nowStr()});
  flash('Formación añadida. El trabajador la verá para firmar que la ha recibido.','success');stay();};
function trMine(){var u=me()||{};return (S.trainings||[]).filter(function(t){return +t.eid===+u.id;}).sort(function(a,b){return String(b.done).localeCompare(String(a.done));});}
function trPending(){var r=role();if(r!=='employee'&&r!=='committee')return [];return trMine().filter(function(t){return !t.sign&&t.content;});}
function trSigLine(t){var s=t.sign;return s?'Firmado electrónicamente por '+(s.name||'')+' · Nº de operario '+(s.no||'')+' · '+fDMY(String(s.at).slice(0,10))+' a las '+String(s.at).slice(11,16):'';}
function trCard(t){return '<section class="card" id="tr-'+t.id+'"><span class="medical-badge">🎓 FORMACIÓN</span><h2>'+esc(t.title)+'</h2>'+
  '<table class="act-data"><tr><th>Fecha</th><td>'+esc(fDMY(t.done))+'</td></tr><tr><th>Horas</th><td>'+esc(String(t.hours||''))+'</td></tr><tr><th>Modalidad</th><td>'+esc(t.mode||'')+'</td></tr><tr><th>Tipo</th><td>'+esc(t.kind||'')+'</td></tr><tr><th>Impartida por</th><td>'+esc(t.trainer||'')+'</td></tr><tr><th>Contenido</th><td>'+esc(t.content||'').replace(/\n/g,'<br>')+'</td></tr></table>'+
  (t.sign?'<p class="muted">✅ <span class="no-tr">'+esc(trSigLine(t))+'</span></p>':
  '<form data-a="trsign" data-id="'+t.id+'" class="epi-ack"><label class="check"><input type="checkbox" name="read" required> <span>He recibido esta formación en materia de prevención de riesgos laborales, adecuada a mi puesto de trabajo.</span></label>'+epiSignFields('tr-pin-'+t.id)+'<button class="primary">Firmar</button></form>')+'</section>';}
A.trsign=function(f,form){var id=+form.dataset.id;if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has recibido la formación.','error');return stay('tr-'+id);}
  rpc('p_training_sign',{p_id:id,p_no:f.eno||'',p_pin:f.pin||''}).then(function(d){localPut('trainings',d);flash('Formación firmada.','success');stay();},function(e){flash('No se ha podido firmar: '+((e&&e.message)||e),'error');stay('tr-'+id);});};
var _vFirmasP=vFirmas;vFirmas=function(){var h=_vFirmasP(),p=trPending();if(!p.length)return h;
  return h+'<h2 class="tr-h">Formaciones recibidas pendientes de firmar</h2>'+p.map(trCard).join('');};
VIEWS.firmas[0]=vFirmas;
var _vInicioTr=vInicio;vInicio=function(){var h=_vInicioTr(),n=trPending().length;if(!n)return h;
  var al='<a class="medical-alert" href="#" data-go="firmas"><span>🎓</span><div><b>Tienes '+n+' formación'+(n===1?'':'es')+' por firmar</b><small>Confirma que has recibido la formación de prevención</small></div><em>Firmar →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;
function trRows(){return (S.trainings||[]).map(function(t){var e=byId(S.employees,t.eid)||{};return {'Nº de operario':e.no||'','Nombre':e.name||'','Sección':e.center||'','Formación':t.title,'Tipo':t.kind||'','Fecha':fDMY(t.done),'Horas':t.hours||'','Modalidad':t.mode||'','En jornada':t.in_hours?'Sí':(t.in_hours===0?'No':''),
  'Impartida por':t.trainer||'','Contenido':t.content||'','Caduca':t.expires?fDMY(t.expires):'','Firmada por el trabajador':t.sign?'Sí':'No','Fecha y hora de la firma':t.sign?String(t.sign.at).replace('T',' '):'','Código de verificación':t.sign&&t.sign.hash?String(t.sign.hash).slice(0,16):''};});}
C.trxls=function(){if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(trRows()),'Formación');XLSX.writeFile(wb,'registro-formacion-'+isoD(today())+'.xlsx');};
/* --- Registro de prevención para inspección (RR. HH.) --- */
C.prlxls=function(){if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var emp=function(id){return byId(S.employees,id)||{};},wb=XLSX.utils.book_new(),add=function(n,r){XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r.length?r:[{'Sin registros':''}]),n);};
  add('EPIs',(S.epis||[]).map(function(e){var o={'Nº de operario':e.no||'','Nombre':e.name||'','Sección':e.section||'','Motivo':e.reason||'','Equipos':epiList(e).join('; '),
    'Marca, modelo y norma':Object.keys(e.items||{}).map(function(k){var x=(e.specs||{})[k]||{};return x.brand||x.norm?epiName(k,e)+': '+[x.brand,x.norm].filter(Boolean).join(' · '):'';}).filter(Boolean).join('; '),
    'Solicitud firmada':String(e.req_at||'').replace('T',' '),'Estado':e.status,'Entregado por':e.deliv_by||'','Entregado el':String(e.deliv_at||'').replace('T',' '),'Acuse firmado':String(e.rec_at||'').replace('T',' '),'Código acuse':e.rec_hash?String(e.rec_hash).slice(0,16):''};return o;}));
  add('Formación',trRows());
  add('Reconocimientos',(S.consents||[]).map(function(k){var c=byId(S.campaigns,k.cid)||{},e=emp(k.eid);return {'Campaña':c.title||'','Servicio de prevención':c.provider||'','Nº de operario':e.no||'','Nombre':e.name||'','Decisión':k.decision==='renuncio'?'Renuncia voluntaria':'Autoriza','Firmado':String(k.srv_at||k.at||'').replace('T',' '),'Código':k.hash?String(k.hash).slice(0,16):''};}));
  add('Documentos firmados',(S.sdsigs||[]).map(function(x){var d=byId(S.sdocs,x.did)||{},e=emp(x.eid);return {'Documento':d.title||x.title||'','Nº de operario':e.no||'','Nombre':e.name||'','Firmado':String(x.srv_at||x.at||'').replace('T',' '),'Código':x.hash?String(x.hash).slice(0,16):''};}));
  XLSX.writeFile(wb,'registro-prevencion-'+isoD(today())+'.xlsx');flash('Descargado. Contiene EPIs, formación, reconocimientos (solo la decisión, nunca datos de salud) y documentos firmados.','success');stay();};
var _vInformesP=vInformes;vInformes=function(){var h=_vInformesP();
  var box='<section class="card prl-box"><div><b>📁 Registro de prevención para inspección</b><p class="muted">Un Excel con las entregas de EPIs, la formación firmada, las autorizaciones o renuncias a los reconocimientos médicos y los documentos firmados, con fecha, hora y código de verificación de cada firma.</p></div><button class="primary" data-act="prlxls">⬇ Descargar registro</button></section>';
  var k=h.indexOf('<section');return k>=0?h.slice(0,k)+box+h.slice(k):h+box;};
VIEWS.informes[0]=vInformes;

/* ===== 42) Prevención de riesgos (2): accidentes e incidentes, riesgos por puesto,
   empresas externas (CAE), inspecciones y simulacros ===== */
SHARED.push('incidents','risks','riskacks','cae','inspections');
(function(){var st=document.createElement('style');st.textContent=
 '.pr-tbl{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}.pr-tbl th,.pr-tbl td{border-bottom:1px solid var(--line,#e3e8ef);padding:7px 6px;text-align:left;vertical-align:top}.pr-tbl th{font-size:12px;color:#5b6b80;font-weight:600}'+
 '.pr-card{border:1px solid var(--line,#e3e8ef);border-radius:12px;margin:10px 0;background:#fff}.pr-card>summary{cursor:pointer;padding:12px 14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;list-style:none}.pr-card>summary::-webkit-details-marker{display:none}.pr-card>div{padding:0 14px 14px}'+
 '.pr-card>summary b{flex:1 1 220px}.pr-lvl-Alto{color:#b42318;font-weight:700}.pr-lvl-Medio{color:#9a6200;font-weight:700}.pr-lvl-Bajo{color:#1d7a43;font-weight:700}'+
 '.pr-acts li{margin:4px 0}.pr-acts .done{text-decoration:line-through;color:#7a8799}.pr-chk{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;margin:8px 0}'+
 '.pr-chk .opts{display:flex;gap:4px}.pr-chk .opts label{display:flex;align-items:center;gap:3px;font-size:13px;margin:0;font-weight:500}.pr-chk input[type=text]{grid-column:1/-1;margin:0 0 6px}'+
 '.pr-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.pr-tiles a{display:block;border:1px solid var(--line,#e3e8ef);border-radius:12px;padding:14px;background:#fff;text-decoration:none;color:#16243a}.pr-tiles a b{display:block;margin-top:4px}.pr-tiles a small{color:#5b6b80}'+
 '.pr-docs{display:grid;gap:6px;margin:8px 0}.pr-doc{display:grid;grid-template-columns:1fr auto;gap:4px 10px;border-bottom:1px dashed var(--line,#e3e8ef);padding:6px 0}.pr-doc .f{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.pr-doc .f input[type=date]{width:auto;margin:0}'+
 '.pr-row3{display:grid;grid-template-columns:2fr 1fr 2fr auto;gap:6px;align-items:start}.pr-row3 input,.pr-row3 select,.pr-row3 textarea{margin:0}@media(max-width:700px){.pr-row3{grid-template-columns:1fr}.pr-chk{grid-template-columns:1fr}}'+
 '.pr-warn{background:#fde3e1;color:#7a1d14;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:14px}';
 document.head.appendChild(st);})();
function prMgr(){return role()==='hr';}
function prToday(){return isoD(today());}
function prIn(days){return isoD(new Date(today().getTime()+days*864e5));}
function prD(t){return t?fDMY(String(t).slice(0,10))+(String(t).length>10?' '+String(t).slice(11,16):''):'';}
function prXls(name,sheets){if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var wb=XLSX.utils.book_new();sheets.forEach(function(s){XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(s[1].length?s[1]:[{'Sin registros':''}]),s[0]);});XLSX.writeFile(wb,name+'-'+prToday()+'.xlsx');}
function prFiles(form,name){var i=form&&form.querySelector('input[name='+name+']');return i?[].slice.call(i.files||[]):[];}
function prBusy(form,on,txt){var b=form&&form.querySelector('button.primary');if(b){b.disabled=on;if(on){b.dataset.t=b.textContent;b.textContent=txt||'Guardando…';}else if(b.dataset.t)b.textContent=b.dataset.t;}}
function prErr(e){flash('No se ha podido guardar: '+((e&&e.message)||e),'error');stay();}

