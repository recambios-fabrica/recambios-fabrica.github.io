/* ===== 44) Certificado de formación en PRL (modelo de la empresa) ===== */
var TR_TPL={title:'Prevención de riesgos laborales del puesto de trabajo y emergencias, y gestión ambiental',kind:'Inicial (al entrar)',hours:'2',
  content:'Protección y prevención contra incendios. Emergencias. Plan de Autoprotección de GdPOU.\nSeñalización de seguridad y manipulación de productos químicos.\nRiesgos específicos del puesto de trabajo. Operario de Producción.\nSeguridad en máquinas de GdPOU.\nEntrega y uso de equipos de protección individual.\nRegistros de formación.\nBuenas prácticas higiénicas.\nSistema de gestión ambiental de GdPOU.\nDosier de bienvenida.',
  docs:'Plano puntos de reunión - emergencias\nComunicados en el área de producción v8\nInformación transpaleta manual\nAccidentes laborales en desplazamientos\nUtilización de pistolas de aire comprimido\nNormas de seguridad para operarios/as de máquinas de servilletas\nRiesgos generales y específicos de prevención para operarios de producción\nBuenas prácticas higiénicas v1\nComunicado interno: móvil y auriculares\nFicha de información de riesgos por puestos de trabajo: cúter'};
/* formulario: documentación entregada, plantilla y varias personas a la vez */
var _vFormacionesCert=vFormaciones;vFormaciones=function(){var h=_vFormacionesCert();
  h=h.replace('<form data-a="training">','<form data-a="training"><button type="button" class="ghost" data-act="trtpl" style="margin-bottom:8px">📋 Rellenar con la formación de acogida PRL</button>');
  h=h.replace('<label>Observaciones (opcional)</label><input name="notes">','<label>Documentación entregada (una por línea, opcional)</label><textarea name="docs" rows="3" maxlength="2000"></textarea>'+
    '<label>Más personas que han hecho esta formación (nº de operario, separados por comas, opcional)</label><input name="more" placeholder="Ej. 3330, 3412, 3415"><label>Observaciones (opcional)</label><input name="notes">');
  var l=(S.trainings||[]).slice().sort(function(a,b){return String(b.done).localeCompare(String(a.done));}).slice(0,60);
  h+='<section class="card"><h2>Certificados de formación</h2><p class="muted">Certificado con el modelo de la empresa (temario, documentación entregada y firma electrónica del trabajador). Se imprime o se guarda en PDF.</p>'+
    (l.map(function(t){var e=byId(S.employees,t.eid)||{};return '<div class="row wrap"><div><b class="no-tr">'+esc(e.no||'')+' · '+esc(e.name||'')+'</b><p><span class="no-tr">'+esc(t.title)+'</span> · '+fDMY(t.done)+'</p></div>'+(t.sign?'<span class="chip chip-ok">Firmada</span>':'<span class="chip chip-wait">Sin firmar</span>')+'<button class="ghost" data-act="trcert" data-id="'+t.id+'">🖨️ Certificado</button></div>';}).join('')||'<p class="muted">Aún no hay formaciones.</p>')+'</section>';
  return h;};
VIEWS.formaciones[0]=vFormaciones;
C.trtpl=function(b){var f=b.form;if(!f)return;var set=function(n,v){var el=f.querySelector('[name='+n+']');if(el)el.value=v;};
  set('title',TR_TPL.title);set('content',TR_TPL.content);set('docs',TR_TPL.docs);set('hours',TR_TPL.hours);set('kind',TR_TPL.kind);set('completed_on',isoD(today()));
  var tr=f.querySelector('[name=trainer]');if(tr&&!tr.value)tr.value=(me()||{}).name||'';};
A.training=function(f){
  if(!f.employee_id||!String(f.title||'').trim()||!f.completed_on){flash('Indica trabajador, formación y fecha de realización.','error');return stay();}
  if(!f.hours||!String(f.content||'').trim()||!String(f.trainer||'').trim()){flash('Indica las horas, el contenido y quién la ha impartido.','error');return stay();}
  var ids=[+f.employee_id],bad=[];String(f.more||'').split(/[,;\s]+/).map(function(x){return x.trim();}).filter(Boolean).forEach(function(n){var e=S.employees.filter(function(x){return x.active!==0&&noNorm(x.no)===noNorm(n);})[0];if(e){if(ids.indexOf(+e.id)<0)ids.push(+e.id);}else bad.push(n);});
  if(bad.length){flash('No encuentro estos nº de operario: '+bad.join(', '),'error');return stay();}
  ids.forEach(function(eid){S.trainings.push({id:nextId(),eid:eid,title:f.title.trim(),done:f.completed_on,expires:f.expires_on||'',status:'Completada',notes:String(f.notes||'').trim(),
    hours:+f.hours,mode:f.mode||'',content:f.content.trim(),docs:String(f.docs||'').trim(),trainer:f.trainer.trim(),kind:f.kind||'',in_hours:f.in_hours?1:0,created:nowStr()});});
  flash(ids.length>1?'Formación añadida a '+ids.length+' personas. Cada una la verá para firmarla.':'Formación añadida. El trabajador la verá para firmar que la ha recibido.','success');stay();};
