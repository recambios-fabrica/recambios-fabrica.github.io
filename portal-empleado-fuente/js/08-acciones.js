/* ---------- acciones ---------- */
var A={};
A.login=function(f,form){
  var no=f.employee_no.trim(),pin=f.pin.trim(),now=Date.now(),list=(S.fails[no]||[]).filter(function(t){return now-t<LOCK_MIN*60000;});
  if(list.length>=MAX_FAILS){flash('Demasiados intentos fallidos. Espera '+LOCK_MIN+' minutos o pide a RRHH que restablezca tu PIN.','error');return render();}
  var btn=form&&form.querySelector('button');if(btn){btn.disabled=true;btn.textContent='Entrando…';}
  authPost('token?grant_type=password',{email:emailOf(no),password:pin}).then(function(j){keepAuth(j);return startSession();}).then(function(){
    delete S.fails[no];S.ui.view=S.session.must?'misdatos':'inicio';render();
  },function(e){
    if(AUTH)saveAuth(null);S.session=null;
    if(e&&e.status&&e.status>=500||e instanceof TypeError){flash('No se puede conectar con el servidor. Inténtalo de nuevo.','error');return render();}
    if(e&&/no está activa/.test(e.message||'')){flash(e.message,'error');return render();}
    list.push(now);S.fails[no]=list;
    var left=MAX_FAILS-list.length;flash('Número de empleado o PIN incorrectos.'+(left>0&&left<MAX_FAILS?' Te quedan '+left+' intentos antes del bloqueo.':''),'error');render();
  });
};
A.setup=function(f){
  if(!f.employee_no.trim()||!f.full_name.trim()){flash('Completa número y nombre.','error');return render();}
  if(!/^\d{6}$/.test(f.pin)||f.pin!==f.pin2){flash('El PIN debe tener 6 cifras y coincidir.','error');return render();}
  if(WEAK.indexOf(f.pin)>=0||/^(\d)\1+$/.test(f.pin)){flash('Ese PIN es demasiado fácil de adivinar. Elige otro.','error');return render();}
  rpc('p_bootstrap',{p_no:f.employee_no.trim(),p_name:f.full_name.trim(),p_pin:f.pin}).then(function(){
    return authPost('token?grant_type=password',{email:emailOf(f.employee_no.trim()),password:f.pin});
  }).then(function(j){keepAuth(j);return startSession();}).then(function(){
    var u=me();if(u){u.must=0;}S.session.must=false;rpc('p_pin_changed').catch(function(){});
    flash('Cuenta de RR. HH. creada. Ya puedes dar de alta al resto del personal desde «Empleados».','success');go('empleados');
  },function(e){flash('No se ha podido crear: '+(e.message||e),'error');MODE='setup';render();});
};
A.pin=function(f){
  var u=me();
  if(!/^\d{6}$/.test(f.new_pin)||f.new_pin!==f.confirm_pin){flash('El nuevo PIN debe tener 6 cifras y coincidir.','error');return stay('cambiar-pin');}
  if(f.new_pin===f.old_pin){flash('El nuevo PIN debe ser distinto del actual.','error');return stay('cambiar-pin');}
  if(WEAK.indexOf(f.new_pin)>=0||/^(\d)\1+$/.test(f.new_pin)){flash('Ese PIN es demasiado fácil de adivinar. Elige otro.','error');return stay('cambiar-pin');}
  rpc('p_check_pin',{p_pin:f.old_pin}).then(function(ok){
    if(!ok){flash('El PIN actual no es correcto.','error');return stay('cambiar-pin');}
    return api('PUT','/auth/v1/user',{password:f.new_pin}).then(function(){return rpc('p_pin_changed');}).then(function(){
      u.must=0;known.employees&&known.employees.set('id:'+u.id,JSON.stringify(u));
      var was=S.session.must;S.session.must=false;flash('PIN actualizado. A partir de ahora entra con el nuevo.','success');if(was)return go('inicio');stay('cambiar-pin');
    });
  }).catch(function(e){flash('No se ha podido cambiar el PIN: '+(e.message||e),'error');stay('cambiar-pin');});
};
A.payroll=function(f){
  if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(f.period)||!f.close_date||!f.pay_date){flash('Indica el mes de la nómina, la fecha de cierre y la fecha de pago.','error');return stay('calendario-nominas');}
  if(f.close_date>f.pay_date){flash('El cierre de nómina no puede ser posterior al día de pago.','error');return stay('calendario-nominas');}
  var ex=S.payroll.filter(function(r){return r.period===f.period;})[0],note=(f.note||'').trim().slice(0,300);
  if(ex){ex.close=f.close_date;ex.pay=f.pay_date;ex.note=note;}else S.payroll.push({period:f.period,close:f.close_date,pay:f.pay_date,note:note});
  flash('Fechas de la nómina de '+periodLabel(f.period)+' '+(ex?'actualizadas':'guardadas')+'. Todo el personal ya las ve en su Inicio.','success');stay('calendario-nominas');
};
A.shift=function(f){
  if(!f.shift_name.trim()){flash('Revisa los datos del turno.','error');return stay();}
  var eid=+f.employee_id,wd=+f.weekday,ex=S.shifts.filter(function(s){return s.eid===eid&&s.weekday===wd;})[0];
  if(ex){ex.name=f.shift_name.trim();ex.start=f.start_time;ex.end=f.end_time;}else S.shifts.push({eid:eid,weekday:wd,name:f.shift_name.trim(),start:f.start_time,end:f.end_time});
  flash('Turno guardado.','success');stay();
};
A.event=function(f){
  if(!f.title.trim()||!f.event_date){flash('Selecciona un día y escribe un nombre para la marca.','error');return stay();}
  S.events.push({id:nextId(),date:f.event_date,title:f.title.trim(),desc:f.description.trim(),type:f.event_type});
  S.ui.calMonth=f.event_date.slice(0,7);flash('Día marcado correctamente.','success');stay();
};
A.payslip=function(f,form){
  var file=form.querySelector('input[type=file]').files[0];
  if(!file||!/\.pdf$/i.test(file.name)){flash('Formato no permitido.','error');return stay();}
  if(file.size>20*1024*1024){flash('El PDF es demasiado grande (máx. 20 MB).','error');return stay();}
  var r=new FileReader();r.onload=function(){
    if(String(r.result).indexOf('%PDF-')<0){flash('El archivo no parece ser un PDF válido.','error');return stay();}
    var eid=+f.employee_id;flash('Subiendo la nómina…','success');stay();
    storagePut(String(eid),file,'.pdf').then(function(path){
      var ex=S.payslips.filter(function(p){return p.eid===eid&&p.period===f.period.trim();})[0];
      if(ex){ex.file=file.name;ex.path=path;}else S.payslips.push({id:nextId(),eid:eid,period:f.period.trim(),file:file.name,path:path,created:nowStr()});
      flash('Nómina publicada. Solo la ve su titular y RR. HH.','success');stay();
    },function(e){flash('No se ha podido subir: '+(e.message||e),'error');stay();});
  };r.readAsText(file.slice(0,1024));
};
A.leave=function(f){
  if(!f.kind||!f.start_date||!f.end_date||f.end_date<f.start_date){flash('Revisa el tipo y las fechas.','error');return stay();}
  S.leaves.push({id:nextId(),eid:me().id,kind:f.kind,start:f.start_date,end:f.end_date,comment:f.comment.trim(),status:'Pendiente',created:nowStr()});
  flash('Solicitud enviada a RRHH.','success');stay();
};
A.ticket=function(f){
  if(!f.subject.trim()||!f.message.trim()){flash('Completa asunto y mensaje.','error');return stay();}
  var id=nextId();S.tickets.push({id:id,eid:me().id,cat:f.category,subject:f.subject.trim(),message:f.message.trim(),status:'Abierto',created:nowStr(),updated:nowStr()});
  S.tmsgs.push({tid:id,sender:me().id,message:f.message.trim(),created:nowStr()});flash('Ticket creado.','success');stay();
};
A.treply=function(f,form){
  var t=byId(S.tickets,+form.dataset.id);if(!t||!f.message.trim()||t.status==='Resuelto')return stay();
  S.tmsgs.push({tid:t.id,sender:me().id,message:f.message.trim(),created:nowStr()});t.updated=nowStr();if(role()==='hr')t.status='En curso';
  flash('Respuesta enviada.','success');stay();
};
A.query=function(f,form){
  if(!f.subject.trim()||!f.message.trim()){flash('Completa asunto y mensaje.','error');return stay();}
  var anon=form.querySelector('[name=anonymous]').checked;
  S.queries.push({id:nextId(),eid:anon?null:me().id,anon:anon?1:0,subject:f.subject.trim(),message:f.message.trim(),status:'Nueva',created:anon?isoD(today()):nowStr(),reply:''});
  flash('Consulta enviada al comité.'+(anon?' Es anónima: no queda guardado quién la envió.':''),'success');stay();
};
A.creply=function(f,form){
  var q=byId(S.queries,+form.dataset.id);if(q&&f.reply.trim()){q.reply=f.reply.trim();q.status=f.status;flash('Respuesta guardada.','success');}stay();
};
A.cpublish=function(f){
  if(f.title.trim()&&f.body.trim()){S.posts.push({id:nextId(),role:'committee',title:f.title.trim(),body:f.body.trim(),category:'Comunicados',created:nowStr(),published:1});flash('Publicación creada.','success');}stay();
};
A.comment=function(f,form){
  var id=+form.dataset.id;if(f.comment.trim()){S.comments.push({pid:id,eid:me().id,body:f.comment.trim().slice(0,1000),created:nowStr()});flash('Comentario publicado.','success');}stay('noticia-'+id);
};
A.news=function(f,form){
  var file=form.querySelector('input[type=file]').files[0];
  function done(img){S.posts.push({id:nextId(),role:'hr',title:f.news_title.trim(),body:f.news_body.trim(),category:f.news_category,created:nowStr(),published:1,image:img||''});flash('Noticia publicada.','success');stay('noticias');}
  if(!f.news_title.trim()||!f.news_body.trim()){flash('Escribe un título y el contenido de la noticia.','error');return stay();}
  if(file){if(!/^image\/(jpeg|png|webp)$/.test(file.type)){flash('La imagen debe ser JPG, PNG o WEBP.','error');return stay();}
    var img=new Image(),url=URL.createObjectURL(file);img.onload=function(){var c=document.createElement('canvas'),sc=Math.min(1,900/img.width);c.width=img.width*sc;c.height=img.height*sc;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);storeImage(c,0.8,done);};img.onerror=function(){flash('El archivo no parece ser una imagen válida.','error');stay();};img.src=url;}
  else done('');
};
A.benefit=function(f){
  if(f.link_url&&!/^https:\/\//.test(f.link_url)){flash('Los enlaces externos deben comenzar por https://','error');return stay();}
  S.docs.push({id:nextId(),title:f.title.trim(),category:'Ventajas',file:'',description:f.description.trim(),link:f.link_url,published:1,created:nowStr()});flash('Publicado correctamente.','success');stay();
};
A.document=function(f,form){
  var file=form.querySelector('input[type=file]').files[0];if(!file||!f.title.trim()){flash('Indica un título y adjunta un PDF si es un documento.','error');return stay();}
  if(file.size>20*1024*1024){flash('El PDF es demasiado grande (máx. 20 MB).','error');return stay();}
  storagePut('pub',file,'.pdf').then(function(path){
    S.docs.push({id:nextId(),title:f.title.trim(),category:f.category,file:file.name,path:path,description:'',link:'',published:1,created:isoD(today())});flash('Publicado correctamente.','success');stay();
  },function(e){flash('No se ha podido subir: '+(e.message||e),'error');stay();});
};
A.newemp=function(f){
  if(!f.employee_no.trim()||!f.full_name.trim()){flash('Indica el número de empleado y el nombre.','error');return stay();}
  var pin;do{pin=String(100000+Math.floor(Math.random()*900000));}while(WEAK.indexOf(pin)>=0||/^(\d)\1+$/.test(pin));
  var dupE=S.employees.filter(function(e){return String(e.no).trim()===f.employee_no.trim();})[0];
  if(dupE){var want=f.acc_role||'employee',lbl={employee:'Trabajador',committee:'Comité de empresa',hr:'RR. HH.'};
    if(want!==dupE.role&&dupE.id!==(me()||{}).id&&confirm('El nº '+dupE.no+' ya tiene cuenta: '+dupE.name+' ('+(lbl[dupE.role]||dupE.role)+').\n\nNo hace falta crearla otra vez. ¿Quieres cambiar su tipo de cuenta a «'+lbl[want]+'»?\n\nConserva su PIN y todos sus datos.')){
      rpc('p_set_role',{p_target:dupE.id,p_role:want}).then(function(){return fullLoad();}).then(function(){flash(dupE.name+' ahora es «'+lbl[want]+'». '+(want==='committee'?'Al entrar podrá elegir su portal personal o el del comité.':''),'success');stay();},function(x){flash('No se ha podido cambiar: '+(x.message||x),'error');stay();});return;}
    flash('El nº '+dupE.no+' ya tiene cuenta: '+dupE.name+(dupE.id===(me()||{}).id?' (es tu propia cuenta: tu tipo de cuenta solo lo puede cambiar otra persona de RR. HH.)':'. Búscala en el «Listado de cuentas» de abajo.'),'error');return stay();}
  var rl=f.acc_role||'employee';
  rpc('p_create_user',{p_no:f.employee_no.trim(),p_pin:pin,p_role:rl,p_data:{name:f.full_name.trim(),center:f.center.trim(),category:f.category.trim(),start:'',phone:''}})
  .then(function(){return fullLoad();}).then(function(){lastCredentials=[{no:f.employee_no.trim(),name:f.full_name.trim(),pin:pin}];IMPORT_CRED=lastCredentials.slice();flash('Cuenta creada. Apunta el PIN provisional y entrégalo en mano: el portal le obligará a cambiarlo al entrar.','success');stay();},
    function(e){flash('No se ha podido crear la cuenta: '+(e.message||e),'error');stay();});
};
A.empdata=function(f,form){var e=byId(S.employees,+form.dataset.id);e.category=f.category.trim();e.center=f.center.trim();flash('Categoría y sección actualizadas.','success');stay();};
A.empstart=function(f,form){var e=byId(S.employees,+form.dataset.id);e.start=f.employment_start_date;flash('Fecha de incorporación guardada.','success');stay();};
A.training=function(f){
  if(!f.employee_id||!f.title.trim()||!f.completed_on){flash('Indica formación y fecha de realización.','error');return stay();}
  S.trainings.push({id:nextId(),eid:+f.employee_id,title:f.title.trim(),done:f.completed_on,expires:f.expires_on,status:'Completada',notes:f.notes.trim()});flash('Formación añadida al trabajador.','success');stay();
};
A.medical=function(f,form){
  var file=form.querySelector('input[type=file]').files[0];
  if(!f.employee_id||!f.doc_type){flash('Selecciona trabajador y tipo de documento.','error');return stay();}
  if(!file||!/\.pdf$/i.test(file.name)){flash('Selecciona un PDF.','error');return stay();}
  if(file.size>12*1024*1024){flash('El PDF es demasiado grande (máx. 12 MB).','error');return stay();}
  var eid=+f.employee_id;
  storagePut(String(eid),file,'.pdf').then(function(path){
    S.medical.push({id:nextId(),eid:eid,type:f.doc_type,review:f.review_date,next:f.next_review,file:file.name,path:path});flash('Documento privado publicado en la ficha del trabajador.','success');stay();
  },function(e){flash('No se ha podido subir: '+(e.message||e),'error');stay();});
};

A.sign=function(f,form){
  var u=me();
  if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has leído la información.','error');return stay('firmar');}
  rpc('p_check_pin',{p_pin:f.pin}).then(function(ok){
    if(!ok){flash('El PIN no es correcto. Escribe tu PIN para firmar.','error');return stay('firmar');}
    S.signatures.push({eid:u.id,version:PRIVACY_VERSION,at:nowStr()});flash('Firma registrada. Gracias: RR. HH. ya puede ver que has recibido la información.','success');go('inicio');
  },function(e){flash('No se ha podido comprobar el PIN: '+(e.message||e),'error');stay('firmar');});
};
A.vehicle=function(f,form){
  var id=form.dataset.id?+form.dataset.id:null,plate=normPlate(f.plate),mine=S.vehicles.filter(function(v){return v.eid===me().id;}),file=form.querySelector('[name=photo]').files[0],rm=form.querySelector('[name=remove_photo]');
  if(VEHICLE_KINDS.indexOf(f.kind)<0||!f.brand.trim()||!f.model.trim()){flash('Indica tipo, marca y modelo del vehículo.','error');return stay('mi-vehiculo');}
  if(plate.length<4||plate.length>10){flash('Revisa la matrícula: debe tener entre 4 y 10 letras o números.','error');return stay('mi-vehiculo');}
  var yr=(f.year||'').trim();if(yr&&!(/^\d{4}$/.test(yr)&&+yr>=1950&&+yr<=today().getFullYear()+1)){flash('Revisa el año del vehículo.','error');return stay('mi-vehiculo');}
  if(!id&&mine.length>=MAX_VEHICLES){flash('Puedes registrar como máximo '+MAX_VEHICLES+' vehículos.','error');return stay('mi-vehiculo');}
  function finish(photo){
    if(id){var v=byId(S.vehicles,id);if(!v||v.eid!==me().id)return stay('mi-vehiculo');v.kind=f.kind;v.brand=f.brand.trim();v.model=f.model.trim();v.year=yr;v.plate=plate;v.color=f.color.trim();if(photo)v.photo=photo;else if(rm&&rm.checked)v.photo='';flash('Vehículo actualizado.','success');}
    else{var u0=me();u0.vexempt='';u0.vappAt='';u0.vremAt='';S.vehicles.push({id:nextId(),eid:me().id,kind:f.kind,brand:f.brand.trim(),model:f.model.trim(),year:yr,plate:plate,color:f.color.trim(),photo:photo||''});flash('Vehículo registrado para el acceso a fábrica.'+(photo?'':' Si puedes, añade una foto: ayuda a RR. HH. a reconocerlo.'),'success');}
    if(form.dataset.gate&&!id){S.ui.vregister=false;S.ui.vadded=true;return go('mivehiculo');}
    try{stay('mi-vehiculo');}catch(e){S.vehicles[S.vehicles.length-1].photo='';flash('La foto es demasiado grande para la demo.','error');stay('mi-vehiculo');}
  }
  if(!file)return finish('');
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){flash('La foto debe ser JPG, PNG o WEBP.','error');return stay('mi-vehiculo');}
  var img=new Image(),url=URL.createObjectURL(file);
  img.onload=function(){var sc=Math.min(1,640/img.width),cv=document.createElement('canvas');cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);storeImage(cv,0.75,finish);};
  img.onerror=function(){flash('El archivo no parece ser una imagen válida.','error');stay('mi-vehiculo');};
  img.src=url;
};
A.novehicle=function(f){var u=me();if(u.vexempt!=='approved'){u.vexempt='requested';u.vnote=(f.note||'').trim().slice(0,300);u.vreqAt=nowStr();}flash('Aviso enviado a Recursos Humanos. En cuanto lo desbloqueen podrás usar el portal con normalidad.','success');stay();};
A.vsearch=function(f){S.ui.vq=(f.q||'').trim().slice(0,40);stay();};
var C={};
C.vehdel=function(b){var id=+b.dataset.id;S.vehicles=S.vehicles.filter(function(v){return !(v.id===id&&v.eid===me().id);});flash('Vehículo eliminado.','success');stay('mi-vehiculo');};
C.act=function(b){var cid=+b.dataset.c,eid=+b.dataset.e;if(role()!=='hr'&&eid!==me().id)return;modal('Acta firmada',actHtml(cid,eid));};
C.gomed=function(){S.ui.view='misdatos';render();var el=document.getElementById('revisiones');if(el)el.scrollIntoView({block:'start'});};
C.camptoggle=function(b){var c=byId(S.campaigns,+b.dataset.id);c.active=c.active?0:1;flash('Estado de la campaña actualizado.','success');stay('autorizaciones');};
C.medreopen=function(b){var cid=+b.dataset.c,eid=+b.dataset.e;S.consents=S.consents.filter(function(x){return !(x.cid===cid&&x.eid===eid);});flash('Firma anulada: la persona puede volver a firmar desde «Mis datos».','success');stay('autorizaciones');};
C.remind=function(b){var u=me();u.vremAt=nowStr();if(b.dataset.v==='tengo'){S.ui.vregister=true;return go('mivehiculo');}flash('Gracias. Te lo volveremos a preguntar más adelante.','success');go('inicio');};
C.vexempt=function(b){var e=byId(S.employees,+b.dataset.id);if(b.dataset.v==='approve'){e.vexempt='approved';e.vappAt=nowStr();e.vremAt=nowStr();flash('Desbloqueado: la persona ya puede usar el portal sin registrar vehículo. Se le preguntará periódicamente si ya dispone de uno.','success');}else{e.vexempt='';e.vappAt='';flash('Desbloqueo retirado: tendrá que registrar un vehículo o volver a avisar.','success');}stay(b.dataset.back||'');};
C.simremind=function(){var u=me();var d=addDays(today(),-(VEHICLE_REMINDER_DAYS+1));u.vremAt=isoD(d)+'T08:00';go('inicio');};
C.vfinish=function(){S.ui.vadded=false;go('inicio');};
C.vclear=function(){S.ui.vq='';stay();};
C.vcopy=function(b){var lines=['Matrícula\tTipo\tMarca\tModelo\tAño\tColor\tNº empleado\tNombre'];S.vehicles.forEach(function(v){var e=byId(S.employees,v.eid);lines.push([v.plate,v.kind,v.brand,v.model,v.year||'',v.color,e.no,e.name].join('\t'));});
  var txt=lines.join('\n');try{navigator.clipboard.writeText(txt).then(function(){b.textContent='✓ Copiado: pégalo en Excel';},function(){b.textContent='No se pudo copiar';});}catch(e){b.textContent='No se pudo copiar';}};
