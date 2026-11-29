/* ===== 20) RR. HH.: accesos de directores y encargados por sección (tabla), con sugerencias de la lista de teléfonos internos ===== */
/* Sacado de «VELL-TELEFONOS_INTERNOS» (hoja actual, 30/07/2026). Solo son sugerencias: RR. HH. confirma cada una. */
var SCOPE_SUG=[
 {sec:'Cartón',sup:['Pedro Luis Garcia Carrasco'],dir:['Samuel Parejo']},
 {sec:'Servilletas 1',sup:['Marina Bacalla','Naoual El Yahiaoui'],dir:['Marc Gudayol']},
 {sec:'Servilletas 2',sup:['Ramon Ladron de Guevara'],dir:['Marc Gudayol']},
 {sec:'Manteles',sup:['Jugo Conejo'],dir:['Marc Gudayol']},
 {sec:'Bolsas',sup:['Luis Mariano Sanchez Arenas','Federico Lavin'],dir:['Enric Salleras']},
 {sec:'Dispensing',sup:['Ana Maria Alba Martin']},
 {sec:'Personalizados',sup:['Jordi Viñas']},
 {sec:'Mantenimiento',dir:['Joan Peitavi'],sup:[]}
];
var SCOPE_DIRS=['Samuel Parejo','Enric Salleras','Marc Gudayol'];
function nTok(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);}
function nameMatches(sug){var t=nTok(sug);if(!t.length)return [];return S.employees.filter(function(e){if(e.active===0)return false;var et=nTok(e.name);return t.every(function(x){return et.indexOf(x)>=0;});});}
function scopeSecs(){var m={};function add(s){s=String(s||'').trim();if(s&&!m[secNorm(s)])m[secNorm(s)]=s;}
  allSections().forEach(add);(S.ui.scopeExtra||[]).forEach(add);SCOPE_SUG.forEach(function(x){add(x.sec);});
  return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return a.localeCompare(b);});}
