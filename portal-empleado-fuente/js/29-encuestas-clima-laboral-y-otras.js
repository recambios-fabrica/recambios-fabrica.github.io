/* ===== 36) Encuestas (clima laboral y otras) ===== */
SHARED.push('surveys');
var SV_SCALE=['Totalmente en desacuerdo','En desacuerdo','Ni de acuerdo ni en desacuerdo','De acuerdo','Totalmente de acuerdo'];
var SV_COL=['#c0392b','#e8893a','#b9c0c8','#79b77a','#2f8a57'];
var SV_TYPES=[['scale','Escala del 1 al 5'],['yesno','Sí / No'],['choice','Elegir una opción'],['text','Respuesta escrita']];
var SV_TPL=[['scale','Me siento a gusto trabajando en la empresa.'],['scale','Tengo la información y los medios que necesito para hacer bien mi trabajo.'],
  ['scale','Mi encargado me trata con respeto y me escucha.'],['scale','Me siento seguro en mi puesto (seguridad y salud laboral).'],
  ['scale','La carga de trabajo es razonable.'],['scale','Mis turnos y horarios me permiten conciliar con mi vida personal.'],
  ['scale','La comunicación entre la empresa y la plantilla es buena.'],['scale','Hay buen compañerismo en mi sección.'],
  ['scale','Me siento valorado por el trabajo que hago.'],['scale','Recomendaría la empresa a un amigo como lugar para trabajar.'],
  ['text','¿Qué es lo que más te gusta de trabajar aquí?'],['text','¿Qué cambiarías para mejorar?']];
var svDone=null,svLoading=false,svCounts=null;
function svLoad(force){if(svLoading||(svDone&&!force))return;svLoading=true;
  rpc('p_survey_mine').then(function(r){svDone=(r||[]).map(Number);svLoading=false;render(false);},function(){svDone=[];svLoading=false;});}
function svAnswered(id){return (svDone||[]).indexOf(+id)>=0;}
function svOpen(s){return s&&s.active!==0&&!(s.deadline&&s.deadline<isoD(today()));}
function svMine(){return (S.surveys||[]).filter(function(s){return sdIsMine(s)||svAnswered(s.id);}).sort(function(a,b){return String(b.created).localeCompare(String(a.created));});}
function svPendingCount(){var r=role();if(r!=='employee'&&r!=='committee')return 0;if(svDone===null){svLoad();return 0;}return svMine().filter(function(s){return svOpen(s)&&sdIsMine(s)&&!svAnswered(s.id);}).length;}
function svNum(x){return (Math.round(x*10)/10).toFixed(1).replace('.',',');}
/* --- vista del trabajador --- */
function svQHtml(s,q){var nm='q_'+q.id;
  if(q.t==='scale')return '<div class="sv-scale">'+SV_SCALE.map(function(l,i){return '<label class="sv-opt sv-o'+(i+1)+'"><input type="radio" name="'+nm+'" value="'+(i+1)+'" required><b>'+(i+1)+'</b><small>'+l+'</small></label>';}).join('')+'</div>';
  if(q.t==='yesno')return '<div class="sv-row">'+['Sí','No'].map(function(o){return '<label class="sv-opt"><input type="radio" name="'+nm+'" value="'+o+'" required><b>'+o+'</b></label>';}).join('')+'</div>';
  if(q.t==='choice')return '<div class="sv-col">'+(q.opts||[]).map(function(o){return '<label class="sv-opt sv-wide"><input type="radio" name="'+nm+'" value="'+esc(o)+'" required><span>'+esc(o)+'</span></label>';}).join('')+'</div>';
  return '<textarea name="'+nm+'" rows="3" maxlength="1000" placeholder="Opcional"></textarea>';}
