/* ===== 40) Solicitud de EPIs con firma y acuse de recibo ===== */
SHARED.push('epis','epicat');
var EPI_DEF=[['poliuretano','Guantes de poliuretano','manipular'],['neopreno','Guantes de neopreno','limpiezas y productos químicos'],['nitrilo','Guantes de nitrilo','mecánico'],
  ['anticorte','Guantes anticorte',''],['antitermico','Guantes antitérmicos',''],['agility','Guantes Agility','manipular y desbrozar'],
  ['gafas','Gafas',''],['lila','Lila',''],['diadema','Diadema',''],['casco','Casco',''],['munequera','Muñequera','']];
var EPI_REASONS=['Primera entrega','Reposición por desgaste o rotura','Caducidad','Pérdida','Cambio de talla o de puesto','Otro'];
var EPI_REPO='Si un equipo se deteriora, se rompe, caduca o se pierde, no lo sigas usando: pide uno nuevo en el portal (apartado EPIs) o comunícalo a tu encargado para que te lo repongan.';
var EPI_INFO='Declaro haber recibido el material aquí relacionado, la información sobre los riesgos de los que me protege, su uso correcto y su mantenimiento, y que tengo a mi disposición el folleto informativo del fabricante.';
var EPI_LEGAL='Con el fin de dar cumplimiento a lo que dispone el artículo 17 de la Ley 31/1995 de 8 de noviembre, de Prevención de Riesgos Laborales, se le hace entrega de los equipos de protección individual solicitados, y se le comunica expresamente la obligatoriedad de utilizarlos correctamente, así como también del mantenimiento que comporta, habiendo estado formado e informado de sus condiciones y uso.';
function epiCat(){var c=(S.epicat||[]).filter(function(x){return String(x.id)==='cat';})[0];return c&&Array.isArray(c.items)&&c.items.length?c.items:EPI_DEF.map(function(i){return {k:i[0],n:i[1],d:i[2],img:'',on:1};});}
function epiOn(){return epiCat().filter(function(i){return i.on!==0;});}
function epiIsDef(k){return EPI_DEF.some(function(d){return d[0]===k;});}
function epiImgTag(i){return i.img?'<img '+imgAttr('/_blob/'+i.img)+' alt="">':(epiIsDef(i.k)?'<img src="epi-'+i.k+'.jpg" alt="" loading="lazy">':'<span class="epi-noimg">🦺</span>');}
function epiName(k,e){if(e&&e.names&&e.names[k])return e.names[k];var x=epiCat().filter(function(i){return i.k===k;})[0];return x?x.n:k;}
function epiSig(e,at){if(!at)return '';var t=String(at);return 'Firmado electrónicamente por '+(e.name||'')+' · Nº de operario '+(e.no||'')+' · '+fDMY(t.slice(0,10))+' a las '+t.slice(11,16);}
function epiLis(e){return Object.keys(e.items||{}).map(function(k){return '<li><b>'+e.items[k]+'</b> × <span>'+esc(epiName(k,e))+'</span></li>';}).join('')+(e.note?'<li><span>Otros:</span> <span class="no-tr">'+esc(e.note)+'</span></li>':'');}
function epiList(e){var o=Object.keys(e.items||{}).map(function(k){return e.items[k]+' × '+epiName(k,e);});if(e.note)o.push('Otros: '+e.note);return o;}
function epiMine(){var u=me()||{};return (S.epis||[]).filter(function(e){return +e.eid===+u.id;}).sort(function(a,b){return String(b.req_at).localeCompare(String(a.req_at));});}
function epiBoss(){var r=role();return r==='hr'||r==='sup'||r==='dir';}
function epiVisible(){var r=role(),u=me()||{};return (S.epis||[]).filter(function(e){return r==='hr'||((r==='sup'||r==='dir')&&inScope(e.section,myScopes())&&+e.eid!==+u.id);});}
function epiChip(e){return e.status==='Recibido'?'<span class="chip">✅ Recibido</span>':e.status==='Entregado'?'<span class="chip chip-wait">📦 Entregado · falta el acuse</span>':e.status==='Rechazada'?'<span class="chip chip-no">No aceptada</span>':'<span class="chip chip-no">Pendiente</span>';}
function epiFmt(t){return t?fDMY(String(t).slice(0,10))+' '+String(t).slice(11,16):'';}
function epiSignFields(pid){return '<div class="sign-cred"><div><label for="'+pid+'-no">Tu nº de operario</label><input id="'+pid+'-no" name="eno" inputmode="numeric" autocomplete="off" required placeholder="Ej. 04821"></div><div><label for="'+pid+'">Tu PIN (la contraseña del portal)</label><input id="'+pid+'" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off"></div></div><p class="muted epi-signnote">Al firmar aparecerán tu nombre, tu nº de operario, la fecha y la hora.</p>';}
/* trabajador */
function epiForm(){var q=S.ui.epiQ||(S.ui.epiQ={});
  return '<form data-a="epireq" class="epi-form"><p class="muted">Marca lo que necesitas y cuántas unidades. Al enviar, firmas la solicitud con tu número de empleado y tu PIN.</p><div class="epi-grid">'+
    epiOn().map(function(it){var i=[it.k,it.n,it.d],n=+q[i[0]]||0;return '<div class="epi-it'+(n?' on':'')+'">'+epiImgTag(it)+'<b>'+esc(i[1])+'</b>'+(i[2]?'<small>'+esc(i[2])+'</small>':'<small>&nbsp;</small>')+(it.leaflet?'<a href="#" class="epi-leaf" data-act="tfile" data-path="'+esc(it.leaflet)+'" data-name="folleto.pdf" data-type="application/pdf">📄 Folleto</a>':'')+
      '<div class="epi-qty"><button type="button" class="ghost" data-act="epiq" data-k="'+i[0]+'" data-d="-1" aria-label="Menos">−</button><span>'+n+'</span><button type="button" class="ghost" data-act="epiq" data-k="'+i[0]+'" data-d="1" aria-label="Más">+</button></div></div>';}).join('')+'</div>'+
    '<label>Motivo</label><select name="reason" required><option value="">— Elige —</option>'+EPI_REASONS.map(function(r){return '<option>'+esc(r)+'</option>';}).join('')+'</select><label>Otros (escribe qué necesitas)</label><input name="note" maxlength="500" value="'+esc(S.ui.epiNote||'')+'" data-inp="epinote" placeholder="Ej. tapones, botas de seguridad…">'+
    '<div class="epi-sign"><b>Firma de la solicitud</b>'+epiSignFields('epi-pin')+'</div><button class="primary">Enviar y firmar la solicitud</button></form>';}
