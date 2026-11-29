/* ===== 14) Miembros del comité = trabajadores: al entrar eligen portal personal o portal del comité ===== */
function isStaffRole(r){return r==='employee'||r==='committee';}
function vModeChoice(){var u=me()||{};
  return '<div class="login-page"><div class="login-card mode-card"><div class="crest big">G</div><h1>Hola, '+esc(String(u.name||'').split(' ')[0]||'')+'</h1><p>Formas parte del <b>comité de empresa</b>. ¿Cómo quieres entrar?</p>'+
  '<button class="mode-btn" data-act="cmode" data-v="employee"><span>👤</span><b>Mi portal personal</b><small>Turnos, nóminas, vacaciones, ausencias, tickets a RR. HH.…</small></button>'+
  '<button class="mode-btn" data-act="cmode" data-v="committee"><span>👥</span><b>Portal del comité de empresa</b><small>Información para la plantilla, consultas recibidas y horas sindicales</small></button>'+
  '<p class="muted" style="font-size:13px;margin-top:14px">Dentro del portal puedes cambiar de uno a otro cuando quieras desde el menú.</p><button class="ghost" data-act="logout" style="margin-top:6px">Cerrar sesión</button></div></div>';}
C.cmode=function(b){var v=b.dataset.v==='committee'?'committee':'employee';S.session.mode=v;S.session.role=v;S.ui.cmode=v;S.ui.view='inicio';render();};
C.cswitch=function(){if(!S.session||S.session.realRole!=='committee')return;var v=S.session.role==='committee'?'employee':'committee';S.session.mode=v;S.session.role=v;S.ui.cmode=v;S.ui.view='inicio';flash(v==='committee'?'Estás en el portal del comité de empresa.':'Estás en tu portal personal.','success');render();};
C.setcomm=function(b){var e=byId(S.employees,+b.dataset.id);if(!e)return;var to=b.dataset.v;
  if(!confirm(to==='committee'?'¿Marcar a '+e.name+' como miembro del comité de empresa?\n\nPodrá entrar en su portal personal y también en el del comité.':'¿Quitar a '+e.name+' del comité de empresa?\n\nSolo podrá entrar en su portal personal.'))return;
  b.disabled=true;rpc('p_set_role',{p_target:e.id,p_role:to}).then(function(){e.role=to;return fullLoad();}).then(function(){flash(to==='committee'?e.name+' ya es miembro del comité.':e.name+' ya no es del comité.','success');stay();},function(x){flash('No se ha podido cambiar: '+(x.message||x),'error');stay();});};

