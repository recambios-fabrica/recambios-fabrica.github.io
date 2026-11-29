/* ===== 22) Tickets a RR. HH.: fotos y PDF adjuntos + categoría «Cambio de domiciliación bancaria» ===== */
var TFILE_MAX=4; /* adjuntos por mensaje */
function tFileInput(){return '<label class="tf-pick" title="Adjuntar fotos o PDF">📎 <span>Adjuntar foto / PDF</span><input type="file" name="tfiles" accept="image/*,application/pdf" multiple hidden></label><span class="tf-names muted"></span>';}
function tFiles(m){var fs=Array.isArray(m.files)?m.files:[];if(!fs.length)return '';
  return '<div class="bub-files">'+fs.map(function(f){var u='/_blob/'+f.path;
    return /^image\//.test(f.type||'')?'<a href="#" data-act="tfile" data-path="'+esc(f.path)+'" data-name="'+esc(f.name||'foto.jpg')+'" data-type="'+esc(f.type||'image/jpeg')+'" title="Abrir la foto"><img class="bub-img" '+imgAttr(u)+' alt="'+esc(f.name||'foto')+'"></a>'
      :'<a href="#" class="bub-pdf" data-act="tfile" data-path="'+esc(f.path)+'" data-name="'+esc(f.name||'documento.pdf')+'" data-type="'+esc(f.type||'application/pdf')+'">📄 '+esc(f.name||'documento.pdf')+'</a>';}).join('')+'</div>';}
C.tfile=function(b){var w=window.open('','_blank');
  storageGet(b.dataset.path).then(function(blob){var u=URL.createObjectURL(new Blob([blob],{type:b.dataset.type||blob.type}));
    if(w)w.location.href=u;else{var a=document.createElement('a');a.href=u;a.download=b.dataset.name||'adjunto';document.body.appendChild(a);a.click();a.remove();}
    setTimeout(function(){URL.revokeObjectURL(u);},120000);},
  function(){if(w)w.close();flash('No se ha podido abrir el adjunto.','error');stay();});};
/* las fotos del móvil se reducen (máx. 1800 px) para que suban rápido; los PDF van tal cual */
function tShrink(file){return new Promise(function(res){
  if(!/^image\/(jpeg|png|webp|heic|heif)/i.test(file.type)||file.size<700*1024)return res(file);
  var img=new Image(),u=URL.createObjectURL(file);
  img.onload=function(){var k=Math.min(1,1800/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){res(b?new File([b],file.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):file);},'image/jpeg',0.85);};
  img.onerror=function(){URL.revokeObjectURL(u);res(file);};img.src=u;});}
function tUpload(folder,files){files=[].slice.call(files||[]);
  if(files.length>TFILE_MAX)return Promise.reject(new Error('Como máximo '+TFILE_MAX+' adjuntos por mensaje.'));
  for(var i=0;i<files.length;i++){var f=files[i];if(!/^image\//.test(f.type)&&!/\.pdf$/i.test(f.name))return Promise.reject(new Error('Solo se pueden adjuntar fotos o PDF.'));if(f.size>20*1024*1024)return Promise.reject(new Error('«'+f.name+'» es demasiado grande (máx. 20 MB).'));}
  return Promise.all(files.map(function(f){return tShrink(f).then(function(g){var pdf=/\.pdf$/i.test(f.name);
    return storagePut(folder,g,pdf?'.pdf':'.jpg').then(function(path){return {path:path,name:f.name,type:pdf?'application/pdf':'image/jpeg'};});});}));}
function tBusy(form,on){var b=form&&form.querySelector('button.primary');if(b){b.disabled=on;b.textContent=on?'Subiendo…':'Enviar';}}
A.ticket=function(f,form){
  var hr=role()==='hr',u=me(),inp=form&&form.querySelector('input[name=tfiles]'),files=inp?inp.files:[];
  if(!f.subject.trim()||(!f.message.trim()&&!files.length)||(hr&&!f.eid)){flash('Completa '+(hr?'trabajador, ':'')+'asunto y mensaje.','error');return stay();}
  var owner=hr?+f.eid:u.id;tBusy(form,true);
  tUpload(String(owner),files).then(function(att){
    var id=nextId(),now=Date.now(),msg=f.message.trim()||(att.length?'📎 Adjunto':'');
    S.tickets.push({id:id,eid:owner,cat:hr?'Mensaje de RR. HH.':f.category,subject:f.subject.trim(),message:msg,status:hr?'En curso':'Abierto',created:nowStr(),updated:nowStr(),by:u.id});
    S.tmsgs.push(Object.assign({tid:id,sender:u.id,message:msg,created:nowStr(),ts:now},att.length?{files:att}:{}));
    S.ui.tOpen=id;tMarkRead(id);flash(hr?'Mensaje enviado.':'Ticket enviado a RR. HH.','success');stay();
  },function(e){tBusy(form,false);flash('No se ha podido subir el adjunto: '+(e.message||e),'error');});
};
A.treply=function(f,form){
  var t=byId(S.tickets,+form.dataset.id),u=me(),inp=form.querySelector('input[name=tfiles]'),files=inp?inp.files:[];
  if(!t||(!f.message.trim()&&!files.length))return;
  tBusy(form,true);
  tUpload(String(t.eid),files).then(function(att){
    S.tmsgs.push(Object.assign({tid:t.id,sender:u.id,message:f.message.trim()||'📎 Adjunto',created:nowStr(),ts:Date.now()},att.length?{files:att}:{}));t.updated=nowStr();
    if(role()==='hr'){if(t.status!=='Resuelto')t.status='En curso';}else if(t.status==='Resuelto')t.status='Abierto';
    tMarkRead(t.id);stay();setTimeout(function(){var n=document.querySelector('textarea.chat-input');if(n)n.focus();},0);
  },function(e){tBusy(form,false);flash('No se ha podido subir el adjunto: '+(e.message||e),'error');});
};
document.addEventListener('change',function(e){var t=e.target;if(!t||t.name!=='tfiles')return;var sp=t.closest('form')&&t.closest('form').querySelector('.tf-names');
  if(sp)sp.textContent=t.files.length?[].map.call(t.files,function(x){return x.name;}).join(', '):'';});
document.addEventListener('change',function(e){var t=e.target;if(!t||t.name!=='category'||!t.closest||!t.closest('form[data-a=ticket]'))return;var h=t.closest('form').querySelector('.tf-bank');if(h)h.style.display=/domiciliaci/i.test(t.value)?'':'none';});