function svWorkerView(){var u=me(),list=svMine();
  var h='<div class="card-title-row"><div><h1>Encuestas</h1><p class="muted">Tu opinión ayuda a mejorar la empresa. Solo te llevará unos minutos.</p></div></div>';
  if(svDone===null){svLoad();return h+'<section class="card"><p class="muted">Cargando…</p></section>';}
  var pend=list.filter(function(s){return svOpen(s)&&sdIsMine(s)&&!svAnswered(s.id);}),done=list.filter(function(s){return svAnswered(s.id);});
  if(!pend.length)h+='<section class="card"><p>✅ No tienes encuestas pendientes.</p></section>';
  pend.forEach(function(s){var anon=s.anon!==0;
    h+='<section class="card sv-card" id="sv-'+s.id+'"><span class="medical-badge">📊 ENCUESTA</span><h2>'+esc(s.title)+'</h2>'+(s.deadline?'<p class="muted">Puedes responder hasta el '+fDMY(s.deadline)+'.</p>':'')+
      (s.desc?'<p class="sd-desc">'+esc(s.desc).replace(/\n/g,'<br>')+'</p>':'')+
      (anon?'<div class="sv-anon">🔒 <div><b>Encuesta anónima.</b> Nadie puede ver qué has respondido tú. RR. HH. solo ve resultados de grupos de 5 personas o más, y los comentarios escritos salen sin sección. No escribas tu nombre ni datos que te identifiquen.</div></div>':'<div class="sv-anon sv-noanon">👤 <div><b>Esta encuesta no es anónima.</b> RR. HH. verá tu nombre junto a tus respuestas.</div></div>')+
      '<form data-a="svanswer" data-id="'+s.id+'">'+(s.qs||[]).map(function(q,i){return '<div class="sv-q"><p class="sv-qt"><span>'+(i+1)+'</span><b>'+esc(q.text)+(q.t==='text'?' <small class="muted">(opcional)</small>':'')+'</b></p>'+svQHtml(s,q)+'</div>';}).join('')+
      '<button class="primary">Enviar respuestas</button><p class="muted" style="font-size:12px">Solo se puede responder una vez.</p></form></section>';});
  if(done.length)h+='<section class="card"><h2>Ya respondidas</h2>'+done.map(function(s){return '<div class="row wrap"><div><b>'+esc(s.title)+'</b><p class="muted">✅ Gracias por participar</p></div></div>';}).join('')+'</section>';
  return h;}
A.svanswer=function(f,form){var sid=+form.dataset.id,s=byId(S.surveys,sid);if(!s){flash('Esa encuesta ya no existe.','error');return stay();}
  var ans={},miss=null;(s.qs||[]).forEach(function(q,i){var nm='q_'+q.id,v;
    if(q.t==='text'){v=(form.querySelector('[name="'+nm+'"]')||{}).value||'';if(v.trim())ans[q.id]=v.trim();return;}
    var c=form.querySelector('[name="'+nm+'"]:checked');if(!c){if(miss===null)miss=i+1;return;}ans[q.id]=q.t==='scale'?+c.value:c.value;});
  if(miss!==null){flash('Te falta responder la pregunta '+miss+'.','error');return stay('sv-'+sid);}
  var b=form.querySelector('button.primary');if(b){b.disabled=true;b.textContent='Enviando…';}
  rpc('p_survey_answer',{p_sid:sid,p_ans:ans}).then(function(){(svDone=svDone||[]).push(sid);flash('¡Gracias! Tus respuestas se han enviado.','success');stay();},
    function(e){if(b){b.disabled=false;b.textContent='Enviar respuestas';}var m=(e&&e.message)||String(e);if(/Ya habías/.test(m)){(svDone=svDone||[]).push(sid);}flash('No se ha podido enviar: '+m,'error');stay();});};
/* --- vista de RR. HH. --- */
function svDraft(){if(!S.ui.svDraft)S.ui.svDraft={title:'Encuesta de clima laboral '+new Date().getFullYear(),desc:'Queremos saber cómo te sientes en la empresa para mejorar. Es anónima y solo te llevará 5 minutos.',anon:1,deadline:'',
  qs:SV_TPL.map(function(x,i){return {id:'q'+(i+1),t:x[0],text:x[1],opts:[]};})};return S.ui.svDraft;}
function svSyncDraft(){var f=document.querySelector('form[data-a=svcreate]');if(!f||!S.ui.svDraft)return;var d=S.ui.svDraft;
  d.title=f.title.value;d.desc=f.desc.value;d.deadline=f.deadline.value;d.anon=f.anon.checked?1:0;
  d.qs.forEach(function(q){var r=f.querySelector('[data-q="'+q.id+'"]');if(!r)return;q.text=r.querySelector('[name=qtext]').value;q.t=r.querySelector('[name=qtype]').value;
    var o=r.querySelector('[name=qopts]');if(o)q.opts=o.value.split('\n').map(function(x){return x.trim();}).filter(Boolean);});}
