/* ===== 33) Privacidad al día (avisos, IA, copias, proveedores) y aviso sobre el parte de baja ===== */
PRIVACY_VERSION='2026-11.2';
(function(){var b=PRIVACY_BODY;function r(a,c){if(b.indexOf(a)<0){try{console.warn('privacidad: no encontrado',a.slice(0,40));}catch(e){}return;}b=b.replace(a,c);}
  r('<li>Datos técnicos de acceso para la seguridad del portal:',
    '<li>Ausencias, permisos y bajas médicas, con los justificantes que adjuntes. Del parte de baja solo se debe subir la copia para la empresa, que no incluye el diagnóstico.</li>'+
    '<li>Si lo activas tú: tu correo electrónico personal y el permiso de notificaciones de tu móvil u ordenador, solo para enviarte avisos del portal.</li>'+
    '<li>Las preguntas que escribas al asistente del portal. No se guardan y no se envían tus datos personales con ellas.</li>'+
    '<li>Datos técnicos de acceso para la seguridad del portal:');
  r('y proteger el portal frente a accesos indebidos.','avisarte de los cambios en tus solicitudes si lo pides, responder dudas generales con el asistente, hacer copias de seguridad diarias y proteger el portal frente a accesos indebidos.');
  r('(art. 9.2.b del RGPD).','(art. 9.2.b del RGPD). Lo mismo para las bajas médicas, que se tratan para cumplir las obligaciones laborales y de Seguridad Social.</li><li>Tu consentimiento para los avisos por correo y en el móvil (art. 6.1.a del RGPD): son opcionales y puedes retirarlos cuando quieras en «Mis datos».');
  var i=b.indexOf('<li>Proveedores que prestan servicios'),j=b.indexOf('</li>',i);
  if(i>=0&&j>i)b=b.slice(0,i)+'<li>Proveedores que prestan servicios técnicos a la empresa, solo con los datos necesarios: Supabase (base de datos, archivos y copias de seguridad), Brevo (envío de avisos por correo, en la UE), Groq (asistente: solo recibe el texto de las preguntas), los servicios de notificaciones del navegador (Google, Apple o Mozilla; reciben el aviso cifrado) y GitHub (aloja la página web, sin datos personales).'+b.slice(j);
  i=b.indexOf('Transferencias fuera del Espacio Económico Europeo:');j=b.indexOf('</p>',i);
  if(i>=0&&j>i)b=b.slice(0,i)+'Transferencias fuera del Espacio Económico Europeo: el asistente (Groq) y GitHub están en Estados Unidos; al asistente solo se envía el texto de las preguntas. La base de datos está en la Unión Europea (Fráncfort, Alemania).'+b.slice(j);
  r('Los registros de intentos de acceso fallidos se borran a las 24 horas.','Los registros de intentos de acceso fallidos se borran a las 24 horas; las copias de seguridad, a los 30 días; los avisos enviados, a los 30 días; las preguntas al asistente no se guardan.');
  PRIVACY_BODY=b;})();
/* Aviso al adjuntar justificantes: nunca diagnósticos */
var _lvFileInput0=lvFileInput;lvFileInput=function(nm){return _lvFileInput0(nm)+'<p class="lv-medhint">🩺 Si es una baja o una cita médica, sube solo el justificante o la <b>copia del parte para la empresa</b>. No subas informes con diagnóstico.</p>';};

