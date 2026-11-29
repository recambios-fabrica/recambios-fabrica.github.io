/* ===== 23) RR. HH. › Empleados: buscador (nombre, nº, sección, categoría) + filtro por sección y estado ===== */
function nrm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
var EMP_PAGE=50;
function empFiltered(rows){var q=nrm(S.ui.empQ).trim(),sec=S.ui.empSec||'',st=S.ui.empSt||'';
  var words=q?q.split(/\s+/):[];
  return rows.filter(function(e){
    if(sec&&secNorm(e.center)!==secNorm(sec)&&!(sec==='__none'&&!e.center))return false;
    if(st==='act'&&!e.active)return false;if(st==='off'&&e.active)return false;
    if(st==='nosign'&&signatureOf(e.id))return false;if(st==='comm'&&e.role!=='committee')return false;if(st==='scope'&&!((e.supSecs||[]).length||(e.dirSecs||[]).length))return false;
    if(!words.length)return true;var h=nrm([e.name,e.no,e.center,e.category].join(' '));return words.every(function(w){return h.indexOf(w)>=0;});});}
function empSearchBar(rows){var secs={};rows.forEach(function(e){if(e.center)secs[secNorm(e.center)]=e.center;});
  var f=empFiltered(rows);
  return '<div class="emp-search"><input type="search" id="empq" placeholder="🔎 Buscar por nombre, nº de empleado, sección o categoría…" value="'+esc(S.ui.empQ||'')+'" autocomplete="off">'+
    '<select id="empsec"><option value="">Todas las secciones</option>'+Object.keys(secs).sort().map(function(k){return '<option value="'+esc(secs[k])+'"'+(secNorm(S.ui.empSec)===k?' selected':'')+'>'+esc(secs[k])+'</option>';}).join('')+'<option value="__none"'+(S.ui.empSec==='__none'?' selected':'')+'>Sin sección</option></select>'+
    '<select id="empst">'+[['','Todas las cuentas'],['act','Solo activas'],['off','Solo desactivadas'],['nosign','Sin firmar la privacidad'],['comm','Comité de empresa'],['scope','Encargados y directores']].map(function(o){return '<option value="'+o[0]+'"'+((S.ui.empSt||'')===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'+
    '<span class="muted emp-count">'+f.length+' de '+rows.length+'</span></div>';}
function empPage(rows){var f=empFiltered(rows);return S.ui.empAll?f:f.slice(0,EMP_PAGE);}
function empMore(rows){var f=empFiltered(rows);if(!f.length)return '<p class="muted">Nadie coincide con la búsqueda.</p>';
  return !S.ui.empAll&&f.length>EMP_PAGE?'<p><button class="ghost" data-act="empall">Mostrar todos ('+f.length+')</button></p>':'';}
C.empall=function(){S.ui.empAll=true;stay();};
var empT=null;
document.addEventListener('input',function(e){if(!e.target||e.target.id!=='empq')return;var v=e.target.value,pos=e.target.selectionStart;S.ui.empQ=v;S.ui.empAll=false;
  clearTimeout(empT);empT=setTimeout(function(){var y=window.scrollY;render(false);window.scrollTo(0,y);var n=document.getElementById('empq');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}},180);});
document.addEventListener('change',function(e){var t=e.target;if(!t)return;if(t.id==='empsec'){S.ui.empSec=t.value;S.ui.empAll=false;stay();}else if(t.id==='empst'){S.ui.empSt=t.value;S.ui.empAll=false;stay();}});

function empSections(){var m={};S.employees.forEach(function(e){var s=String(e.center||'').trim();if(s&&!m[secNorm(s)])m[secNorm(s)]=s;});return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return a.localeCompare(b);});}
function secMgr(){if(role()!=='hr')return '';var l=empSections(),cnt={};S.employees.forEach(function(e){if(e.center){var k=secNorm(e.center);cnt[k]=(cnt[k]||0)+1;}});var ed=S.ui.secEd||{};
  return '<details class="scope-box sec-mgr"'+(S.ui.secOpen?' open':'')+'><summary>🗂️ Secciones ('+l.length+') · renombrar o eliminar</summary><p class="muted" style="font-size:13px;margin:6px 0">Una sección existe mientras tenga personas. Para <b>eliminarla</b>, se pasa su personal a otra sección; para <b>renombrarla</b>, se cambia el nombre a todas sus personas. Las secciones nuevas se crean al asignarlas a alguien con «➕ Otra sección».</p><table class="vac-table"><thead><tr><th>Sección</th><th>Personas</th><th></th></tr></thead><tbody>'+
   l.map(function(s){var k=secNorm(s),n=cnt[k]||0,e=ed.k===k?ed.m:'';
     var act=e==='ren'?'<span class="sec-inl"><input id="secnew" value="'+esc(s)+'"><button class="primary" data-act="secdo" data-k="'+esc(k)+'" data-m="ren">Guardar</button><button class="ghost" data-act="secx">Cancelar</button></span>':
       e==='del'?'<span class="sec-inl">Pasar sus '+n+' personas a: <select id="secdest"><option value="">— Sin sección —</option>'+l.filter(function(x){return secNorm(x)!==k;}).map(function(x){return '<option>'+esc(x)+'</option>';}).join('')+'</select><button class="danger" data-act="secdo" data-k="'+esc(k)+'" data-m="del">Eliminar sección</button><button class="ghost" data-act="secx">Cancelar</button></span>':
       '<button class="ghost" data-act="secren" data-k="'+esc(k)+'">✏️ Renombrar</button> <button class="ghost" data-act="secdel" data-k="'+esc(k)+'">🗑️ Eliminar</button>';
     return '<tr><td><b>'+esc(s)+'</b></td><td>'+n+'</td><td>'+act+'</td></tr>';}).join('')+'</tbody></table></details>';}