function svBuilder(){var d=svDraft(),aud=S.ui.sdAud2||'all',secs=empSections();
  return '<form data-a="svcreate" class="sd-form">'+
    '<label>Título</label><input name="title" required maxlength="120" value="'+esc(d.title)+'">'+
    '<label>Explicación para la plantilla</label><textarea name="desc" rows="2" maxlength="1500">'+esc(d.desc)+'</textarea>'+
    '<label class="check"><input type="checkbox" name="anon"'+(d.anon?' checked':'')+'> <span><b>Anónima</b> (recomendado). RR. HH. no puede saber quién ha respondido qué.</span></label>'+
    '<label>Para quién</label><div class="sd-aud">'+[['all','Toda la plantilla'],['secs','Unas secciones'],['people','Personas concretas']].map(function(o){return '<label class="medical-choice"><input type="radio" name="aud" value="'+o[0]+'" data-chg="svaud"'+(aud===o[0]?' checked':'')+'> <span>'+o[1]+'</span></label>';}).join('')+'</div>'+
    (aud==='secs'?'<div class="sd-secs">'+secs.map(function(s){return '<label class="nt-chk"><input type="checkbox" name="sec" value="'+esc(s)+'"> '+esc(s)+'</label>';}).join('')+'</div>':'')+
    (aud==='people'?'<label>Números de empleado (separados por comas o espacios)</label><textarea name="nos" rows="2" placeholder="04821, 3596, 1815"></textarea>':'')+
    '<label>Fecha límite (opcional)</label><input type="date" name="deadline" value="'+esc(d.deadline)+'">'+
    '<h3 class="sv-h3">Preguntas</h3><div class="sv-qs">'+d.qs.map(function(q,i){return '<div class="sv-qe" data-q="'+q.id+'"><span class="sv-qn">'+(i+1)+'</span><div class="sv-qf">'+
      '<input name="qtext" maxlength="300" value="'+esc(q.text)+'" placeholder="Escribe la pregunta"><div class="sv-qbar"><select name="qtype" data-chg="svtype">'+SV_TYPES.map(function(t){return '<option value="'+t[0]+'"'+(q.t===t[0]?' selected':'')+'>'+t[1]+'</option>';}).join('')+'</select>'+
      '<button type="button" class="ghost" data-act="svqup" data-id="'+q.id+'" title="Subir">↑</button><button type="button" class="ghost" data-act="svqdel" data-id="'+q.id+'" title="Quitar">✕</button></div>'+
      (q.t==='choice'?'<textarea name="qopts" rows="3" placeholder="Una opción por línea">'+esc((q.opts||[]).join('\n'))+'</textarea>':'')+'</div></div>';}).join('')+'</div>'+
    '<div class="bk-btns"><button type="button" data-act="svqadd">➕ Añadir pregunta</button><button type="button" class="ghost" data-act="svtpl">↺ Volver a la plantilla de clima laboral</button></div>'+
    '<button class="primary">Publicar encuesta</button><p class="muted" style="font-size:12px">Cuando alguien responda ya no se podrán cambiar las preguntas. A cada persona le llega un aviso al móvil o al correo si los tiene activados.</p></form>';}
