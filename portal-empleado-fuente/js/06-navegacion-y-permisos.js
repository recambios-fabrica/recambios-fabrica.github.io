/* ---------- navegación y permisos ---------- */
var VIEWS={inicio:[vInicio,['employee','hr','committee','sup','dir']],sabados:[vSabados,['sup','dir','hr']],plantilla:[vAusHoy,['hr','dir','sup']],accesos:[vAccesos,['hr']],turnos:[vTurnos,['employee','hr']],calendario:[vCalendario,['employee','hr','committee']],fichaje:[vFichaje,['employee','hr']],nominas:[vNominas,['employee','hr']],ausencias:[vAusencias,['employee','hr']],tickets:[vTickets,['employee','hr']],comite:[vComite,['employee','committee','hr']],convenio:[vConvenio,['employee','hr','committee','sup','dir']],empresa:[vEmpresa,['employee','hr','committee','sup','dir']],organigrama:[vOrganigrama,['employee','hr','committee','sup','dir']],misdatos:[vMisDatos,['employee','hr','committee','sup','dir']],empleados:[vEmpleados,['hr']],formaciones:[vFormaciones,['hr']],privacidad:[function(){return vPrivacy(false);},['employee','hr','committee','sup','dir']],vehiculos:[vVehiculos,['hr']],mivehiculo:[vVehicleRequired,['employee']],recordatorio:[vReminder,['employee']]};
function render(scrollTop){
  var root=document.getElementById('app');
  if(MODE==='loading'){root.innerHTML='<div class="demo-state"><div class="crest big">G</div><h1>Portal del empleado</h1><p class="muted">Cargando…</p></div>';return;}
  if(MODE==='offline'){root.innerHTML='<div class="demo-state"><div class="crest big">G</div><h1>No se puede conectar</h1><p class="muted">Ahora mismo no se puede conectar con el servidor del portal. Comprueba la conexión e inténtalo más tarde.</p><button class="primary" onclick="location.reload()">Reintentar</button></div>';return;}
  if(MODE==='setup'){root.innerHTML=vSetup();return;}
  if(MODE==='empty'){root.innerHTML='<div class="demo-state"><div class="crest big">G</div><h1>Demo compartida sin datos</h1><p class="muted">Todavía no hay datos de ejemplo. Cárgalos para que todos los que abran la página vean lo mismo.</p><button class="primary" data-act="seedshared">Cargar datos de ejemplo</button>'+(readOnly?'<p class="flash error">Solo el propietario o quien tenga permiso de edición puede cargarlos.</p>':'')+'</div>';return;}
  if(!S.session){root.innerHTML=S.ui.publicPrivacy?demoBar()+'<main class="main public-main">'+vPrivacy(true)+'</main>':vLogin();save();window.scrollTo(0,0);return;}
  if(modeChoices().length>1&&!S.session.mode){root.innerHTML=vModeChoice();save();window.scrollTo(0,0);return;}
  if(S.session.must&&S.ui.view!=='misdatos'){flash('Por seguridad, cambia tu PIN provisional antes de continuar.','error');S.ui.view='misdatos';}
  else if(!S.session.must&&!signatureOf(S.session.eid)&&S.ui.view!=='privacidad'&&role()!=='hr'){S.ui.view='privacidad';}
  else if(!S.session.must&&role()==='employee'&&S.ui.view==='mivehiculo'&&!S.ui.vadded&&!S.ui.vregister&&vehicleState(S.session.eid)==='ok'){S.ui.view='inicio';}
  else if(!S.session.must&&role()==='employee'&&['privacidad','mivehiculo','recordatorio'].indexOf(S.ui.view)<0){var vs=vehicleState(S.session.eid);if(vs==='missing'){S.ui.vregister=false;S.ui.view='mivehiculo';}else if(vs==='reminder')S.ui.view='recordatorio';}
  var v=VIEWS[S.ui.view]||VIEWS.inicio;
  var html=v[1].indexOf(role())<0?'<h1>Sin permiso</h1><p class="muted">No tienes permisos para acceder a esta sección.</p>':v[0]();
  root.innerHTML=layout(tkBanner()+html);var cb=document.querySelector('.chat-body');if(cb)cb.scrollTop=cb.scrollHeight;
  document.querySelectorAll('[data-go]').forEach(function(a){if(a.getAttribute('data-go')===S.ui.view)a.classList.add('is-active');});
  save();if(scrollTop!==false)window.scrollTo(0,0);
  try{if(location.hash.slice(1)!==S.ui.view)history.replaceState(null,'','#'+S.ui.view);}catch(e){}
}
function go(view){S.ui.view=view;render();}
function stay(anchor){render(false);if(anchor){var el=document.getElementById(anchor);if(el)el.scrollIntoView({block:'start'});}}

