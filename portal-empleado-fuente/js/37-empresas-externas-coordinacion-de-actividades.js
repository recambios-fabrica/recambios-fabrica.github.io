/* ---------- 3) Empresas externas (coordinación de actividades, RD 171/2004) ---------- */
var CAE_PRL=[['er','Evaluación de riesgos de sus trabajos'],['pp','Planificación de la actividad preventiva'],['form','Formación en prevención de sus trabajadores'],['med','Aptitud médica (vigilancia de la salud)'],['epi','Entrega de EPIs a sus trabajadores'],['nor','Normas de la fábrica y riesgos firmados']];
var CAE_EMP=[['cert_ss','Certificado de estar al corriente con la Seguridad Social'],['aeat','Certificado de estar al corriente con la AEAT (Hacienda)'],['rel','Relación nominal de trabajadores que entran en planta'],['ss','Alta en la Seguridad Social de los trabajadores (RNT / TC2)'],['mutua','Mutua de accidentes de trabajo'],['segacc','Seguro de accidentes / convenio'],['rc','Seguro de responsabilidad civil']];
var CAE_AUT=[['cert_ss','Certificado de estar al corriente con la Seguridad Social'],['aeat','Certificado de estar al corriente con la AEAT (Hacienda)'],['reta','Justificante de alta de autónomo en el RETA'],['recibo','Recibo actualizado de autónomos'],['segacc','Seguro de accidentes / convenio'],['rc','Seguro de responsabilidad civil']];
function caeDocs(c){return (c&&c.type==='autonomo'?CAE_AUT:CAE_EMP).concat(CAE_PRL);}
function caeAll(){return (S.cae||[]).filter(function(c){return c.active!==0;}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});}
function caeDocSt(c,k){var d=(c.docs||{})[k]||{};if(!(d.files||[]).length)return 'falta';if(d.exp&&d.exp<prToday())return 'caducado';if(d.exp&&d.exp<=prIn(30))return 'caduca';return 'ok';}
function caeOk(c){return caeDocs(c).every(function(d){var s=caeDocSt(c,d[0]);return s==='ok'||s==='caduca';});}
function caeChip(s){return s==='ok'?'<span class="chip chip-ok">Al día</span>':s==='caduca'?'<span class="chip chip-wait">Caduca pronto</span>':s==='caducado'?'<span class="chip chip-no">Caducado</span>':'<span class="chip chip-no">Falta</span>';}
function caeAlerts(){var n=0;caeAll().forEach(function(c){caeDocs(c).forEach(function(d){if(caeDocSt(c,d[0])!=='ok')n++;});});return n;}
function caeForm(c){c=c||{};return '<form data-a="caesave"'+(c.id?' data-id="'+c.id+'"':'')+'><label>Tipo</label><select name="type"><option value="empresa"'+(c.type!=='autonomo'?' selected':'')+'>Empresa con trabajadores</option><option value="autonomo"'+(c.type==='autonomo'?' selected':'')+'>Autónomo</option></select><div class="grid two"><div><label>Empresa</label><input name="name" required maxlength="120" value="'+esc(c.name||'')+'"></div><div><label>CIF</label><input name="cif" maxlength="20" value="'+esc(c.cif||'')+'"></div></div>'+
  '<label>Qué trabajos hace en la fábrica</label><input name="activity" maxlength="200" value="'+esc(c.activity||'')+'" placeholder="Ej. mantenimiento de compresores">'+
  '<div class="grid two"><div><label>Persona de contacto</label><input name="contact" maxlength="80" value="'+esc(c.contact||'')+'"></div><div><label>Teléfono o correo</label><input name="phone" maxlength="80" value="'+esc(c.phone||'')+'"></div></div>'+
  '<div class="grid two"><div><label>Trabaja desde</label><input type="date" name="from" value="'+esc(c.from||'')+'"></div><div><label>Hasta</label><input type="date" name="to" value="'+esc(c.to||'')+'"></div></div>'+
  '<label>Sus trabajadores que entran (uno por línea)</label><textarea name="workers" rows="3" maxlength="2000">'+esc(c.workers||'')+'</textarea>'+
  '<label>Riesgos de la fábrica y normas entregados el</label><input type="date" name="normas" value="'+esc(c.normas||'')+'">'+
  '<div class="bk-btns"><button class="primary">Guardar</button>'+(c.id?'<button type="button" class="ghost" data-act="caeedit" data-id="0">Cancelar</button>':'')+'</div></form>';}
