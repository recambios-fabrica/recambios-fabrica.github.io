/* ===== 39) Ayuda y preguntas frecuentes ===== */
var FAQ=[
 ['all','¿Cómo entro en el portal?','Con tu número de empleado y tu PIN de 6 cifras. La primera vez RR. HH. te da un PIN provisional y el portal te pide cambiarlo por uno tuyo.'],
 ['all','He olvidado mi PIN, ¿qué hago?','Pide a RR. HH. que te lo restablezca. Te darán un PIN provisional y tendrás que cambiarlo al entrar. Nadie más puede ver tu PIN.'],
 ['emp','¿Cómo pido vacaciones o un permiso?','Entra en «Solicitar ausencias», elige el tipo y las fechas y envíalo. Cuando RR. HH. lo apruebe o lo rechace te llegará un aviso.'],
 ['emp','¿Cómo comunico una baja médica?','En «Solicitar ausencias» elige «Baja médica» y sube una foto de la copia del parte para la empresa. No subas nunca la copia que lleva el diagnóstico.'],
 ['emp','¿Dónde veo mis nóminas?','En «Nóminas». Puedes abrirlas y descargarlas en PDF. Te llega un aviso cuando hay una nueva.'],
 ['emp','¿Cómo hablo con RR. HH.?','Abre un ticket en «Tickets a RRHH». Te responderán por ahí y te llegará un aviso con la respuesta.'],
 ['all','¿Cómo activo los avisos en el móvil?','En «Mis datos», apartado «Avisos», pulsa «Activar avisos en este dispositivo». En iPhone, primero añade el portal a la pantalla de inicio desde Safari y ábrelo desde ese icono.'],
 ['all','¿Puedo tener el portal como una aplicación?','Sí. En Android, Chrome te ofrece «Instalar aplicación». En iPhone, en Safari pulsa Compartir y luego «Añadir a pantalla de inicio».'],
 ['emp','¿Cómo firmo un documento?','En «Documentos para firmar» ábrelo, léelo, marca la casilla y escribe tu número de empleado y tu PIN. Una firma hecha ya no se puede cambiar.'],
 ['emp','¿Las encuestas son anónimas?','Si la encuesta pone «Anónima», nadie puede ver qué has respondido tú. RR. HH. solo ve resultados de grupos de 5 personas o más.'],
 ['emp','¿Qué es la evaluación del desempeño?','Primero te puntúas tú y después lo hace tu encargado. Luego ves las dos notas, puedes dejar un comentario y confirmas con tu número y PIN que la has leído. Confirmarla no quiere decir que estés de acuerdo.'],
 ['all','¿Quién ve mis datos?','Tus datos personales, nóminas, ausencias y documentos solo los ves tú y RR. HH. Tu encargado solo ve lo necesario para organizar el trabajo de su sección. Tienes todo el detalle en «Información sobre protección de datos».'],
 ['all','¿Para qué sirve el Asistente?','Responde dudas sobre el convenio, el portal y los trámites. Nunca da datos de otras personas. Para tu caso concreto, pregunta a RR. HH.'],
 ['all','¿Puedo cambiar el idioma?','Sí. Arriba tienes el selector: castellano, català o English.'],
 ['sup','¿Qué veo como encargado o director?','Las ausencias de hoy de tus secciones, las peticiones de sábados para dar el visto bueno o autorizar, las evaluaciones de tu gente y sus planes de acogida.'],
 ['hr','¿Cómo doy de alta a una persona?','En «Empleados», apartado «Alta manual de empleado», o importando un Excel. Se genera un PIN provisional que puedes imprimir. Después crea su plan en «Acogida».'],
 ['hr','¿Cómo restablezco un PIN?','En «Empleados» abre la ficha de la persona y pulsa «Restablecer PIN». Dale el nuevo PIN en mano.'],
 ['hr','¿Hay copias de seguridad?','Sí. Se hace una cada noche y se guardan las 30 últimas. En tu Inicio puedes hacer una copia ahora o descargar cualquiera.'],
 ['hr','¿Cómo envío un documento para firmar o una encuesta?','En «Documentos para firmar» o «Encuestas» crea uno nuevo y elige a quién va. Para probar, envíalo antes solo a tu número de empleado.'],
 ['hr','¿Quién puede ver los resultados de las encuestas?','Solo RR. HH. En las anónimas no se guarda quién ha respondido qué, y los grupos de menos de 5 personas no se muestran.']];
function faqFor(){var r=role();return FAQ.filter(function(f){return f[0]==='all'||(f[0]==='emp'&&(r==='employee'||r==='committee'))||(f[0]==='sup'&&(r==='sup'||r==='dir'))||(f[0]==='hr'&&r==='hr');});}
function vAyuda(){var list=faqFor();
  return '<div class="card-title-row"><div><h1>Ayuda</h1><p class="muted">Respuestas a las dudas más habituales. Si no encuentras la tuya, pregunta al Asistente o abre un ticket a RR. HH.</p></div></div>'+
    '<section class="card"><input class="ev-search" id="faqq" placeholder="Buscar una duda" data-inp="faq"><div class="faq">'+list.map(function(f){return '<details class="faq-i"><summary>'+esc(f[1])+'</summary><p>'+esc(f[2])+'</p></details>';}).join('')+'</div><p class="muted faq-none" hidden>No hay ninguna pregunta con esas palabras.</p></section>'+
    '<section class="card faq-more"><div><b>¿Sigues con dudas?</b><p class="muted">El Asistente responde al momento. Para algo de tu caso concreto, abre un ticket.</p></div><div class="bk-btns">'+((role()==='employee'||role()==='committee')?'<button data-go="tickets">Abrir un ticket a RR. HH.</button>':'')+'<button class="ghost" data-go="privacidad">Protección de datos</button></div></section>';}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.getAttribute||t.getAttribute('data-inp')!=='faq')return;
  var q=t.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),n=0;
  document.querySelectorAll('.faq-i').forEach(function(d){var ok=!q||d.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').indexOf(q)>=0;d.hidden=!ok;if(ok)n++;if(q&&ok)d.open=true;});
  var no=document.querySelector('.faq-none');if(no)no.hidden=n>0;});
VIEWS.ayuda=[vAyuda,['employee','hr','committee','sup','dir']];
NAV_IC.ayuda='<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>';
var _layoutHelp=layout;layout=function(c){var h=_layoutHelp(c);if(h.indexOf('data-go="misdatos"')<0)return h;
  var link='<a href="#" data-go="ayuda">'+navIc('ayuda')+'Ayuda</a>';
  h=h.replace('</nav>',link+'</nav>');var m=h.indexOf('<details class="mobile-more">');if(m>=0){var e=h.indexOf('</details>',m);if(e>m)h=h.slice(0,e)+link+h.slice(e);}
  h=navSwitchLast(h,'<nav>','</nav>');h=navSwitchLast(h,'<details class="mobile-more">','</details>');return h;};