C.epiq=function(b){var q=S.ui.epiQ||(S.ui.epiQ={}),k=b.dataset.k,n=Math.max(0,Math.min(20,(+q[k]||0)+(+b.dataset.d)));if(n)q[k]=n;else delete q[k];stay();};
document.addEventListener('input',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-inp')==='epinote')S.ui.epiNote=t.value;});
A.epireq=function(f,form){var q=S.ui.epiQ||{},note=String(f.note||'').trim();
  if(!Object.keys(q).length&&!note){flash('Marca al menos un equipo o escribe qué necesitas en «Otros».','error');return stay();}
  var b=form.querySelector('button.primary');if(b){b.disabled=true;b.textContent='Enviando…';}
  (f.reason?Promise.resolve():Promise.reject(new Error('Elige el motivo de la petición.'))).then(function(){return rpc('p_epi_request',{p_items:q,p_note:note,p_no:f.eno||'',p_pin:f.pin||'',p_reason:f.reason||''});}).then(function(d){localPut('epis',d);S.ui.epiQ={};S.ui.epiNote='';S.ui.epiNew=false;
    flash('Solicitud firmada y enviada. Te avisaremos cuando esté lista.','success');stay();},
    function(e){if(b){b.disabled=false;b.textContent='Enviar y firmar la solicitud';}flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
A.epirec=function(f,form){var id=+form.dataset.id;if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has recibido el material.','error');return stay('epi-'+id);}
  rpc('p_epi_receipt',{p_id:id,p_no:f.eno||'',p_pin:f.pin||''}).then(function(d){localPut('epis',d);flash('Acuse de recibo firmado.','success');stay();},
    function(e){flash('No se ha podido firmar: '+((e&&e.message)||e),'error');stay('epi-'+id);});};
C.epicancel=function(b){var id=+b.dataset.id;if(!confirm('¿Anular esta petición?'))return;
  rpc('p_epi_cancel',{p_id:id}).then(function(){S.epis=(S.epis||[]).filter(function(e){return +e.id!==id;});var kn=known.epis;if(kn)kn.forEach(function(v,k){if(String(k).indexOf(String(id))>=0)kn.delete(k);});flash('Petición anulada.','success');stay();},
    function(e){flash('No se ha podido anular: '+((e&&e.message)||e),'error');stay();});};
C.epinew=function(){S.ui.epiNew=!S.ui.epiNew;stay();};
function epiCardMine(e){var h='<section class="card epi-card" id="epi-'+e.id+'"><div class="ev-rh"><div><b>Solicitud del '+esc(epiFmt(e.req_at))+'</b> '+epiChip(e)+'</div><button class="ghost" data-act="epiprint" data-id="'+e.id+'">🖨 Ver hoja</button></div>'+
  '<ul class="epi-ul">'+epiLis(e)+'</ul><p class="muted epi-sigline"><span>Solicitud firmada.</span> <span class="no-tr">'+esc(epiSig(e,e.req_at))+'</span></p>';
  if(e.status==='Rechazada')h+='<p class="muted">No aceptada por '+esc(e.deliv_by||'')+(e.reason?': «'+esc(e.reason)+'»':'')+'</p>';
  if(e.status==='Pendiente')h+='<div class="bk-btns"><button class="ghost" data-act="epicancel" data-id="'+e.id+'">Anular petición</button></div>';
  if(e.status==='Entregado')h+='<form data-a="epirec" data-id="'+e.id+'" class="epi-ack"><h3>Acuse de recibo</h3><p class="epi-legal">'+esc(EPI_LEGAL)+'</p>'+
    '<p class="epi-legal">'+esc(EPI_REPO)+'</p>'+epiSpecs(e)+'<label class="check"><input type="checkbox" name="read" required> <span>'+esc(EPI_INFO)+'</span></label>'+epiSignFields('epi-r-'+e.id)+'<button class="primary">Firmar el acuse de recibo</button></form>';
  if(e.status==='Recibido')h+='<p class="muted">✅ <span>Acuse firmado.</span> <span class="no-tr">'+esc(epiSig(e,e.rec_at))+'</span></p>';
  return h+'</section>';}
function epiWorker(){var list=epiMine(),h='<div class="card-title-row"><div><h1>EPIs</h1><p class="muted">Pide tus equipos de protección y firma la solicitud y la entrega desde aquí.</p></div></div>';
  h+='<section class="card"><details'+(S.ui.epiNew?' open':'')+'><summary data-act="epinew"><b>➕ Pedir equipos de protección</b></summary>'+(S.ui.epiNew?epiForm():'')+'</details></section>';
  if(!list.length)return h+'<section class="card"><p class="muted">Todavía no has pedido ningún equipo.</p></section>';
  return h+list.map(epiCardMine).join('');}
/* RR. HH. y encargados */
C.epitab=function(b){S.ui.epiTab=b.dataset.t;stay();};
C.epiok=function(b){var id=+b.dataset.id,e=byId(S.epis,id);if(!e||!confirm('¿Marcar como entregado el material de '+e.name+'? Le llegará un aviso para firmar el acuse de recibo.'))return;b.disabled=true;
  rpc('p_epi_resolve',{p_id:id,p_ok:true,p_reason:''}).then(function(d){localPut('epis',d);flash('Marcado como entregado. Falta que '+e.name+' firme el acuse.','success');stay();},function(err){b.disabled=false;flash('No se ha podido guardar: '+((err&&err.message)||err),'error');stay();});};
C.epino=function(b){var id=+b.dataset.id,e=byId(S.epis,id);if(!e)return;var r=prompt('¿Por qué no se acepta? (se le enviará a '+e.name+')','');if(r===null)return;
  rpc('p_epi_resolve',{p_id:id,p_ok:false,p_reason:r}).then(function(d){localPut('epis',d);flash('Petición no aceptada.','success');stay();},function(err){flash('No se ha podido guardar: '+((err&&err.message)||err),'error');stay();});};
function epiBossView(){var all=epiVisible().sort(function(a,b){return String(b.req_at).localeCompare(String(a.req_at));}),t=S.ui.epiTab||'pend',qq=String(S.ui.epiS||'').toLowerCase();
  var tabs=[['pend','Pendientes',function(e){return e.status==='Pendiente';}],['ack','Falta acuse',function(e){return e.status==='Entregado';}],['ok','Recibidos',function(e){return e.status==='Recibido';}],['all','Todas',function(){return true;}]];
  var cur=tabs.filter(function(x){return x[0]===t;})[0]||tabs[0],list=all.filter(cur[2]).filter(function(e){return !qq||(e.name+' '+e.no+' '+e.section).toLowerCase().indexOf(qq)>=0;});
  var h='<div class="card-title-row"><div><h1>EPIs</h1><p class="muted">'+(role()==='hr'?'Peticiones de equipos de protección de toda la plantilla.':'Peticiones de equipos de protección de tus secciones.')+' Al entregar, el trabajador firma el acuse de recibo en el portal.</p></div>'+(role()==='hr'?'<button class="primary" data-act="epixls">⬇ Descargar Excel</button>':'')+'</div>';
  h+='<section class="card"><div class="rp-tabs">'+tabs.map(function(x){var n=all.filter(x[2]).length;return '<button class="'+(x[0]===cur[0]?'on':'ghost')+'" data-act="epitab" data-t="'+x[0]+'">'+x[1]+' <b>'+n+'</b></button>';}).join('')+'</div>'+
    (all.length>8?'<input class="ev-search" placeholder="Buscar persona, número o sección" value="'+esc(S.ui.epiS||'')+'" data-inp="epis">':'')+
    (list.length?'<div class="ev-list">'+list.slice(0,200).map(function(e){return '<div class="ev-row"><div class="ev-rh"><div><b>'+esc(e.name||'')+'</b> '+epiChip(e)+'<small class="muted">Nº '+esc(e.no||'')+' · '+esc(e.section||'')+' · pedido el '+esc(epiFmt(e.req_at))+'</small>'+(e.deliv_at&&e.status!=='Pendiente'?'<small class="muted"><span>'+(e.status==='Rechazada'?'no aceptada el ':'entregado el ')+esc(epiFmt(e.deliv_at))+'</span> · <span class="no-tr">'+esc(e.deliv_by||'')+'</span></small>':'')+'</div>'+
      '<div class="bk-btns">'+(e.status==='Pendiente'?'<button class="primary" data-act="epiok" data-id="'+e.id+'">Entregado</button><button class="ghost" data-act="epino" data-id="'+e.id+'">No aceptar</button>':'')+'<button class="ghost" data-act="epiprint" data-id="'+e.id+'">🖨 Hoja</button></div></div>'+
      '<ul class="epi-ul">'+epiLis(e)+'</ul>'+(e.reason?'<p class="muted">Motivo: '+esc(e.reason)+'</p>':'')+'</div>';}).join('')+'</div>':'<p class="muted">No hay ninguna petición aquí.</p>')+'</section>';
  return h+(role()==='hr'?epcEditor():'');}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-inp')==='epis'){S.ui.epiS=t.value;clearTimeout(window._epiT);window._epiT=setTimeout(function(){var p=t.selectionStart;stay();var n=document.querySelector('[data-inp=epis]');if(n){n.focus();try{n.setSelectionRange(p,p);}catch(x){}}},250);}});
C.epixls=function(){if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var rows=epiVisible().map(function(e){var o={'Nº':e.no||'','Nombre':e.name||'','Sección':e.section||'','Pedido':epiFmt(e.req_at),'Estado':e.status};epiCat().forEach(function(i){o[i.n]=(e.items||{})[i.k]||'';});Object.keys(e.items||{}).forEach(function(k){var nm=epiName(k,e);if(!(nm in o))o[nm]=e.items[k];});
    o['Motivo']=e.reason||'';o['Otros']=e.note||'';o['Entregado / gestionado']=e.status!=='Pendiente'?epiFmt(e.deliv_at):'';o['Por']=e.deliv_by||'';o['Acuse firmado']=e.rec_at?epiFmt(e.rec_at):'';o['Motivo']=e.reason||'';return o;});
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'EPIs');XLSX.writeFile(wb,'epis-'+isoD(today())+'.xlsx');};
/* hoja imprimible como la de papel */
C.epiprint=function(b){var e=byId(S.epis,+b.dataset.id);if(!e)return;var w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para ver la hoja.','error');return stay();}
  w.document.write('<p style="font-family:Arial">Preparando la hoja…</p>');
  var base=location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,''),cat=epiCat(),keys=cat.filter(function(i){return i.on!==0||(e.items||{})[i.k];}).map(function(i){return i.k;});
  Object.keys(e.items||{}).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k);});
  var imgs={};Promise.all(keys.map(function(k){var it=cat.filter(function(i){return i.k===k;})[0];if(it&&it.img)return storageGet(it.img).then(function(bl){imgs[k]=URL.createObjectURL(bl);},function(){});if(epiIsDef(k))imgs[k]=base+'epi-'+k+'.jpg';return null;}))
  .then(function(){w.document.open();w.document.write(epiSheet(e,keys,imgs,base));w.document.close();});};