document.addEventListener('toggle',function(ev){if(ev.target&&ev.target.classList&&ev.target.classList.contains('sec-mgr'))S.ui.secOpen=ev.target.open;},true);
C.secren=function(b){S.ui.secOpen=true;S.ui.secEd={k:b.dataset.k,m:'ren'};stay();};
C.secdel=function(b){S.ui.secOpen=true;S.ui.secEd={k:b.dataset.k,m:'del'};stay();};
C.secx=function(){S.ui.secEd=null;stay();};
C.secdo=function(b){var k=b.dataset.k,m=b.dataset.m,to,old=(empSections().filter(function(x){return secNorm(x)===k;})[0])||k;
  if(m==='ren'){to=String((document.getElementById('secnew')||{}).value||'').trim();if(!to){flash('Escribe el nuevo nombre.','error');return;}}
  else{to=String((document.getElementById('secdest')||{}).value||'').trim();}
  var ppl=S.employees.filter(function(e){return secNorm(e.center)===k;});
  if(!confirm(m==='ren'?'¿Renombrar «'+old+'» a «'+to+'»? Se cambia a '+ppl.length+' personas.':'¿Eliminar la sección «'+old+'»? Sus '+ppl.length+' personas pasan a '+(to?'«'+to+'»':'«Sin sección»')+'.'))return;
  ppl.forEach(function(e){e.center=to;});S.ui.secEd=null;empChanged();
  scopesRename(old,to).then(function(n){if(n)flash('También actualizado en «Directores y encargados» ('+n+' persona'+(n===1?'':'s')+' con acceso a «'+old+'»).','success');stay();},function(x){flash('Sección cambiada, pero no se han podido actualizar los accesos de directores/encargados: '+(x.message||x),'error');stay();});
  flash(m==='ren'?'Sección renombrada: '+old+' → '+to+' ('+ppl.length+' personas).':'Sección «'+old+'» eliminada. '+ppl.length+' personas pasan a '+(to||'Sin sección')+'.','success');stay();};
function secSelect(cur){cur=String(cur||'').trim();var l=empSections(),has=!cur||l.some(function(s){return secNorm(s)===secNorm(cur);});
  return '<select name="center" class="sec-sel"><option value="">— Elige la sección —</option>'+l.map(function(s){return '<option'+(secNorm(s)===secNorm(cur)?' selected':'')+'>'+esc(s)+'</option>';}).join('')+(has?'':'<option selected>'+esc(cur)+'</option>')+'<option value="__otra">➕ Otra sección (escribirla)…</option></select>';}
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.classList||!t.classList.contains('sec-sel')||t.value!=='__otra')return;
  var i=document.createElement('input');i.name='center';i.placeholder='Nombre de la nueva sección';i.required=true;t.parentNode.replaceChild(i,t);i.focus();});