C.svnew=function(){S.ui.svNew=!S.ui.svNew;stay();};
C.svqadd=function(){svSyncDraft();var d=svDraft(),n=1;d.qs.forEach(function(q){n=Math.max(n,+String(q.id).slice(1)+1||n);});d.qs.push({id:'q'+n,t:'scale',text:'',opts:[]});stay();};
C.svqdel=function(b){svSyncDraft();var d=svDraft();if(d.qs.length<2){flash('La encuesta necesita al menos una pregunta.','error');return stay();}d.qs=d.qs.filter(function(q){return q.id!==b.dataset.id;});stay();};
C.svqup=function(b){svSyncDraft();var d=svDraft(),i=d.qs.map(function(q){return q.id;}).indexOf(b.dataset.id);if(i>0){var t=d.qs[i-1];d.qs[i-1]=d.qs[i];d.qs[i]=t;}stay();};
C.svtpl=function(){if(!confirm('¿Volver a la plantilla de clima laboral? Se pierden los cambios en las preguntas.'))return;S.ui.svDraft=null;stay();};
document.addEventListener('change',function(e){var t=e.target,c=t&&t.getAttribute&&t.getAttribute('data-chg');if(c!=='svaud'&&c!=='svtype')return;svSyncDraft();if(c==='svaud')S.ui.sdAud2=t.value;stay();});
A.svcreate=function(f,form){svSyncDraft();var d=svDraft(),aud=f.aud||'all';
  var secs=[].slice.call(form.querySelectorAll('[name=sec]:checked')).map(function(x){return x.value;}),nos=String(f.nos||'').split(/[\s,;]+/).map(function(x){return x.trim();}).filter(Boolean);
  if(!d.title.trim()){flash('Escribe el título de la encuesta.','error');return stay();}
  var qs=d.qs.filter(function(q){return String(q.text||'').trim();});
  if(!qs.length){flash('Escribe al menos una pregunta.','error');return stay();}
  var bad=qs.filter(function(q){return q.t==='choice'&&(q.opts||[]).length<2;})[0];if(bad){flash('La pregunta «'+bad.text+'» necesita al menos dos opciones (una por línea).','error');return stay();}
  if(aud==='secs'&&!secs.length){flash('Marca al menos una sección.','error');return stay();}
  if(aud==='people'&&!nos.length){flash('Escribe al menos un número de empleado.','error');return stay();}
  var s={id:nextId(),title:d.title.trim(),desc:String(d.desc||'').trim(),anon:d.anon?1:0,aud:aud,secs:aud==='secs'?secs:[],nos:aud==='people'?nos:[],deadline:d.deadline||'',created:nowStr(),by:me().name,active:1,
    qs:qs.map(function(q){return {id:q.id,t:q.t,text:q.text.trim(),opts:q.t==='choice'?q.opts:[]};})};
  var n=sdTargets(s).length;if(!n){flash('Con esa selección no hay nadie a quien enviarla.','error');return stay();}
  if(s.anon&&n<5&&!confirm('Solo va a '+n+' persona'+(n===1?'':'s')+'. Al ser anónima, no podrás ver resultados hasta que respondan al menos 5. ¿Publicar igualmente?'))return;
  S.surveys.push(s);S.ui.svNew=false;S.ui.svDraft=null;S.ui.sdAud2='all';S.ui.svOpen=s.id;svCounts=null;
  flash('Encuesta enviada a '+n+' personas.','success');stay();};
C.svopen=function(b){var id=+b.dataset.id;S.ui.svOpen=+S.ui.svOpen===id?null:id;if(S.ui.svOpen)svFetch(id);stay();};
C.svrefresh=function(b){svCounts=null;svFetch(+b.dataset.id,true);};
C.svremind=function(b){b.disabled=true;rpc('p_survey_remind',{p_sid:+b.dataset.id}).then(function(n){flash('Recordatorio enviado a '+(n||0)+' personas que aún no han respondido.','success');stay();},function(e){b.disabled=false;flash('No se ha podido enviar: '+((e&&e.message)||e),'error');stay();});};
C.svclose=function(b){var s=byId(S.surveys,+b.dataset.id);if(!s)return;if(!confirm('¿Cerrar «'+s.title+'»? Ya no se podrá responder, pero se guardan los resultados.'))return;s.active=0;flash('Encuesta cerrada.','success');stay();};
function svFetch(id,force){var R=S.ui.svRes||(S.ui.svRes={});if(R[id]&&!force&&!R[id].err)return;R[id]={loading:true};
  rpc('p_survey_results',{p_sid:id}).then(function(r){R[id]=r||{n:0};stay();},function(e){R[id]={err:(e&&e.message)||String(e)};stay();});}