C.openprivacy=function(){S.ui.publicPrivacy=true;render();};
C.closeprivacy=function(){S.ui.publicPrivacy=false;render();};
C.logout=function(){
  var t=AUTH&&AUTH.access_token;clearInterval(pollT);
  if(t)realFetch(URL0+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t}}).catch(function(){});
  saveAuth(null);known={};lastSeq=0;DIR=[];var ui=S.ui;ui.cmode=null;emptyState(ui);S.ui.view='inicio';S.ui.vadded=false;S.ui.vregister=false;render();
};
C.reset=function(){};
C.resetcancel=function(){resetArmed=false;render(false);};
C.seedshared=function(){};
C.fill=function(){};
C.calnav=function(b){var a=S.ui.calMonth.split('-'),d=new Date(+a[0],+a[1]-1+(+b.dataset.d),1);S.ui.calMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);stay();};
C.vacmode=function(){S.ui.vacMode=true;S.ui.vacSel={};S.ui.satMode=false;S.ui.satSel={};stay();};
C.vacself=function(){S.ui.vacSelf=!S.ui.vacSelf;if(!S.ui.vacSelf){S.ui.vacMode=false;S.ui.vacSel={};}stay();};
C.vaccancel=function(){S.ui.vacMode=false;S.ui.vacSel={};stay();};
C.vacsend=function(){
  var u=me(),ks=Object.keys(S.ui.vacSel||{}).sort();if(!ks.length)return;
  var y=+ks[0].slice(0,4),v=vacInfo(u,y);
  if(ks.length>v.left&&!confirm('Pides '+ks.length+' días y solo te quedan '+v.left+'. ¿Enviar igualmente a RR. HH.?'))return;
  // agrupar días seguidos (saltando fines de semana y festivos) en una sola solicitud
  var off=vacOffDays(),groups=[],cur=null;
  ks.forEach(function(k){if(cur){var d=new Date(cur.end+'T12:00:00');d.setDate(d.getDate()+1);while(isoD(d)<k&&!isWorkDay(isoD(d),off))d.setDate(d.getDate()+1);if(isoD(d)===k){cur.end=k;return;}}cur={start:k,end:k};groups.push(cur);});
  groups.forEach(function(g,i){S.leaves.push({id:nextId()+i,eid:u.id,kind:'Vacaciones',start:g.start,end:g.end,comment:'Pedido desde el calendario',status:'Pendiente',created:nowStr()});});
  S.ui.vacMode=false;S.ui.vacSel={};flash('Solicitud de '+ks.length+' día'+(ks.length===1?'':'s')+' de vacaciones enviada a RR. HH. Te aparecerán en naranja hasta que la aprueben.','success');stay();
};
C.vacsave=function(b){
  var e=byId(S.employees,+b.dataset.id);if(!e)return;var y=String(+S.ui.calMonth.slice(0,4));
  var a=document.getElementById('va-'+e.id).value,p=document.getElementById('vp-'+e.id).value;
  e.vacAnual=a===''?VAC_DEFAULT:Math.max(0,Math.min(60,+a));e.vacPrev=Object.assign({},e.vacPrev||{});if(p==='')delete e.vacPrev[y];else e.vacPrev[y]=Math.max(0,Math.min(60,+p));
  flash('Vacaciones de '+e.name+' guardadas.','success');stay();
};
C.calday=function(b){
  if(S.ui.satMode){satToggle(b.dataset.d);return;}
  if(S.ui.vacMode){var k=b.dataset.d,off=vacOffDays();if(!isWorkDay(k,off)){flash('Ese día no es laborable: no hace falta pedirlo.','error');return stay();}
    var vs=vacDayMap(me())[k];if(vs){flash(vs==='ok'?'Ese día ya lo tienes de vacaciones.':'Ese día ya está pedido y pendiente de aprobar.','error');return stay();}
    if(k<isoD(today())){flash('No se pueden pedir días ya pasados.','error');return stay();}
    S.ui.vacSel=S.ui.vacSel||{};if(S.ui.vacSel[k])delete S.ui.vacSel[k];else S.ui.vacSel[k]=1;var y=window.scrollY;stay();window.scrollTo(0,y);return;}S.ui.calDate=b.dataset.d;stay();var el=document.querySelector('.calendar-editor')||document.querySelector('.calendar-events-list');if(el&&role()==='hr')el.scrollIntoView({block:'start',behavior:'smooth'});};