function epiSheet(e,keys,imgs,base){var d=String(e.rec_at||'').slice(0,10),mm=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var cell=function(k){if(!k)return '<td class="im"></td><td class="q"></td>';var n=(e.items||{})[k];return '<td class="im">'+(imgs[k]?'<img src="'+imgs[k]+'">':'')+'<div>'+esc(epiName(k,e).replace(/^Guantes (de )?/,'').toUpperCase())+'</div></td><td class="q">'+(n||'')+'</td>';};
  var half=Math.ceil(keys.length/2),L=keys.slice(0,half),Rr=keys.slice(half),rows='';
  for(var i=0;i<half;i++)rows+='<tr>'+cell(L[i])+cell(Rr[i])+'</tr>';
  rows+='<tr><td class="im" colspan="2"><div>OTROS</div></td><td class="q o" colspan="2">'+esc(e.note||'')+'</td></tr>';
  var sig=function(at,empty){return at?'<b>'+esc(e.name||'')+'</b><br>Nº de operario: <b>'+esc(e.no||'')+'</b><br>Firmado electrónicamente el <b>'+esc(fDMY(String(at).slice(0,10)))+'</b> a las <b>'+esc(String(at).slice(11,16))+'</b>':empty;};
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Solicitud de EPIs · '+esc(e.name||'')+'</title><style>body{font-family:Arial,sans-serif;color:#111;margin:28px;font-size:13px}h1{font-size:15px;border:1.5px solid #111;padding:10px;margin:0 0 12px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.top img{height:46px}.wrap{display:flex;gap:18px}.l{flex:1}.l p{margin:12px 0}.sec{border:1.5px solid #111;padding:12px;font-weight:bold;font-size:15px}table{border-collapse:collapse}td{border:1px solid #111;padding:4px;vertical-align:middle}td.im{width:92px;text-align:center;font-size:10px;font-weight:bold}td.im img{width:58px;height:58px;object-fit:cover;display:block;margin:0 auto 2px}td.q{width:46px;text-align:center;font-size:16px;font-weight:bold}td.o{font-size:11px;font-weight:normal}.sig{border:1.5px solid #111;padding:10px;min-height:44px;margin-top:6px;font-size:12px;line-height:1.5}h2{font-size:14px;border-bottom:3px double #111;margin:22px 0 8px}.legal{text-align:center;font-size:12px}.foot{display:flex;justify-content:space-between;margin-top:18px;font-size:12px}@media print{button{display:none}}</style></head><body>'+
    '<div class="top"><span>'+esc(coName())+'</span><img src="'+base+'logo.png"></div><div class="wrap"><div class="l"><h1>DOCUMENTO DE SOLICITUD DE EQUIPOS DE PROTECCIÓN</h1><div class="sec">Sección: '+esc(e.section||'')+'</div>'+
    '<p>Sr./Sra. <b>'+esc(e.name||'')+'</b><br>con nº de operario <b>'+esc(e.no||'')+'</b></p><p style="text-align:center"><b>SOLICITA</b> el material marcado.</p>'+(e.reason?'<p><b>MOTIVO:</b> '+esc(e.reason)+'</p>':'')+'<p><b>FECHA:</b> '+esc(epiFmt(e.req_at))+'</p><p><b>FIRMA:</b></p><div class="sig">'+sig(e.req_at,'')+(e.req_hash?'<br><span style="color:#555;font-size:10px">Código de verificación: '+esc(String(e.req_hash).slice(0,16))+'</span>':'')+'</div></div><table>'+rows+'</table></div>'+
    ''+epiSpecsPrint(e)+'<h2>ACUSE DE RECIBO:</h2><p class="legal">'+esc(EPI_LEGAL)+'</p><p class="legal">'+esc(EPI_REPO)+'</p><p>El trabajador: <b>'+esc(e.name||'')+'</b>. '+esc(EPI_INFO)+'</p>'+
    '<div class="sig"><b>FIRMA:</b><br>'+sig(e.rec_at,e.status==='Entregado'?'Pendiente de firmar':'—')+(e.rec_hash?'<br><span style="color:#555;font-size:10px">Código de verificación: '+esc(String(e.rec_hash).slice(0,16))+'</span>':'')+(e.deliv_by&&e.status!=='Rechazada'?'<br><span style="color:#555">Entregado por '+esc(e.deliv_by)+' el '+esc(epiFmt(e.deliv_at))+'</span>':'')+'</div>'+
    '<div class="foot"><span>Ed. Julio 2024 · Portal del empleado</span><span>'+esc(coPlace())+', a '+(d?(+d.slice(8))+' de '+mm[+d.slice(5,7)-1]+' de '+d.slice(0,4):'____ de __________ de 20__')+'</span></div><p><button onclick="print()">Imprimir</button></p></body></html>';}
/* RR. HH.: equipos que se pueden pedir (nombre, descripción, foto) */
function epcDraft(){if(!S.ui.epcD)S.ui.epcD=JSON.parse(JSON.stringify(epiCat()));return S.ui.epcD;}
C.epcopen=function(){S.ui.epcOpen=!S.ui.epcOpen;S.ui.epcD=null;stay();};
C.epcadd=function(){epcDraft().push({k:'x'+Date.now().toString(36),n:'',d:'',img:'',on:1});stay();};
C.epcup=function(b){var d=epcDraft(),i=+b.dataset.i;if(i>0){var t=d[i-1];d[i-1]=d[i];d[i]=t;}stay();};
C.epcon=function(b){var it=epcDraft()[+b.dataset.i];if(it)it.on=it.on===0?1:0;stay();};
C.epcimgdel=function(b){var it=epcDraft()[+b.dataset.i];if(it)it.img='';stay();};
C.epccancel=function(){S.ui.epcD=null;S.ui.epcOpen=false;stay();};
C.epcsave=function(){var d=epcDraft().map(function(i){return {k:i.k,n:String(i.n||'').trim(),d:String(i.d||'').trim(),img:i.img||'',brand:String(i.brand||'').trim(),norm:String(i.norm||'').trim(),leaflet:i.leaflet||'',on:i.on===0?0:1};});
  if(d.some(function(i){return !i.n;})){flash('Todos los equipos necesitan un nombre.','error');return stay();}
  var c=(S.epicat||(S.epicat=[])).filter(function(x){return String(x.id)==='cat';})[0];if(c){c.items=d;c.at=nowStr();}else S.epicat.push({id:'cat',items:d,at:nowStr()});
  S.ui.epcD=null;S.ui.epcOpen=false;flash('Equipos guardados. Los trabajadores ya ven los cambios.','success');stay();};
document.addEventListener('input',function(e){var t=e.target,f=t&&t.getAttribute&&t.getAttribute('data-epc');if(!f)return;var it=epcDraft()[+t.dataset.i];if(it)it[f]=t.value;});
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-epcimg')||!t.files||!t.files[0])return;var i=+t.dataset.i;
  if(!/^image\//.test(t.files[0].type)){flash('Elige una foto (JPG o PNG).','error');return stay();}
  flash('Subiendo la foto…','success');tUpload('pub',[t.files[0]]).then(function(r){var it=epcDraft()[i];if(it)it.img=r[0].path;stay();},function(err){flash('No se ha podido subir: '+((err&&err.message)||err),'error');stay();});});