function svLoadCounts(){if(svCounts)return;svCounts={};rpc('p_survey_counts').then(function(r){svCounts=r||{};stay();},function(){});}
function svAgg(s,rows){var out={};(s.qs||[]).forEach(function(q){var a={q:q,n:0,sum:0,dist:{}};rows.forEach(function(r){var v=r.ans&&r.ans[q.id];if(v===undefined||v===null||v==='')return;a.n++;if(q.t==='scale')a.sum+=+v;a.dist[v]=(a.dist[v]||0)+1;});out[q.id]=a;});return out;}
function svFav(a){return a.n?Math.round(((a.dist[4]||0)+(a.dist[5]||0))/a.n*100):0;}
function svHeat(v){if(v==null)return '';var t=Math.max(0,Math.min(1,(v-1)/4)),c=t<.5?[192+(232-192)*t*2,57+(184-57)*t*2,43+(80-43)*t*2]:[232-(232-47)*(t-.5)*2,184-(184-138)*(t-.5)*2,80+(87-80)*(t-.5)*2];return 'background:rgba('+c.map(Math.round).join(',')+',.85);color:#fff';}
function svResults(s){var R=(S.ui.svRes||{})[s.id];if(!R||R.loading)return '<p class="muted">Cargando resultados…</p>';if(R.err)return '<p class="error-text">No se han podido cargar: '+esc(R.err)+'</p>';
  if(R.few)return '<div class="sv-anon">🔒 <div>Hay <b>'+R.n+'</b> respuesta'+(R.n===1?'':'s')+'. Para proteger el anonimato, los resultados se ven cuando hayan respondido al menos <b>5 personas</b>.</div></div>';
  if(!R.n)return '<p class="muted">Todavía no ha respondido nadie.</p>';
  var rows=R.rows||[],agg=svAgg(s,rows),scales=(s.qs||[]).filter(function(q){return q.t==='scale';}),h='';
  if(scales.length){var tot=0,cnt=0,fav=0;scales.forEach(function(q){var a=agg[q.id];tot+=a.sum;cnt+=a.n;fav+=(a.dist[4]||0)+(a.dist[5]||0);});
    h+='<div class="sv-kpis"><div><small>Nota media</small><b>'+(cnt?svNum(tot/cnt):'–')+'<i>/5</i></b></div><div><small>Respuestas favorables</small><b>'+(cnt?Math.round(fav/cnt*100):0)+'<i>%</i></b></div><div><small>Respuestas</small><b>'+R.n+'</b></div></div>';}
  h+='<div class="sv-res">'+(s.qs||[]).map(function(q,i){var a=agg[q.id],b='<div class="sv-rq"><p class="sv-qt"><span>'+(i+1)+'</span>'+esc(q.text)+'</p>';
    if(q.t==='scale'){b+='<div class="sv-stack">'+[1,2,3,4,5].map(function(k){var p=a.n?(a.dist[k]||0)/a.n*100:0;return p?'<i style="width:'+p+'%;background:'+SV_COL[k-1]+'" title="'+k+' · '+SV_SCALE[k-1]+': '+(a.dist[k]||0)+'">'+(p>=8?Math.round(p)+'%':'')+'</i>':'';}).join('')+'</div>'+
      '<p class="muted sv-meta">'+svFav(a)+'% de acuerdo · '+a.n+' respuestas · Media <b>'+(a.n?svNum(a.sum/a.n):'–')+'</b></p>';}
    else if(q.t==='text'){var tx=R.anon?(R.texts||[]).filter(function(t){return t.q===q.id;}).map(function(t){return {v:t.v};}):rows.filter(function(r){return r.ans&&r.ans[q.id];}).map(function(r){var e=byId(S.employees,r.eid);return {v:r.ans[q.id],who:e?e.name:''};});
      b+=tx.length?'<div class="sv-texts">'+tx.map(function(t){return '<blockquote>'+esc(t.v)+(t.who?'<small>— '+esc(t.who)+'</small>':'')+'</blockquote>';}).join('')+'</div>':'<p class="muted">Sin comentarios.</p>';}
    else{var opts=q.t==='yesno'?['Sí','No']:(q.opts||[]);b+=opts.map(function(o){var c=a.dist[o]||0,p=a.n?Math.round(c/a.n*100):0;return '<div class="sv-bar"><span>'+esc(o)+'</span><span class="rp-bar"><i style="width:'+p+'%;background:#2f7de1"></i></span><b>'+p+'%</b><small>'+c+'</small></div>';}).join('');}
    return b+'</div>';}).join('')+'</div>';
  if(scales.length){var secs={};rows.forEach(function(r){(secs[r.sec]=secs[r.sec]||[]).push(r);});var names=Object.keys(secs).sort(function(a,b){return a==='Otras secciones'?1:b==='Otras secciones'?-1:a.localeCompare(b);});
    if(names.length>1){h+='<h3 class="sv-h3">Por sección</h3><p class="muted" style="font-size:12px">Nota media de cada pregunta (1 = muy mal, 5 = muy bien).'+(R.anon?' Las secciones con menos de 5 respuestas se juntan en «Otras secciones».':'')+'</p><div class="sv-heatwrap"><table class="sv-heat"><thead><tr><th>Sección</th><th>Resp.</th>'+scales.map(function(q,i){return '<th title="'+esc(q.text)+'">P'+((s.qs||[]).indexOf(q)+1)+'</th>';}).join('')+'<th>Media</th></tr></thead><tbody>'+
      names.concat(['__t']).map(function(nm){var rr=nm==='__t'?rows:secs[nm],ag=svAgg(s,rr),T=0,N=0;
        return '<tr'+(nm==='__t'?' class="sv-tot"':'')+'><td>'+(nm==='__t'?'Total':esc(nm))+'</td><td>'+rr.length+'</td>'+scales.map(function(q){var a=ag[q.id],v=a.n?a.sum/a.n:null;T+=a.sum;N+=a.n;return '<td style="'+svHeat(v)+'">'+(v==null?'–':svNum(v))+'</td>';}).join('')+'<td style="'+svHeat(N?T/N:null)+'"><b>'+(N?svNum(T/N):'–')+'</b></td></tr>';}).join('')+'</tbody></table></div>';}}
  return h;}
