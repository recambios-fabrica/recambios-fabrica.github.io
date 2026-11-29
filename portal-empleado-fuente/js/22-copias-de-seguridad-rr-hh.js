/* ===== 30) Copias de seguridad (RR. HH.) ===== */
function bkLoad(){S._bk={loading:true};rpc('p_backup_list',{}).then(function(r){S._bk={rows:r||[]};if(S.ui.view==='inicio')remoteRender();},function(e){S._bk={err:(e&&e.message)||'error'};if(S.ui.view==='inicio')remoteRender();});}
function bkCard(){if(role()!=='hr')return '';if(!S._bk)bkLoad();var b=S._bk||{},rows=b.rows||[],last=rows[0];
  function f(x){var d=new Date(x.at);return d.toLocaleDateString('es-ES')+' '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});}
  var st=b.loading?'<p class="muted">Cargando…</p>':b.err?'<p class="muted">Las copias de seguridad todavía no están activadas en el servidor.</p>':
    (last?'<p><b>Última copia:</b> '+esc(f(last))+' · '+esc(last.origen)+' · '+last.items+' registros, '+last.emp+' personas</p><p class="muted" style="font-size:13px">Se hace sola cada noche a las 02:30 y se guardan las 30 últimas ('+rows.length+' ahora). Las nóminas en PDF y los adjuntos no entran en esta copia.</p>':'<p class="muted">Todavía no hay ninguna copia.</p>');
  return '<section class="card bk-card"><div class="card-title-row"><h2>🛟 Copias de seguridad</h2></div>'+st+
    (b.err||b.loading?'':'<div class="bk-btns"><button data-act="bknow">Hacer una copia ahora</button>'+(last?' <button class="primary" data-act="bkdl" data-id="'+last.id+'">Descargar la última copia</button>':'')+'</div>'+
    (rows.length>1?'<details style="margin-top:10px"><summary>Ver todas las copias ('+rows.length+')</summary><table class="vac-table" style="margin-top:8px"><thead><tr><th>Fecha</th><th>Tipo</th><th>Registros</th><th></th></tr></thead><tbody>'+rows.map(function(x){return '<tr><td>'+esc(f(x))+'</td><td>'+esc(x.origen)+'</td><td>'+x.items+'</td><td><button class="ghost" style="margin:0;padding:4px 10px" data-act="bkdl" data-id="'+x.id+'">Descargar</button></td></tr>';}).join('')+'</tbody></table></details>':'')+
    '<p class="muted" style="font-size:12px;margin-top:8px">El archivo descargado contiene datos personales: guárdalo en un lugar seguro de la empresa. Cada descarga queda registrada.</p>')+'</section>';}
C.bknow=function(b){b.disabled=true;rpc('p_backup_now',{}).then(function(){flash('Copia de seguridad hecha.','success');bkLoad();stay();},function(e){b.disabled=false;flash('No se ha podido hacer la copia: '+((e&&e.message)||e),'error');stay();});};
C.bkdl=function(b){var id=+b.dataset.id;b.disabled=true;rpc('p_backup_get',{p_id:id}).then(function(r){b.disabled=false;
  var blob=new Blob([JSON.stringify(r)],{type:'application/json'}),a=document.createElement('a'),d=String(r.at||'').slice(0,10);
  a.href=URL.createObjectURL(blob);a.download='copia-portal-'+d+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);},
  function(e){b.disabled=false;flash('No se ha podido descargar: '+((e&&e.message)||e),'error');stay();});};
var _vInicio0=vInicio;vInicio=function(){var h=_vInicio0();return role()==='hr'?h+bkCard():h;};
VIEWS.inicio[0]=vInicio;