function caeCard(c){var op=+S.ui.caeOpen===+c.id,ok=caeOk(c);
  return '<details class="pr-card" id="cae-'+c.id+'"'+(op?' open':'')+'><summary data-act="caeopen" data-id="'+c.id+'"><b class="no-tr">'+esc(c.name)+'</b><span class="muted no-tr">'+esc(c.activity||'')+'</span>'+(ok?'<span class="chip chip-ok">✅ Puede entrar</span>':'<span class="chip chip-no">⛔ Falta documentación</span>')+'</summary><div>'+
  (+S.ui.caeEd===+c.id?caeForm(c):'<p class="muted">'+[[c.cif,c.contact,c.phone].filter(Boolean).length?'<span class="no-tr">'+esc([c.cif,c.contact,c.phone].filter(Boolean).join(' · '))+'</span>':'',c.from||c.to?'<span>'+prD(c.from)+' – '+prD(c.to)+'</span>':'',c.normas?'<span>Normas entregadas el '+prD(c.normas)+'</span>':'<b>Normas sin entregar</b>'].filter(Boolean).join(' <span>|</span> ')+'</p>'+
    (c.workers?'<p><b>Trabajadores:</b> <span class="no-tr">'+esc(String(c.workers).split(/\n+/).filter(Boolean).join(' · '))+'</span></p>':'')+'<button data-act="caeedit" data-id="'+c.id+'">Editar datos</button>')+
  '<h3>Documentación</h3><div class="pr-docs">'+caeDocs(c).map(function(d){var x=(c.docs||{})[d[0]]||{},s=caeDocSt(c,d[0]);
    return '<div class="pr-doc"><span>'+d[1]+'</span>'+caeChip(s)+'<div class="f">'+tFiles({files:x.files||[]})+'<label class="ghost" style="margin:0;cursor:pointer">📎 Subir PDF o foto<input type="file" data-caeup="'+c.id+'" data-k="'+d[0]+'" accept="application/pdf,image/*" hidden></label>'+
      '<span class="muted" style="font-size:13px">Caduca:</span><input type="date" data-caeexp="'+c.id+'" data-k="'+d[0]+'" value="'+esc(x.exp||'')+'">'+((x.files||[]).length?'<button type="button" class="ghost" data-act="caedocdel" data-id="'+c.id+'" data-k="'+d[0]+'">Quitar</button>':'')+'</div></div>';}).join('')+'</div>'+
  '<div class="bk-btns"><button type="button" class="ghost" data-act="caeoff" data-id="'+c.id+'">Dar de baja la empresa</button></div></div></details>';}
function vCae(){var l=caeAll();
  return '<div class="card-title-row"><div><h1>Empresas externas</h1><p class="muted">Coordinación de actividades empresariales (RD 171/2004): documentación de las contratas que trabajan en la fábrica, caducidades y entrega de normas.</p></div><button class="primary" data-act="caexls">⬇ Excel</button></div>'+
  '<section class="card"><details'+(S.ui.caeNew?' open':'')+'><summary data-act="caenew"><b>➕ Añadir empresa</b></summary>'+caeForm(null)+'</details></section>'+
  '<section class="card">'+(l.map(caeCard).join('')||'<p class="muted">Todavía no hay empresas.</p>')+'</section>';}
VIEWS.cae=[vCae,['hr']];
NAV_IC.cae='<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/>';
C.caenew=function(){S.ui.caeNew=!S.ui.caeNew;stay();};
C.caeopen=function(b){S.ui.caeOpen=+S.ui.caeOpen===+b.dataset.id?0:+b.dataset.id;stay();};
C.caeedit=function(b){S.ui.caeEd=+b.dataset.id||0;stay();};
A.caesave=function(f,form){if(!String(f.name||'').trim()){flash('Escribe el nombre de la empresa.','error');return stay();}
  var id=+form.dataset.id,c=id?byId(S.cae||[],id):null;if(!c){c={id:nextId(),docs:{},active:1,created:nowStr()};S.cae=(S.cae||[]).concat([c]);}
  ['name','cif','activity','contact','phone','from','to','workers','normas','type'].forEach(function(k){c[k]=String(f[k]||'').trim();});
  S.ui.caeNew=false;S.ui.caeEd=0;S.ui.caeOpen=c.id;flash('Empresa guardada.','success');stay('cae-'+c.id);};
C.caedocdel=function(b){var c=byId(S.cae||[],+b.dataset.id);if(!c||!confirm('¿Quitar los archivos de este documento?'))return;var d=(c.docs||{})[b.dataset.k];if(d)d.files=[];S.ui.caeOpen=c.id;stay('cae-'+c.id);};
C.caeoff=function(b){var c=byId(S.cae||[],+b.dataset.id);if(!c||!confirm('¿Dar de baja «'+c.name+'»?'))return;c.active=0;stay();};
document.addEventListener('change',function(e){var t=e.target;
  if(t.matches&&t.matches('input[data-caeup]')){var c=byId(S.cae||[],+t.dataset.caeup),k=t.dataset.k;if(!c||!t.files||!t.files[0])return;flash('Subiendo…','success');stay('cae-'+c.id);
    tUpload('prl/cae',[t.files[0]]).then(function(att){c.docs=c.docs||{};var d=c.docs[k]||(c.docs[k]={});d.files=(d.files||[]).concat(att);d.at=nowStr();S.ui.caeOpen=c.id;flash('Documento añadido. Pon la fecha de caducidad si la tiene.','success');stay('cae-'+c.id);},prErr);}
  else if(t.matches&&t.matches('input[data-caeexp]')){var c2=byId(S.cae||[],+t.dataset.caeexp);if(!c2)return;c2.docs=c2.docs||{};var d2=c2.docs[t.dataset.k]||(c2.docs[t.dataset.k]={});d2.exp=t.value||'';S.ui.caeOpen=c2.id;stay('cae-'+c2.id);}});
C.caexls=function(){prXls('empresas-externas',[['Empresas',caeAll().map(function(c){var o={'Empresa':c.name,'Tipo':c.type==='autonomo'?'Autónomo':'Empresa','CIF':c.cif||'','Trabajos':c.activity||'','Contacto':[c.contact,c.phone].filter(Boolean).join(' · '),'Desde':c.from||'','Hasta':c.to||'','Normas entregadas':c.normas||'','Puede entrar':caeOk(c)?'Sí':'No','Trabajadores':String(c.workers||'').split(/\n+/).filter(Boolean).join('; ')};
  caeDocs(c).forEach(function(d){var x=(c.docs||{})[d[0]]||{},s=caeDocSt(c,d[0]);o[d[1]]=(s==='ok'?'Al día':s==='caduca'?'Caduca pronto':s==='caducado'?'Caducado':'Falta')+(x.exp?' ('+x.exp+')':'');});return o;})]]);};