function trCertHtml(t){var e=byId(S.employees,t.eid)||{},s=t.sign,logo=new URL('logo.png',location.href).href,ls=function(x){return String(x||'').split(/\n+/).map(function(l){return l.trim();}).filter(Boolean);};
  var meses=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],d=String(t.done||'').split('-');
  var fecha=d.length===3?(+d[2])+' de '+meses[+d[1]-1].toUpperCase()+' de '+d[0]:'';
  return '<!doctype html><html><head><meta charset="utf-8"><title>Certificado de formación PRL</title><style>body{font-family:Arial,sans-serif;margin:34px 42px;color:#111;font-size:13.5px}.hd{text-align:center}.hd img{height:64px}h1{font-size:15px;text-align:center;text-decoration:underline;margin:16px 0}h2{font-size:15px;text-align:center;margin:14px 0}.nm{border:1px solid #333;padding:6px 10px;display:flex;justify-content:space-between;font-weight:bold}ul{margin:4px 0 10px 18px;padding:0}li{margin:2px 0}.u{text-decoration:underline;font-weight:bold;margin-top:12px}table{width:100%;border-collapse:collapse;margin-top:18px}td{border:1px solid #333;padding:8px;vertical-align:top;width:33%;font-size:12px;height:90px}th{border:1px solid #333;padding:6px;font-size:12px;text-align:left}.ft{text-align:center;font-size:11px;margin-top:22px;color:#333}</style></head><body>'+
    '<div class="hd"><img src="'+logo+'" alt="Garcia de Pou"></div><h1>CERTIFICADO DE FORMACIÓN EN PREVENCIÓN DE RIESGOS LABORALES</h1>'+
    '<p>La empresa '+esc(coName())+', con CIF '+esc(coCif())+', situada en '+esc(coAddr1())+', de la población de '+esc(CO().city)+', <b>CERTIFICA que:</b></p>'+
    '<div class="nm"><span>'+esc(String(e.name||(s&&s.name)||'').toUpperCase())+'</span><span>Nº de operario '+esc(e.no||(s&&s.no)||'')+'</span></div><p>Ha recibido la información sobre:</p><h2>'+esc(String(t.title||'').toUpperCase())+'</h2>'+
    '<p>En cumplimiento del Art. 18 de la Ley 31/1995 de Prevención de Riesgos Laborales.</p>'+
    '<p class="u">TEMARIO:</p><ul>'+ls(t.content).map(function(l){return '<li>'+esc(l)+'</li>';}).join('')+'</ul>'+
    (ls(t.docs).length?'<p class="u">DOCUMENTACIÓN ENTREGADA:</p><ul>'+ls(t.docs).map(function(l){return '<li>'+esc(l)+'</li>';}).join('')+'</ul>':'')+
    '<p>Duración: '+esc(String(t.hours||''))+' h · Modalidad: '+esc(t.mode||'')+' · Impartida por: '+esc(t.trainer||'')+'</p>'+
    '<p>Se expide el presente certificado, a los efectos oportunos, en '+esc(coPlace())+', a '+fecha+'</p>'+
    '<table><tr><th>Firma del trabajador</th><th>Firma encargado o jefe de equipo o técnico PRL</th><th>Firma servicio de prevención</th></tr><tr><td>'+
    (s?'Firmado electrónicamente en el portal del empleado<br><b>'+esc(s.name||'')+'</b><br>Nº de operario '+esc(s.no||'')+'<br>'+fDMY(String(s.at).slice(0,10))+' a las '+String(s.at).slice(11,16)+(s.hash?'<br><small>Código de verificación: '+esc(String(s.hash).slice(0,16))+'</small>':''):'<br><br><br>'+esc(e.name||''))+
    '</td><td><br><br><br>Nombre: '+esc(t.trainer||'')+'</td><td><br><br><br>Nombre:</td></tr></table>'+
    '<p class="ft">'+esc(coLine())+'</p><script>window.print()<\/script></body></html>';}
C.trcert=function(b){var t=byId(S.trainings||[],+b.dataset.id);if(!t)return;var w=window.open('','_blank');if(!w){flash('Permite las ventanas emergentes para imprimir.','error');return stay();}w.document.write(trCertHtml(t));w.document.close();};
/* el trabajador: sus formaciones firmadas con su certificado (en «Documentos para firmar») */
var _vFirmasCert=vFirmas;vFirmas=function(){var h=_vFirmasCert(),r=role();if(r!=='employee'&&r!=='committee')return h;var l=trMine().filter(function(t){return t.sign;});if(!l.length)return h;
  return h+'<h2 class="tr-h">Mis formaciones firmadas</h2><section class="card">'+l.map(function(t){return '<div class="row wrap"><div><b class="no-tr">'+esc(t.title)+'</b><p>'+fDMY(t.done)+'</p></div><button class="ghost" data-act="trcert" data-id="'+t.id+'">🖨️ Mi certificado</button></div>';}).join('')+'</section>';};
VIEWS.firmas[0]=vFirmas;

