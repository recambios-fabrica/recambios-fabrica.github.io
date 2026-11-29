/* ===== 24) Ausencias: adjuntar fotos o PDF (justificante médico, citación…) al pedirla o después ===== */
function lvFileInput(nm){return '<label class="tf-pick lv-pick" title="Adjuntar fotos o PDF">📎 <span>Adjuntar foto / PDF del justificante</span><input type="file" name="'+(nm||'lvfiles')+'" accept="image/*,application/pdf" multiple hidden></label><span class="tf-names muted"></span>';}
function lvFiles(l){return Array.isArray(l.files)&&l.files.length?tFiles(l):'';}
function lvAddBtn(l){if(l.kind==='Vacaciones'&&!(Array.isArray(l.files)&&l.files.length))return '';return '<label class="tf-pick lv-add" title="Añadir fotos o PDF a esta ausencia">📎 <span>'+(Array.isArray(l.files)&&l.files.length?'Añadir más':'Añadir justificante')+'</span><input type="file" class="lv-addf" data-id="'+l.id+'" accept="image/*,application/pdf" multiple hidden></label>';}
A.leave=function(f,form){
  if(!f.kind||!f.start_date||!f.end_date||f.end_date<f.start_date){flash('Revisa el tipo y las fechas.','error');return stay();}
  var u=me(),inp=form&&form.querySelector('input[name=lvfiles]'),files=inp?inp.files:[],btn=form&&form.querySelector('button.primary');
  if(btn){btn.disabled=true;btn.textContent='Enviando…';}
  tUpload(String(u.id),files).then(function(att){
    S.leaves.push(Object.assign({id:nextId(),eid:u.id,kind:f.kind,start:f.start_date,end:f.end_date,comment:f.comment.trim(),status:'Pendiente',created:nowStr()},att.length?{files:att}:{}));
    flash('Solicitud enviada a RR. HH.'+(att.length?' Con '+att.length+' adjunto'+(att.length>1?'s':'')+'.':''),'success');stay();
  },function(e){if(btn){btn.disabled=false;btn.textContent='Enviar solicitud';}flash('No se ha podido subir el adjunto: '+(e.message||e),'error');});
};
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.classList||!t.classList.contains('lv-addf')||!t.files.length)return;
  var l=byId(S.leaves,+t.dataset.id);if(!l)return;var fs=[].slice.call(t.files),lab=t.closest('label');if(lab)lab.classList.add('busy');
  var owner=String(l.eid);flash('Subiendo…','success');
  tUpload(owner,fs).then(function(att){l.files=(Array.isArray(l.files)?l.files:[]).concat(att);l.filesAt=nowStr();flash(att.length+' adjunto'+(att.length>1?'s':'')+' añadido'+(att.length>1?'s':'')+'.','success');stay();},
    function(e){if(lab)lab.classList.remove('busy');flash('No se ha podido subir: '+(e.message||e),'error');stay();});});
document.addEventListener('change',function(e){var t=e.target;if(!t||t.name!=='lvfiles')return;var sp=t.closest('form')&&t.closest('form').querySelector('.tf-names');
  if(sp)sp.textContent=[].map.call(t.files,function(f){return f.name;}).join(', ');});

/* ===== 25) Un cambio en la ficha del empleado se aplica en todo el portal =====
   Casi todo se calcula al momento a partir de la ficha (Presencia, calendario, turnos, ausencias, sábados, buscadores).
   Lo que se guarda aparte y aquí se mantiene al día: nombres del organigrama, accesos de directores/encargados por sección
   y los datos ya cargados en pantalla. */
function empChanged(){S._abs=null;S._absP=null;S._absM=null;S._absR=null;}
function orgRename(oldN,newN){oldN=String(oldN||'').trim();newN=String(newN||'').trim();if(!oldN||!newN||oldN===newN||!(S.org&&S.org.length))return 0;var n=0,k=nTok(oldN).join(' ');
  S.org.forEach(function(o){var parts=String(o.name||'').split(/\s*[;\n]\s*/);var ch=false;parts=parts.map(function(p){if(p&&nTok(p).join(' ')===k){ch=true;return newN;}return p;});if(ch){o.name=parts.join('; ');n++;}});return n;}
/* renombrar o eliminar una sección: también en los accesos de directores y encargados */
function scopesRename(oldS,newS){var ko=secNorm(oldS),jobs=[];
  S.employees.forEach(function(e){var sup=(e.supSecs||[]).slice(),dir=(e.dirSecs||[]).slice(),ch=false;
    function fix(a){var out=[];a.forEach(function(x){if(secNorm(x)===ko){ch=true;if(newS&&out.map(secNorm).indexOf(secNorm(newS))<0)out.push(newS);}else if(out.map(secNorm).indexOf(secNorm(x))<0)out.push(x);});return out;}
    sup=fix(sup);dir=fix(dir);if(ch)jobs.push({e:e,sup:sup,dir:dir});});
  if(!jobs.length)return Promise.resolve(0);
  return jobs.reduce(function(p,j){return p.then(function(){return rpc('p_set_scopes',{p_target:j.e.id,p_sup:j.sup,p_dir:j.dir});});},Promise.resolve())
    .then(function(){return fullLoad();}).then(function(){return jobs.length;});}
A.empdata=function(f,form){var e=byId(S.employees,+form.dataset.id);if(!e)return stay();
  var nm=String(f.ename==null?e.name:f.ename).trim().replace(/\s+/g,' '),cat=String(f.category||'').trim(),cen=String(f.center||'').trim();
  if(!nm){flash('El nombre no puede quedar vacío.','error');return stay();}
  var msg=[],oldN=e.name,oldC=e.center;
  if(nm!==oldN){e.name=nm;var o=orgRename(oldN,nm);msg.push('nombre'+(o?' (también en el organigrama)':''));}
  if(cat!==(e.category||'')){e.category=cat;msg.push('categoría');}
  if(String(cen||'').trim()!==String(oldC||'').trim()){e.center=cen;msg.push('sección: '+(oldC||'—')+' → '+(cen||'—'));}
  empChanged();
  flash(msg.length?'Guardado ('+msg.join(', ')+'). Ya sale así en Presencia, turnos, ausencias, sábados y en lo que ve su encargado y su director.':'No había cambios.','success');stay();};

document.addEventListener('click',function(e){var d=document.querySelector('.mobile-more[open]');if(!d)return;if(!d.contains(e.target)||e.target.closest('.mobile-more-panel a'))d.removeAttribute('open');},true);