function svHrView(){var list=(S.surveys||[]).slice().sort(function(a,b){return String(b.created).localeCompare(String(a.created));}),open=S.ui.svOpen;svLoadCounts();
  if(open&&!(S.ui.svRes||{})[open])svFetch(open);
  var h='<div class="card-title-row"><div><h1>Encuestas</h1><p class="muted">Pregunta a la plantilla cómo se siente y mira los resultados por sección.</p></div></div>'+
    '<section class="card"><details'+(S.ui.svNew?' open':'')+'><summary data-act="svnew"><b>➕ Crear una encuesta</b> <small class="muted">— viene preparada la de clima laboral; puedes cambiarla</small></summary>'+(S.ui.svNew?svBuilder():'')+'</details></section>';
  if(!list.length)return h+'<section class="card"><p class="muted">Todavía no has enviado ninguna encuesta.</p></section>';
  return h+list.map(function(s){var t=sdTargets(s).length,n=+((svCounts||{})[s.id]||0),pc=t?Math.min(100,Math.round(n/t*100)):0,isOpen=+open===+s.id;
    var b='<section class="card sd-hr'+(s.active===0?' sd-closed':'')+'"><button class="sd-head" data-act="svopen" data-id="'+s.id+'"><div><b>'+esc(s.title)+'</b> '+(s.anon!==0?'<span class="chip">🔒 Anónima</span>':'<span class="chip">👤 Con nombre</span>')+(s.active===0?' <span class="chip chip-no">Cerrada</span>':(s.deadline&&s.deadline<isoD(today())?' <span class="chip chip-no">Plazo terminado</span>':''))+
      '<p class="muted">'+esc(sdAud(s))+' · '+(s.qs||[]).length+' preguntas · enviada el '+esc(fDMY(String(s.created||'').slice(0,10)))+(s.deadline?' · hasta '+esc(fDMY(s.deadline)):'')+'</p></div><div class="sd-prog"><span class="rp-bar"><i style="width:'+pc+'%;background:#2f7de1"></i></span><b>'+n+' de '+t+'</b></div></button>';
    if(isOpen)b+='<div class="sd-body"><div class="bk-btns">'+(svOpen(s)&&n<t?'<button data-act="svremind" data-id="'+s.id+'">🔔 Recordar a quien no ha respondido</button>':'')+'<button data-act="svrefresh" data-id="'+s.id+'">↻ Actualizar</button><button class="primary" data-act="svxls" data-id="'+s.id+'">⬇ Descargar Excel</button>'+(s.active!==0?'<button class="ghost" data-act="svclose" data-id="'+s.id+'">Cerrar encuesta</button>':'')+'</div>'+svResults(s)+'</div>';
    return b+'</section>';}).join('');}
