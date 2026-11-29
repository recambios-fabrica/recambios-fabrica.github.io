/* ===== 34) Firmas: siempre con número de empleado + PIN (usuario y contraseña del portal) ===== */
function signIdFields(pid){return '<div class="sign-cred"><div><label for="'+pid+'-no">Tu número de empleado</label><input id="'+pid+'-no" name="eno" inputmode="numeric" autocomplete="off" required placeholder="Ej. 04821"></div><div><label for="'+pid+'">Tu PIN (la contraseña del portal)</label>';}
function signFix(h){
  h=h.replace('<label for="sign-pin">Escribe tu PIN para firmar</label><input id="sign-pin" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off">',
    signIdFields('sign-pin')+'<input id="sign-pin" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off"></div></div>');
  h=h.replace(/<label for="(med-pin-\d+)">Escribe tu PIN para firmar<\/label>(<input id="med-pin-\d+" type="password" name="pin"[^>]*>)/g,function(m,id,inp){return signIdFields(id)+inp+'</div></div>';});
  return h;}
function noNorm(x){return String(x||'').trim().replace(/^0+/,'');}
function signCheck(f){var u=me();
  if(!f.eno||noNorm(f.eno)!==noNorm(u.no))return Promise.resolve('no');
  if(!f.pin)return Promise.resolve('pin');
  return rpc('p_check_pin',{p_pin:f.pin}).then(function(ok){return ok?'ok':'pin';});}
var _vPrivacy0=vPrivacy;vPrivacy=function(pub){return signFix(_vPrivacy0(pub));};
var _medReq0=medicalRequestsHtml;medicalRequestsHtml=function(){return signFix(_medReq0());};
var _signA0=A.sign;
A.sign=function(f,form){if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has leído la información.','error');return stay('firmar');}
  if(noNorm(f.eno)!==noNorm(me().no)){flash('El número de empleado no coincide con tu cuenta. Escribe tu número y tu PIN para firmar.','error');return stay('firmar');}
  return _signA0(f,form);};
A.medsign=function(f,form){var cid=+form.dataset.id,u=me();
  if(!f.decision){flash('Elige si autorizas o no el reconocimiento médico.','error');return stay();}
  if(!form.querySelector('[name=read]').checked){flash('Marca la casilla para confirmar que has leído la información.','error');return stay();}
  if(consentOf(cid,u.id)){flash('Ya habías firmado esta autorización.','success');return stay();}
  var b=form.querySelector('button');if(b)b.disabled=true;
  signCheck(f).then(function(r){
    if(r==='no'){if(b)b.disabled=false;flash('El número de empleado no coincide con tu cuenta. Escribe tu número y tu PIN para firmar.','error');return stay();}
    if(r!=='ok'){if(b)b.disabled=false;flash('El PIN no es correcto. Escribe tu PIN para firmar.','error');return stay();}
    S.consents.push({id:nextId(),cid:cid,eid:u.id,decision:f.decision==='renuncio'?'renuncio':'acepto',at:nowStr()});
    flash(f.decision==='renuncio'?'Firma registrada: has renunciado al reconocimiento médico. RR. HH. ya lo tiene.':'Firma registrada: has autorizado el reconocimiento médico. RR. HH. ya lo tiene.','success');stay();
  },function(e){if(b)b.disabled=false;flash('No se ha podido comprobar el PIN: '+((e&&e.message)||e),'error');stay();});};

