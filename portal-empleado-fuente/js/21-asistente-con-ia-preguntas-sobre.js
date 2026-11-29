/* ===== 28) Asistente con IA (preguntas sobre convenio, portal y procedimientos) ===== */
var ASIS={open:false,msgs:[],busy:false};
var ASIS_TX={
  es:{btn:'Asistente',title:'Asistente del portal',sub:'Pregunta sobre el convenio, el portal o cómo hacer un trámite.',ph:'Escribe tu pregunta…',send:'Enviar',clear:'Nueva conversación',close:'Cerrar',
      warn:'Respuestas generadas por IA: pueden tener errores. Para tu caso personal (nómina, vacaciones, turnos) pregunta a RR. HH. No escribas datos personales.',
      think:'Pensando…',err:'No se ha podido conectar con el asistente.',hi:'¡Hola! Soy el asistente del portal. ¿En qué te ayudo?',
      sug:['¿Cuántos días de vacaciones tengo?','¿Cuándo se cobran las pagas extra?','¿Cómo pido un día de asuntos propios?','¿Cómo adjunto el justificante médico?','¿Cuánto es el plus de nocturnidad?']},
  ca:{btn:'Assistent',title:'Assistent del portal',sub:'Pregunta sobre el conveni, el portal o com fer un tràmit.',ph:'Escriu la teva pregunta…',send:'Envia',clear:'Conversa nova',close:'Tanca',
      warn:'Respostes generades per IA: poden tenir errors. Per al teu cas personal (nòmina, vacances, torns) pregunta a RH. No escriguis dades personals.',
      think:'Pensant…',err:"No s'ha pogut connectar amb l'assistent.",hi:"Hola! Sóc l'assistent del portal. En què et puc ajudar?",
      sug:['Quants dies de vacances tinc?','Quan es cobren les pagues extra?','Com demano un dia d\'assumptes propis?','Com adjunto el justificant mèdic?','Quant és el plus de nocturnitat?']},
  en:{btn:'Assistant',title:'Portal assistant',sub:'Ask about the collective agreement, the portal or how to do a procedure.',ph:'Type your question…',send:'Send',clear:'New chat',close:'Close',
      warn:'AI-generated answers may contain mistakes. For your own case (payslip, holidays, shifts) ask HR. Do not write personal data.',
      think:'Thinking…',err:'Could not reach the assistant.',hi:"Hi! I'm the portal assistant. How can I help?",
      sug:['How many days of holiday do I get?','When are the extra payments paid?','How do I request a personal day?','How do I attach a medical note?','How much is the night shift bonus?']}
};
function asisT(){return ASIS_TX[LANG]||ASIS_TX[LANG==='ca'?'ca':(LANG==='es'?'es':'en')]||ASIS_TX.es;}
function asisMd(s){var h=esc(s);
  h=h.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>');
  var L=h.split('\n'),o='',inl=false;
  L.forEach(function(l){var m=l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    if(m){if(!inl){o+='<ul>';inl=true;}o+='<li>'+m[1]+'</li>';}
    else{if(inl){o+='</ul>';inl=false;}if(/^\s*\|/.test(l)){o+='<div class="asis-row">'+l.replace(/^\s*\||\|\s*$/g,'').split('|').map(function(c){return '<span>'+c.trim()+'</span>';}).join('')+'</div>';}
      else if(/^\s*#{1,4}\s/.test(l))o+='<b>'+l.replace(/^\s*#+\s*/,'')+'</b><br>';else if(l.trim())o+=l+'<br>';else o+='<br>';}});
  if(inl)o+='</ul>';
  return o.replace(/<div class="asis-row">(<span>[\s:-]*<\/span>)+<\/div>/g,'').replace(/(<br>){2,}/g,'<br>').replace(/<br>$/,'');}
function asisEl(){var w=document.getElementById('asis');if(w)return w;
  w=document.createElement('div');w.id='asis';w.className='no-tr';document.body.appendChild(w);
  w.addEventListener('click',function(e){var b=e.target.closest('[data-asis]');if(!b)return;e.preventDefault();var a=b.getAttribute('data-asis');
    if(a==='open'){ASIS.open=true;asisDraw();setTimeout(function(){var i=document.getElementById('asis-in');if(i)i.focus();},30);}
    else if(a==='close'){ASIS.open=false;asisDraw();}
    else if(a==='clear'){if(ASIS.busy)return;ASIS.msgs=[];asisDraw();}
    else if(a==='sug'){asisSend(b.textContent);}
    else if(a==='send'){var i=document.getElementById('asis-in');if(i&&i.value.trim()){var v=i.value;i.value='';asisSend(v);}}});
  w.addEventListener('keydown',function(e){if(e.target.id==='asis-in'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();var i=e.target;if(i.value.trim()){var v=i.value;i.value='';asisSend(v);}}
    if(e.key==='Escape'){ASIS.open=false;asisDraw();}});
  return w;}
function asisDraw(){var w=asisEl(),t=asisT(),on=!!(S&&S.session&&MODE!=='loading'&&!S.session.must);
  w.style.display=on?'':'none';if(!on){ASIS.open=false;}
  if(!ASIS.open){w.innerHTML='<button class="asis-fab" data-asis="open" aria-label="'+esc(t.title)+'">💬 <span>'+esc(t.btn)+'</span></button>';return;}
  var list=ASIS.msgs.map(function(m){return '<div class="asis-m '+(m.role==='user'?'me':'ai')+(m.err?' err':'')+'">'+(m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):asisMd(m.content))+'</div>';}).join('');
  if(!ASIS.msgs.length)list='<div class="asis-m ai">'+esc(t.hi)+'</div><div class="asis-sug">'+t.sug.map(function(s){return '<button data-asis="sug">'+esc(s)+'</button>';}).join('')+'</div>';
  if(ASIS.busy)list+='<div class="asis-m ai busy"><span class="asis-dots"><i></i><i></i><i></i></span> '+esc(t.think)+'</div>';
  var keep=document.getElementById('asis-in'),val=keep?keep.value:'';
  w.innerHTML='<div class="asis-panel" role="dialog" aria-label="'+esc(t.title)+'"><div class="asis-h"><div><b>💬 '+esc(t.title)+'</b><small>'+esc(t.sub)+'</small></div>'+
    '<div class="asis-hb">'+(ASIS.msgs.length?'<button data-asis="clear" title="'+esc(t.clear)+'">↺</button>':'')+'<button data-asis="close" title="'+esc(t.close)+'" aria-label="'+esc(t.close)+'">✕</button></div></div>'+
    '<div class="asis-list" id="asis-list">'+list+'</div><p class="asis-warn">'+esc(t.warn)+'</p>'+
    '<div class="asis-f"><textarea id="asis-in" rows="1" maxlength="800" placeholder="'+esc(t.ph)+'"></textarea><button class="primary" data-asis="send"'+(ASIS.busy?' disabled':'')+'>'+esc(t.send)+'</button></div></div>';
  var i=document.getElementById('asis-in');if(i){i.value=val;}
  var l=document.getElementById('asis-list');if(l)l.scrollTop=l.scrollHeight;}
async function asisSend(q){q=String(q||'').trim();if(!q||ASIS.busy)return;var t=asisT();
  ASIS.msgs.push({role:'user',content:q});ASIS.busy=true;asisDraw();
  try{
    var r=await realFetch(URL0+'/functions/v1/asistente',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+(AUTH?await token():KEY),'Content-Type':'application/json'},
      body:JSON.stringify({messages:ASIS.msgs.filter(function(m){return !m.err;}).slice(-8).map(function(m){return {role:m.role,content:m.content};}),role:role(),lang:LANG})});
    var j=null;try{j=await r.json();}catch(e){}
    if(r.ok&&j&&j.answer)ASIS.msgs.push({role:'assistant',content:j.answer});
    else ASIS.msgs.push({role:'assistant',content:(j&&j.error)||t.err,err:true});
  }catch(e){ASIS.msgs.push({role:'assistant',content:t.err,err:true});}
  ASIS.busy=false;asisDraw();var i=document.getElementById('asis-in');if(i&&ASIS.open&&window.innerWidth>720)i.focus();}
(function(){var last='';setInterval(function(){var k=(S&&S.session?S.session.eid+'|'+S.session.must:'-')+'|'+MODE+'|'+LANG;if(k!==last){if(last&&last.split('|')[0]!==k.split('|')[0])ASIS.msgs=[];last=k;asisDraw();}},700);})();