function scopeLink(){return '<a href="#" data-go="accesos">🧭 Directores y encargados</a>';}
function vAccesos(){if(role()!=='hr')return '';var secs=scopeSecs(),act=S.employees.filter(function(e){return e.active!==0;}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});
  var opts=act.map(function(e){return '<option value="'+e.id+'">'+esc(e.name)+' · nº '+esc(e.no)+(e.center?' · '+esc(e.center):'')+'</option>';}).join('');
  function chips(sec,kind){var k=kind==='sup'?'supSecs':'dirSecs';return S.employees.filter(function(e){return inScope(sec,e[k]);}).map(function(e){return '<span class="acc-chip '+kind+'">'+esc(e.name)+'<button class="ghost" title="Quitar el acceso" data-act="accdel" data-id="'+e.id+'" data-k="'+kind+'" data-s="'+esc(sec)+'">×</button></span>';}).join('');}
  function sugg(sec,kind){var s=SCOPE_SUG.filter(function(x){return secNorm(x.sec)===secNorm(sec);})[0],names=(s&&s[kind])||[],k=kind==='sup'?'supSecs':'dirSecs';
    return names.map(function(n){var m=nameMatches(n);if(m.some(function(e){return inScope(sec,e[k]);}))return '';
      if(m.length===1)return '<button class="acc-sug" data-act="accadd1" data-id="'+m[0].id+'" data-k="'+kind+'" data-s="'+esc(sec)+'" title="Según la lista de teléfonos internos">💡 Asignar a '+esc(m[0].name)+'</button>';
      return '<span class="acc-sug off" title="'+(m.length?'Hay '+m.length+' personas que coinciden: elígela en la lista':'No hay ninguna cuenta del portal con ese nombre')+'">💡 '+esc(n)+(m.length?' (varias coincidencias)':' (sin cuenta en el portal)')+'</span>';}).join('');}
  function cell(sec,kind){return '<div class="acc-cell">'+chips(sec,kind)+sugg(sec,kind)+'<select class="acc-add" data-k="'+kind+'" data-s="'+esc(sec)+'"><option value="">＋ Añadir…</option>'+opts+'</select></div>';}
  var staff={};S.employees.forEach(function(e){if(e.active!==0&&e.center){var k=secNorm(e.center);staff[k]=(staff[k]||0)+1;}});
  var rows=secs.map(function(s){var n=staff[secNorm(s)]||0;return '<tr><td><b>'+esc(s)+'</b><br><small class="'+(n?'muted':'acc-warn')+'">'+(n?n+' persona'+(n===1?'':'s'):'⚠ nadie tiene esta sección en su ficha')+'</small></td><td>'+cell(s,'sup')+'</td><td>'+cell(s,'dir')+'</td></tr>';}).join('');
  var dirHint=SCOPE_DIRS.map(function(n){var m=nameMatches(n);return '<b>'+esc(n)+'</b>'+(m.length===1?'':' <small class="muted">('+(m.length?'varias cuentas':'sin cuenta en el portal')+')</small>');}).join(', ');
  return '<h1>🧭 Directores y encargados por sección</h1><p class="muted">Aquí RR. HH. decide a qué secciones tiene acceso cada director y cada encargado. Con eso:</p>'+
    '<ul class="acc-help"><li><b>Encargado</b> de una sección: da el visto bueno a los sábados de esa sección.</li><li><b>Director</b> de una sección: autoriza los sábados y ve «Presencia» (bajas, vacaciones, %) de esa sección. No ve las de otras secciones.</li><li>Al volver a entrar, a esa persona le saldrá la opción de portal de encargado o de dirección, además de su portal personal.</li></ul>'+
    '<div class="flash org-tip">💡 Las sugerencias salen de la lista de teléfonos internos. Directores: <b>Samuel Parejo</b> → Cartón · <b>Marc Gudayol</b> → Servilletas y Manteles · <b>Enric Salleras</b> → Bolsas. Pulsa cada 💡 para confirmarlo; lo demás, con «＋ Añadir…». ('+dirHint+')</div>'+
    '<section class="card"><div style="overflow-x:auto"><table class="vac-table acc-table"><thead><tr><th>Sección</th><th>🧭 Encargado(s)</th><th>🎯 Director(es)</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<form data-a="accsec" class="acc-new"><input name="sec" maxlength="60" placeholder="Nombre de otra sección" required><button>＋ Añadir sección</button></form>'+
    '<p class="muted" style="font-size:12px;margin-top:10px">El nombre de la sección tiene que ser <b>igual</b> que el que pone en la ficha de los trabajadores (campo «Centro / sección»), si no, el director no verá a esas personas. Las secciones marcadas con ⚠ no las tiene nadie en su ficha.</p></section>';}
function accSet(id,kind,sec,on){var e=byId(S.employees,+id);if(!e)return;var sup=(e.supSecs||[]).slice(),dir=(e.dirSecs||[]).slice(),arr=kind==='sup'?sup:dir;
  var i=arr.map(secNorm).indexOf(secNorm(sec));if(on&&i<0)arr.push(sec);else if(!on&&i>=0)arr.splice(i,1);else return;
  rpc('p_set_scopes',{p_target:e.id,p_sup:sup,p_dir:dir}).then(function(){return fullLoad();}).then(function(){flash((on?'Acceso dado: ':'Acceso quitado: ')+e.name+' · '+(kind==='sup'?'encargado':'director')+' de '+sec+'.','success');stay();},
    function(x){flash('No se ha podido guardar: '+(x.message||x),'error');stay();});}
C.accadd1=function(b){accSet(b.dataset.id,b.dataset.k,b.dataset.s,true);};
C.accdel=function(b){var e=byId(S.employees,+b.dataset.id);if(!e||!confirm('¿Quitar a '+e.name+' como '+(b.dataset.k==='sup'?'encargado':'director')+' de '+b.dataset.s+'?'))return;accSet(b.dataset.id,b.dataset.k,b.dataset.s,false);};
A.accsec=function(f){var s=String(f.sec||'').trim();if(!s)return stay();S.ui.scopeExtra=(S.ui.scopeExtra||[]).concat([s]);flash('Sección «'+s+'» añadida a la tabla. Asígnale encargado o director.','success');stay();};
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.classList||!t.classList.contains('acc-add')||!t.value)return;accSet(t.value,t.dataset.k,t.dataset.s,true);});