function epcEditor(){if(!S.ui.epcOpen)return '<section class="card"><button class="ghost" data-act="epcopen">⚙ Cambiar los equipos que se pueden pedir</button></section>';
  var d=epcDraft();
  return '<section class="card"><h2>Equipos que se pueden pedir</h2><p class="muted">Cambia el nombre, la descripción o la foto, añade equipos nuevos u oculta los que ya no se dan. Las peticiones ya hechas guardan el nombre que tenían.</p><div class="epc-list">'+
    d.map(function(i,n){return '<div class="epc-row'+(i.on===0?' off':'')+'"><div class="epc-img">'+epiImgTag(i)+'<label class="ghost epc-up">📷 Foto<input type="file" accept="image/*" data-epcimg data-i="'+n+'" hidden></label>'+(i.img?'<button type="button" class="ghost" data-act="epcimgdel" data-i="'+n+'">Quitar</button>':'')+'</div>'+
      '<div class="epc-f"><input data-epc="n" data-i="'+n+'" value="'+esc(i.n)+'" maxlength="60" placeholder="Nombre del equipo"><div class="epc-two"><input data-epc="brand" data-i="'+n+'" value="'+esc(i.brand||'')+'" maxlength="80" placeholder="Marca y modelo"><input data-epc="norm" data-i="'+n+'" value="'+esc(i.norm||'')+'" maxlength="80" placeholder="Norma y categoría (ej. EN 388 · Cat. II)"></div><div class="epc-leaf">'+(i.leaflet?'<a href="#" data-act="tfile" data-path="'+esc(i.leaflet)+'" data-name="folleto.pdf" data-type="application/pdf">📄 Ver folleto</a> <button type="button" class="ghost" data-act="epcleafdel" data-i="'+n+'">Quitar</button>':'<span class="muted">Sin folleto del fabricante</span>')+' <label class="ghost epc-up">📄 Subir folleto (PDF)<input type="file" accept="application/pdf" data-epcleaf data-i="'+n+'" hidden></label></div><input data-epc="d" data-i="'+n+'" value="'+esc(i.d||'')+'" maxlength="80" placeholder="Para qué se usa (opcional)"></div>'+
      '<div class="epc-b"><button type="button" class="ghost" data-act="epcup" data-i="'+n+'" title="Subir">↑</button><button type="button" class="ghost" data-act="epcon" data-i="'+n+'">'+(i.on===0?'Mostrar':'Ocultar')+'</button></div></div>';}).join('')+'</div>'+
    '<div class="bk-btns"><button type="button" data-act="epcadd">➕ Añadir equipo</button><button class="primary" data-act="epcsave">Guardar cambios</button><button class="ghost" data-act="epccancel">Cancelar</button></div></section>';}