C.evdel=function(b){S.events=S.events.filter(function(e){return e.id!==+b.dataset.id;});flash('Marca eliminada.','success');stay();};
C.paydel=function(b){S.payroll=S.payroll.filter(function(r){return r.period!==b.dataset.p;});flash('Fechas de nómina eliminadas.','success');stay('calendario-nominas');};
C.payedit=function(b){var r=S.payroll.filter(function(x){return x.period===b.dataset.p;})[0],f=document.querySelector('.payroll-form');f.period.value=r.period;f.close_date.value=r.close;f.pay_date.value=r.pay;f.note.value=r.note||'';f.scrollIntoView({block:'center',behavior:'smooth'});f.close_date.focus();};
C.leave=function(b){var l=byId(S.leaves,+b.dataset.id);if(l&&l.status==='Pendiente'){l.status=b.dataset.v;flash('Estado actualizado.','success');}stay();};
C.tclose=function(b){var t=byId(S.tickets,+b.dataset.id);t.status='Resuelto';t.updated=nowStr();flash('Ticket resuelto.','success');stay();};
C.like=function(b){var id=+b.dataset.id,u=me().id,i=-1;S.likes.forEach(function(l,k){if(l.pid===id&&l.eid===u)i=k;});if(i>=0)S.likes.splice(i,1);else S.likes.push({pid:id,eid:u});stay('noticia-'+id);};
C.postpub=function(b){var p=byId(S.posts,+b.dataset.id);p.published=p.published?0:1;flash('Estado de la noticia actualizado.','success');stay();};
C.docpub=function(b){var d=byId(S.docs,+b.dataset.id);d.published=d.published?0:1;flash('Estado del contenido actualizado.','success');stay();};
C.resetpin=function(b){
  var e=byId(S.employees,+b.dataset.id);if(!e)return;
  var pin;do{pin=String(100000+Math.floor(Math.random()*900000));}while(WEAK.indexOf(pin)>=0);
  rpc('p_reset_pin',{p_target:e.id,p_pin:pin}).then(function(){return fullLoad();}).then(function(){lastCredentials=[{no:e.no,name:e.name,pin:pin}];stay();},
    function(x){flash('No se ha podido restablecer: '+(x.message||x),'error');stay();});
};
C.empstatus=function(b){
  var e=byId(S.employees,+b.dataset.id);if(!e)return;
  rpc('p_set_active',{p_target:e.id,p_active:!e.active}).then(function(){return fullLoad();}).then(function(){flash(e.active?'Cuenta activada.':'Cuenta desactivada: ya no puede entrar.','success');stay();},
    function(x){flash('No se ha podido cambiar: '+(x.message||x),'error');stay();});
};
C.pdf=function(b){
  var p=b.dataset.path;
  if(!p){modal(b.dataset.t,'<div class="demo-pdf"><div class="demo-pdf-page"><span class="resource-icon">PDF</span><b>'+esc(b.dataset.name)+'</b><p class="muted">Este documento todavía no tiene archivo adjunto.</p></div></div>');return;}
  var w=window.open('','_blank');
  storageGet(p).then(function(blob){var u=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));
    if(w){w.location.href=u;}else{var a=document.createElement('a');a.href=u;a.download=b.dataset.name||'documento.pdf';document.body.appendChild(a);a.click();a.remove();}
    setTimeout(function(){URL.revokeObjectURL(u);},120000);},
  function(){if(w)w.close();flash('No se ha podido abrir el documento.','error');stay();});
};
C.printcred=function(b){
  var url=location.origin+location.pathname,w=window.open('','_blank','width=520,height=640');if(!w){flash('Permite las ventanas emergentes para imprimir la ficha.','error');return stay();}
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Acceso al Portal del empleado</title><style>body{font:16px/1.5 Arial,sans-serif;color:#172638;margin:28px}.card{border:2px solid #123f70;border-radius:14px;padding:22px 26px;max-width:420px}h1{font-size:20px;color:#123f70;margin:0 0 4px}.k{color:#718096;font-size:13px;margin-top:14px}.v{font-size:20px;font-weight:bold}.pin{font-size:34px;letter-spacing:8px;font-weight:bold;color:#123f70}ol{padding-left:20px;font-size:14px}.cut{border-top:1px dashed #999;margin-top:26px;padding-top:6px;font-size:11px;color:#999}@media print{button{display:none}}</style></head><body><div class="card"><h1>Portal del empleado · García de Pou</h1><div class="k">Nombre</div><div class="v">'+esc(b.dataset.name)+'</div><div class="k">Número de empleado</div><div class="v">'+esc(b.dataset.no)+'</div><div class="k">PIN provisional</div><div class="pin">'+esc(b.dataset.pin)+'</div><div class="k">Dirección</div><div class="v" style="font-size:15px">'+esc(url)+'</div><ol><li>Entra en la dirección con tu número y este PIN.</li><li>El portal te pedirá cambiarlo por uno tuyo de 6 cifras.</li><li>No compartas tu PIN con nadie. Si lo olvidas, pide a RR. HH. que lo restablezca.</li></ol></div><div class="cut">Documento personal y confidencial.</div><p><button onclick="print()">Imprimir</button></p></body></html>');
  w.document.close();setTimeout(function(){try{w.focus();w.print();}catch(e){}},300);
};
var IMPORT_CRED=null;
function credCard(c,url){return '<div class="card"><h1>Portal del empleado · García de Pou</h1><div class="k">Nombre</div><div class="v">'+esc(c.name)+'</div><div class="k">Número de empleado</div><div class="v">'+esc(c.no)+'</div><div class="k">PIN provisional</div><div class="pin">'+esc(c.pin)+'</div><div class="k">Dirección</div><div class="v" style="font-size:15px">'+esc(url)+'</div><ol><li>Entra en la dirección con tu número y este PIN.</li><li>El portal te pedirá cambiarlo por uno tuyo de 6 cifras.</li><li>No compartas tu PIN con nadie. Si lo olvidas, pide a RR. HH. que lo restablezca.</li></ol><div class="cut">Documento personal y confidencial.</div></div>';}
function printCreds(list){
  var url=location.origin+location.pathname,w=window.open('','_blank','width=560,height=700');if(!w){flash('Permite las ventanas emergentes para imprimir las fichas.','error');return stay();}
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Accesos al Portal del empleado</title><style>body{font:16px/1.5 Arial,sans-serif;color:#172638;margin:24px}.card{border:2px solid #123f70;border-radius:14px;padding:20px 24px;max-width:420px;margin-bottom:24px;page-break-inside:avoid}h1{font-size:19px;color:#123f70;margin:0 0 4px}.k{color:#718096;font-size:13px;margin-top:12px}.v{font-size:19px;font-weight:bold}.pin{font-size:32px;letter-spacing:8px;font-weight:bold;color:#123f70}ol{padding-left:20px;font-size:13px}.cut{border-top:1px dashed #999;margin-top:14px;padding-top:6px;font-size:11px;color:#999}@media print{button{display:none}.card{page-break-after:always}}</style></head><body><p><button onclick="print()">Imprimir</button></p>'+list.map(function(c){return credCard(c,url);}).join('')+'</body></html>');
  w.document.close();setTimeout(function(){try{w.focus();w.print();}catch(e){}},400);
}
C.printall=function(){if(IMPORT_CRED)printCreds(IMPORT_CRED);};
/* centros de coste del programa de nóminas → nombre de la sección en el portal */
var CC_MAP={'11211':'Servilletas 1','11212':'Servilletas 2','11221':'Manteles','11231':'Cartón','11261':'Bolsas','11302':'Logística interna','11303':'Personalizados','15001':'Dispensing','15002':'Laboratorio','20100':'Administración fábrica','20510':'Mantenimiento'};
function ccName(v){v=String(v==null?'':v).trim().replace(/\.0+$/,'');return CC_MAP[v]||(/^\d{4,6}$/.test(v)?'Centro '+v:v);}
function niceName(n){n=String(n||'').replace(/\s+/g,' ').trim();var suf='',p=/\s*(\([^)]*\))\s*/.exec(n);if(p){suf=' '+p[1].toUpperCase();n=n.replace(p[0],' ').trim();}
  var m=/^([^,]+),\s*(.+)$/.exec(n);if(m)n=m[2]+' '+m[1];
  return n.toLowerCase().replace(/(^|[\s\-'.])([a-zà-ÿñç])/g,function(a,b,c){return b+c.toUpperCase();}).replace(/(\s)(De|Del|La|Las|Los|Y|I)(?=\s)/g,function(w,a,b){return a+b.toLowerCase();})+suf;}
A.importxl=function(f,form){
  var file=form.querySelector('[name=xl]').files[0];if(!file){flash('Elige el Excel de personal.','error');return stay();}
  if(typeof XLSX==='undefined'){flash('No se ha podido cargar el lector de Excel. Recarga la página.','error');return stay();}
  var rd=new FileReader();rd.onload=function(){
    var rows;try{var wb=XLSX.read(new Uint8Array(rd.result),{type:'array'});rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});}catch(e){flash('No se puede leer el archivo. ¿Es un Excel?','error');return stay();}
    var hi=-1,cNo=-1,cName=-1,cSec=-1,cCat=-1,cCom=-1;
    for(var i=0;i<Math.min(rows.length,15)&&hi<0;i++){var r=rows[i].map(function(x){return String(x).trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'');});
      r.forEach(function(h,j){if(cNo<0&&/^(ID|N[O°º]?\.?|NUM\.?|NUMERO|N[O°º]?\.? ?(DE )?EMPLEADO|NUMERO (DE )?EMPLEADO|COD(IGO)?|COD\.? EMPLEADO|EMPLEADO)$/.test(h))cNo=j;else if(cName<0&&/NOMBRE/.test(h))cName=j;else if(cSec<0&&/GRUPO|SECCION|DEPARTAMENTO|SECCIO|CENTRO/.test(h))cSec=j;else if(cCat<0&&/CATEGOR/.test(h))cCat=j;else if(cCom<0&&/COMITE/.test(h))cCom=j;});
      if(cNo>=0&&cName>=0)hi=i;else{cNo=cName=cSec=cCat=cCom=-1;}}
    if(hi<0){flash('No encuentro las columnas del número de empleado (ID) y del nombre (NOMBRE Y APELLIDOS) en la primera hoja.','error');return stay();}
    var have={};S.employees.forEach(function(e){have[String(e.no).trim()]=1;});
    var todo=[],seen={},upd=[];
    rows.slice(hi+1).forEach(function(r){var no=String(r[cNo]||'').trim().replace(/\.0+$/,''),name=String(r[cName]||'').trim().replace(/\s+/g,' ');
      if(!no||!name||seen[no])return;
      if(have[no]){seen[no]=1;var e=S.employees.filter(function(x){return String(x.no).trim()===no;})[0];if(!e)return;var ch={};
        var nn=niceName(name);if(nTok(nn).join(' ')!==nTok(e.name).join(' '))ch.name=nn;
        if(cSec>=0){var c=ccName(r[cSec]);if(c&&secNorm(c)!==secNorm(e.center))ch.center=c;}
        if(cCat>=0){var g=String(r[cCat]||'').trim();if(g&&g!==String(e.category||''))ch.category=g;}
        if(Object.keys(ch).length)upd.push({e:e,ch:ch});return;}seen[no]=1;todo.push({no:no,name:niceName(name),center:cSec>=0?ccName(r[cSec]):'',category:cCat>=0?String(r[cCat]||'').trim():'',com:cCom>=0&&/^(SI|SÍ|S|X|1|YES|COMITE|COMITÉ)$/i.test(String(r[cCom]||'').trim())});});
    if(upd.length){var ej=upd.slice(0,4).map(function(u){return u.e.no+' · '+u.e.name+': '+Object.keys(u.ch).map(function(k){return (k==='center'?'sección':k==='category'?'categoría':'nombre')+' → '+u.ch[k];}).join(', ');}).join('\n');
      if(confirm('El Excel tiene cambios en '+upd.length+' persona'+(upd.length===1?'':'s')+' que ya tienen cuenta:\n\n'+ej+(upd.length>4?'\n…':'')+'\n\n¿Actualizar sus fichas? (se cambia en todo el portal)')){
        upd.forEach(function(u){if(u.ch.name){orgRename(u.e.name,u.ch.name);u.e.name=u.ch.name;}if(u.ch.center)u.e.center=u.ch.center;if(u.ch.category)u.e.category=u.ch.category;});empChanged();
        flash(upd.length+' ficha'+(upd.length===1?'':'s')+' actualizada'+(upd.length===1?'':'s')+' desde el Excel.','success');}}
    if(!todo.length){flash((upd.length?'':'No hay personas nuevas en el Excel: todas tienen ya cuenta.'),'success');return stay();}
    if(!confirm('Se van a crear '+todo.length+' cuenta'+(todo.length===1?'':'s')+' nueva'+(todo.length===1?'':'s')+' con PIN automático.\n\nEjemplo: '+todo[0].no+' · '+todo[0].name+'\n\n¿Continuar?'))return stay();
    var done=[],fail=[],k=0;
    (function next(){
      if(k>=todo.length){fullLoad().then(fin,fin);return;}
      var t=todo[k++],pin;do{pin=String(100000+Math.floor(Math.random()*900000));}while(WEAK.indexOf(pin)>=0||/^(\d)\1+$/.test(pin));
      var box=document.querySelector('form[data-a=importxl] button');if(box)box.textContent='Creando '+k+' de '+todo.length+'…';
      rpc('p_create_user',{p_no:t.no,p_pin:pin,p_role:t.com?'committee':'employee',p_data:{name:t.name,center:t.center,category:t.category,start:'',phone:''}})
        .then(function(){done.push({no:t.no,name:t.name,pin:pin});},function(e){fail.push(t.no+' ('+(e.message||'error')+')');}).then(next);
    })();
    function fin(){IMPORT_CRED=done.slice();lastCredentials=done;
      flash(done.length+' cuenta'+(done.length===1?'':'s')+' creada'+(done.length===1?'':'s')+'. Imprime las fichas ahora: los PIN solo se ven esta vez.'+(fail.length?' No se pudieron crear: '+fail.join(', '):''),fail.length?'error':'success');stay();}
  };rd.readAsArrayBuffer(file);
};
C.convyr=function(b){S.ui.convYr=+b.dataset.y;stay();};
C.convtab=function(b){S.ui.convTab=b.dataset.t;stay();};
C.ctab=function(b){S.ui.ctab=b.dataset.t;stay();};
C.uhmonth=function(b){var a=(S.ui.uhMonth||isoD(today()).slice(0,7)).split('-'),d=new Date(+a[0],+a[1]-1+(+b.dataset.d),1);S.ui.uhMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);stay();};
A.cpost=function(f,form){
  var t=f.title.trim(),body=f.body.trim(),file=form.querySelector('[name=file]').files[0];if(!t||!body){flash('Pon un título y la información.','error');return stay();}
  function done(path){S.posts.push({id:nextId(),role:'committee',title:t,body:body,category:'Comunicados',created:nowStr(),published:1,file:file?file.name:'',path:path||''});flash('Publicado. Ya lo ven todos los trabajadores.','success');stay();}
  if(!file)return done('');if(file.size>20*1024*1024){flash('El adjunto es demasiado grande (máx. 20 MB).','error');return stay();}
  flash('Subiendo adjunto…','success');stay();storagePut('pub',file,/\.pdf$/i.test(file.name)?'.pdf':'').then(done,function(e){flash('No se ha podido subir el adjunto: '+(e.message||e),'error');stay();});
};
C.cpostdel=function(b){if(!confirm('¿Quitar esta publicación del comité?'))return;S.posts=S.posts.filter(function(p){return p.id!==+b.dataset.id;});flash('Publicación quitada.','success');stay();};
A.uhour=function(f){var h=+String(f.hours).replace(',','.');if(!f.date||!(h>0)){flash('Indica el día y las horas.','error');return stay();}
  var ym=f.date.slice(0,7),u=me(),left=uhAllow(u.id)-uhUsed(u.id,ym)-h;
  S.uhours.push({id:nextId(),eid:u.id,date:f.date,hours:h,from:f.from||'',to:f.to||'',reason:(f.reason||'').trim(),created:nowStr()});
  S.ui.uhMonth=ym;flash('Aviso enviado a RR. HH.: '+f1(h)+' h el '+fmtD(f.date)+'. '+(left<0?'⚠️ Te pasas del crédito de este mes en '+f1(-left)+' h.':'Te quedan '+f1(left)+' h este mes.'),left<0?'error':'success');stay();};
C.uhdel=function(b){if(!confirm('¿Quitar este aviso de horas sindicales?'))return;S.uhours=S.uhours.filter(function(h){return h.id!==+b.dataset.id;});flash('Aviso quitado.','success');stay();};
C.uhsave=function(b){var eid=+b.dataset.id,v=+document.getElementById('uhc-'+eid).value;if(!(v>=0)){flash('Pon un número de horas válido.','error');return stay();}
  var c=S.uhconf.filter(function(x){return x.eid===eid;})[0];if(c)c.monthly=v;else S.uhconf.push({id:eid,eid:eid,monthly:v});flash('Crédito mensual guardado.','success');stay();};
C.closemodal=function(){var m=document.querySelector('.demo-modal');if(m)m.remove();};

document.addEventListener('submit',function(e){
  var form=e.target,a=form.getAttribute('data-a');if(!a||!A[a])return;e.preventDefault();
  var fd={};new FormData(form).forEach(function(v,k){if(typeof v==='string')fd[k]=v;});
  A[a](fd,form,e.submitter);
});
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');if(g){e.preventDefault();C.closemodal();return go(g.getAttribute('data-go'));}
  var b=e.target.closest('[data-act]');if(b&&C[b.getAttribute('data-act')]&&b.tagName!=='SELECT'){e.preventDefault();C[b.getAttribute('data-act')](b);}
  if(e.target.classList.contains('demo-modal'))C.closemodal();
});
document.addEventListener('change',function(e){if(e.target.getAttribute('data-act')==='year'){S.ui.payYear=+e.target.value;stay();}});
document.addEventListener('keydown',function(e){if(e.key==='Escape')C.closemodal();});
window.addEventListener('hashchange',function(){var v=location.hash.slice(1);if(S.session&&VIEWS[v]&&v!==S.ui.view)go(v);});

