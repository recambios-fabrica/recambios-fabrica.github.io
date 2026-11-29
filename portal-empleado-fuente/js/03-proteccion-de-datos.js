/* ---------- protección de datos ---------- */
function signatureOf(eid){return S.signatures.filter(function(x){return x.eid===eid&&x.version===PRIVACY_VERSION;})[0]||null;}
function fechaHora(s){if(!s)return '';var p=String(s).split('T'),d=p[0].split('-');return d[2]+'/'+d[1]+'/'+d[0]+' a las '+(p[1]||'');}
function privacySummary(){var act=S.employees.filter(function(e){return e.active;}).sort(function(a,b){return a.name<b.name?-1:1;}),pend=act.filter(function(e){return !signatureOf(e.id);});return {total:act.length,signed:act.length-pend.length,pending:pend};}
function vPrivacy(pub){
  var sig=pub?null:signatureOf(me().id);
  var h='<div class="privacy-heading"><span class="eyebrow">PRIVACIDAD · RGPD Y LOPDGDD</span><h1>Información sobre protección de datos</h1><p class="muted">Cómo trata García de Pou tus datos personales en el portal del empleado · Versión '+PRIVACY_VERSION+'</p>'+(pub?'<p><a href="#" data-act="closeprivacy">← Volver al acceso</a></p>':'')+'</div>';
  if(!pub)h+=sig?'<div class="privacy-status is-signed">✅ <b>Firmado el '+fechaHora(sig.at)+'</b> · versión '+sig.version+'. RR. HH. tiene constancia de que has recibido esta información.</div>':'<div class="privacy-status is-pending">✍️ <b>Antes de usar el portal, lee esta información y fírmala al final.</b> Es obligatorio para todo el personal.</div>';
  h+=PRIVACY_BODY;
  if(!pub&&!sig)h+='<section class="card privacy-sign" id="firmar"><h2>Firma</h2><form data-a="sign"><label class="check privacy-check"><input type="checkbox" name="read" required> Declaro que he leído y entendido esta información sobre el tratamiento de mis datos personales en el portal, y me comprometo a usar mi acceso de forma personal y a guardar confidencialidad sobre la información de otras personas a la que pueda acceder.</label><label for="sign-pin">Escribe tu PIN para firmar</label><input id="sign-pin" type="password" name="pin" inputmode="numeric" minlength="4" maxlength="6" required autocomplete="off"><button class="primary">Firmar y entrar al portal</button><p class="muted privacy-sign-note">Se guardará la fecha y hora de tu firma y la versión del documento. Podrás volver a consultarlo siempre desde «Mis datos».</p></form></section>';
  return h;
}