function vEpis(){return epiBoss()?epiBossView():epiWorker();}
VIEWS.epis=[vEpis,['employee','hr','committee','sup','dir']];
NAV_IC.epis='<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>';
function epiBadge(){var r=role(),u=me()||{};if(epiBoss())return epiVisible().filter(function(e){return e.status==='Pendiente';}).length;return epiMine().filter(function(e){return e.status==='Entregado';}).length;}
var _layoutEpi=layout;layout=function(c){var h=_layoutEpi(c);if(h.indexOf('data-go="misdatos"')<0)return h;var n=epiBadge(),
  link='<a href="#" data-go="epis"'+(n?' class="nav-alert"':'')+'>'+navIc('epis')+'EPIs'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';
  h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,link+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(link).join('')+h.slice(g);
  return h;};
var _vInicioEpi=vInicio;vInicio=function(){var h=_vInicioEpi();if(epiBoss())return h;var n=epiMine().filter(function(e){return e.status==='Entregado';}).length;if(!n)return h;
  var al='<a class="medical-alert" href="#" data-go="epis"><span>🦺</span><div><b>Tienes que firmar el acuse de recibo de tus EPIs</b><small>Confirma que has recibido el material</small></div><em>Firmar →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;

C.epcleafdel=function(b){var it=epcDraft()[+b.dataset.i];if(it)it.leaflet='';stay();};
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-epcleaf')||!t.files||!t.files[0])return;var i=+t.dataset.i;
  if(!/\.pdf$/i.test(t.files[0].name)){flash('El folleto tiene que ser un PDF.','error');return stay();}
  flash('Subiendo el folleto…','success');tUpload('pub',[t.files[0]]).then(function(r){var it=epcDraft()[i];if(it)it.leaflet=r[0].path;stay();},function(err){flash('No se ha podido subir: '+((err&&err.message)||err),'error');stay();});});