C.svxls=function(b){var s=byId(S.surveys,+b.dataset.id),R=(S.ui.svRes||{})[+b.dataset.id];if(!s)return;
  if(!R||!R.n||R.few||R.err){flash('Todavía no hay resultados que descargar.','error');return stay();}
  if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var rows=R.rows||[],agg=svAgg(s,rows),wb=XLSX.utils.book_new();
  var res=(s.qs||[]).filter(function(q){return q.t!=='text';}).map(function(q){var a=agg[q.id],o={'Nº':(s.qs.indexOf(q)+1),'Pregunta':q.text,'Respuestas':a.n};
    if(q.t==='scale'){o['Media (1-5)']=a.n?Math.round(a.sum/a.n*100)/100:'';o['% de acuerdo']=svFav(a);[1,2,3,4,5].forEach(function(k){o[k+' · '+SV_SCALE[k-1]]=a.dist[k]||0;});}
    else{(q.t==='yesno'?['Sí','No']:q.opts).forEach(function(x){o[x]=a.dist[x]||0;});}return o;});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(res),'Resumen');
  var scales=(s.qs||[]).filter(function(q){return q.t==='scale';});
  if(scales.length){var secs={};rows.forEach(function(r){(secs[r.sec]=secs[r.sec]||[]).push(r);});
    var ps=Object.keys(secs).sort().map(function(nm){var ag=svAgg(s,secs[nm]),o={'Sección':nm,'Respuestas':secs[nm].length};scales.forEach(function(q){var a=ag[q.id];o['P'+(s.qs.indexOf(q)+1)]=a.n?Math.round(a.sum/a.n*100)/100:'';});return o;});
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(ps),'Por sección');}
  var tq={};(s.qs||[]).forEach(function(q,i){tq[q.id]=i+1;});
  var tx=R.anon?(R.texts||[]).map(function(t){return {'Nº':tq[t.q],'Pregunta':((s.qs||[]).filter(function(q){return q.id===t.q;})[0]||{}).text||'','Comentario':t.v};}):[];
  if(R.anon&&tx.length)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(tx),'Comentarios');
  if(!R.anon)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows.map(function(r){var e=byId(S.employees,r.eid)||{},o={'Nº':e.no||'','Nombre':e.name||'','Sección':r.sec};(s.qs||[]).forEach(function(q,i){o['P'+(i+1)]=r.ans[q.id]!=null?r.ans[q.id]:'';});return o;})),'Respuestas');
  XLSX.writeFile(wb,'encuesta-'+s.title.replace(/[^\wÀ-ÿ -]/g,'').slice(0,40).trim().replace(/\s+/g,'-')+'.xlsx');};
function vEncuestas(){return role()==='hr'?svHrView():svWorkerView();}
VIEWS.encuestas=[vEncuestas,['employee','hr','committee']];
NAV_IC.encuestas='<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>';
var _layoutSv=layout;layout=function(c){var h=_layoutSv(c),r=role();if(r!=='hr'&&r!=='employee'&&r!=='committee')return h;
  var n=svPendingCount(),link='<a href="#" data-go="encuestas"'+(n?' class="nav-alert"':'')+'>'+navIc('encuestas')+'Encuestas'+(n?' <span class="badge-red">'+n+'</span>':'')+'</a>';
  h=h.replace(/(<a href="#" data-go="misdatos"[^>]*>)/g,link+'$1');
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);if(f>=0&&g>f)h=h.slice(0,f)+h.slice(f,g).split(link).join('')+h.slice(g);
  return h;};
var _vInicioSv=vInicio;vInicio=function(){var h=_vInicioSv(),n=svPendingCount();if(!n)return h;var s=svMine().filter(function(x){return svOpen(x)&&sdIsMine(x)&&!svAnswered(x.id);})[0];
  var al='<a class="medical-alert sv-alert" href="#" data-go="encuestas"><span>📊</span><div><b>Tienes '+n+' encuesta'+(n===1?'':'s')+' por responder</b><small>'+esc(s.title)+(s.deadline?' · hasta el '+fDMY(s.deadline):'')+'</small></div><em>Responder →</em></a>';
  var k=h.indexOf('<section class="employee-job-card');return k>=0?h.slice(0,k)+al+h.slice(k):al+h;};
VIEWS.inicio[0]=vInicio;
/* los botones «Ir al portal de…» siempre al final del menú */
function navSwitchLast(h,open,close){var a=h.indexOf(open);if(a<0)return h;var b=h.indexOf(close,a);if(b<0)return h;
  var seg=h.slice(a,b),sw=[];seg=seg.replace(/<a [^>]*class="nav-switch"[^>]*>[\s\S]*?<\/a>/g,function(m){sw.push(m);return '';});
  return sw.length?h.slice(0,a)+seg+sw.join('')+h.slice(b):h;}
var _layoutSw=layout;layout=function(c){var h=_layoutSw(c);h=navSwitchLast(h,'<nav>','</nav>');h=navSwitchLast(h,'<details class="mobile-more">','</details>');return h;};