function epiSpecs(e){var sp=e.specs||{},ks=Object.keys(e.items||{});if(!ks.some(function(k){return sp[k]&&(sp[k].brand||sp[k].norm||sp[k].leaflet);}))return '';
  return '<table class="epi-specs"><thead><tr><th>Equipo</th><th>Marca y modelo</th><th>Norma y categoría</th><th>Folleto</th></tr></thead><tbody>'+ks.map(function(k){var x=sp[k]||{};
    return '<tr><td>'+esc(epiName(k,e))+'</td><td>'+esc(x.brand||'—')+'</td><td>'+esc(x.norm||'—')+'</td><td>'+(x.leaflet?'<a href="#" data-act="tfile" data-path="'+esc(x.leaflet)+'" data-name="folleto.pdf" data-type="application/pdf">📄 Ver</a>':'—')+'</td></tr>';}).join('')+'</tbody></table>';}
function epiSpecsPrint(e){var sp=e.specs||{},ks=Object.keys(e.items||{});if(!ks.some(function(k){return sp[k]&&(sp[k].brand||sp[k].norm);}))return '';
  return '<h2>EQUIPOS ENTREGADOS:</h2><table style="width:100%"><tr><td><b>Equipo</b></td><td><b>Unidades</b></td><td><b>Marca y modelo</b></td><td><b>Norma y categoría</b></td></tr>'+ks.map(function(k){var x=sp[k]||{};return '<tr><td>'+esc(epiName(k,e))+'</td><td style="text-align:center">'+e.items[k]+'</td><td>'+esc(x.brand||'—')+'</td><td>'+esc(x.norm||'—')+'</td></tr>';}).join('')+'</table>';}

