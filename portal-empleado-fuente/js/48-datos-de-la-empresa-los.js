/* ===== 48) Datos de la empresa (los edita RR. HH. en «Mis datos»; se usan en cartas, certificados e informes) ===== */
SHARED.push('company');
var CO_DEF={name:'GARCIA DE POU, S.A.',cif:'A17060864',address:'Ctra. de Navata a Ordis, s/n',cp:'17772',city:'Ordis',province:'Girona',center:'Ordis',
  activity:'Manipulados de papel y cartón',phone:'972 50 72 50',email:'',web:'',rep:'',repRole:'',ccc:'',spa:''};
var CO_FIELDS=[['name','Razón social',1],['cif','CIF',1],['address','Dirección',1],['cp','Código postal'],['city','Población',1],['province','Provincia'],['center','Centro de trabajo'],
  ['activity','Actividad'],['phone','Teléfono'],['email','Correo electrónico'],['web','Web'],['rep','Representante legal'],['repRole','Cargo del representante'],['ccc','Código de cuenta de cotización'],['spa','Servicio de prevención / mutua']];
function CO(){var x=(S.company||[]).filter(function(c){return +c.id===1;})[0]||{},o={};Object.keys(CO_DEF).forEach(function(k){o[k]=(x[k]!==undefined&&String(x[k]).trim()!=='')?String(x[k]):CO_DEF[k];});return o;}
function coName(){return CO().name;}
function coCif(){var c=CO().cif.replace(/[\s-]/g,'');return c?c.charAt(0)+'-'+c.slice(1):'';}
function coAddr1(){return CO().address;}
function coAddr2(){var c=CO();return (c.cp?c.cp+' ':'')+c.city+(c.province&&c.province!==c.city?' ('+c.province+')':'');}
function coLine(){var c=CO();return c.name+' – '+c.address+' - '+coAddr2()+(c.phone?' – Tel: '+c.phone:'');}
function coPlace(){var c=CO();return c.center||c.city;}
function coCard(){var c=CO(),x=(S.company||[]).filter(function(c){return +c.id===1;})[0];
  var mod=(x&&x.updated?'<p class="muted" style="font-size:13px;margin:10px 0 0"><span>Última modificación:</span> <span class="no-tr">'+esc(x.updated)+(x.by?' · '+esc(x.by):'')+'</span></p>':'');
  if(!S.ui.coEdit){
    var rows=CO_FIELDS.filter(function(d){return c[d[0]];}).map(function(d){return '<div style="padding:6px 0;border-bottom:1px solid #eef2f6"><small class="muted" style="display:block;font-size:12px">'+d[1]+'</small><b class="no-tr" style="font-weight:600">'+esc(c[d[0]])+'</b></div>';}).join('');
    return '<section class="card"><div class="card-title-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">🏢 Datos de la empresa</h2><button class="ghost" data-act="coedit">✏️ Editar</button></div>'+
      (S.ui.coSaved&&Date.now()-S.ui.coSaved<8000?'<p style="margin:10px 0 0;padding:8px 12px;border-radius:9px;background:#ecfdf3;color:#067647;font-weight:600">✅ <span>Guardado. Ya sale en todos los documentos.</span></p>':'')+
      '<div class="grid two" style="gap:0 24px;margin-top:8px">'+rows+'</div>'+mod+'</section>';}
  var f=function(d){return '<div><label for="co_'+d[0]+'">'+d[1]+'</label><input id="co_'+d[0]+'" name="'+d[0]+'" maxlength="140"'+(d[2]?' required':'')+' value="'+esc(c[d[0]]||'')+'"'+(d[0]==='cif'?' style="text-transform:uppercase"':'')+'></div>';};
  return '<section class="card"><h2>🏢 Datos de la empresa</h2><p class="muted">Salen en las cartas al trabajador, certificados de formación, informes de accidentes, peticiones de ropa y EPIs y demás documentos que imprime el portal. Cámbialos aquí y se actualizan en todos.</p>'+
    '<form data-a="cosave"><div class="grid two">'+CO_FIELDS.map(f).join('')+'</div>'+mod+'<div class="bk-btns"><button class="primary">Guardar datos de la empresa</button><button type="button" class="ghost" data-act="coeditx">Cancelar</button></div></form></section>';}
C.coedit=function(){S.ui.coEdit=1;stay();};C.coeditx=function(){S.ui.coEdit=0;stay();};
setInterval(function(){if(S.ui&&S.ui.coSaved&&Date.now()-S.ui.coSaved>8000&&S.ui.view==='misdatos'){S.ui.coSaved=0;var a=document.activeElement;if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))render();}},3000);
A.cosave=function(f){if(role()!=='hr')return;var o={id:1,updated:nowStr(),by:(me()||{}).name||''};
  CO_FIELDS.forEach(function(d){o[d[0]]=String(f[d[0]]||'').trim();});o.cif=o.cif.toUpperCase().replace(/\s/g,'');
  if(!o.name||!o.cif||!o.address||!o.city){flash('Rellena al menos la razón social, el CIF, la dirección y la población.','error');return stay();}
  if(!/^[A-Z]-?\d{7}[0-9A-Z]$/.test(o.cif)&&!/^\d{8}[A-Z]$/.test(o.cif)){if(!confirm('El CIF «'+o.cif+'» no tiene el formato habitual (letra + 8 cifras). ¿Guardarlo igualmente?'))return;}
  S.company=[o];S.ui.coSaved=Date.now();S.ui.coEdit=0;flash('Datos de la empresa guardados. Ya salen en los documentos.','success');stay();};
var _vMisCo=VIEWS.misdatos[0];VIEWS.misdatos[0]=function(){var h=_vMisCo.apply(this,arguments);if(role()!=='hr'||(typeof admReal==='function'&&admReal()))return h;
  /* la cuenta de RR. HH. no es una persona: solo datos de la empresa, PIN y avisos */
  var d=document.createElement('div');d.innerHTML=h;var keep=[];[].slice.call(d.querySelectorAll('section')).forEach(function(sc){var t=(sc.querySelector('h2')||{}).textContent||'';
    if(/Cambiar PIN|Avisos/.test(t)&&!keep.some(function(k){return k.contains(sc);}))keep.push(sc);});
  return '<h1>Mis datos</h1><p class="muted">Datos de la empresa y acceso de la cuenta de RR. HH.</p>'+coCard()+keep.map(function(k){return k.outerHTML;}).join('');};

/* ===== 49) Nóminas (RR. HH.): por persona, con buscador =====
   Antes el cuadro «Nóminas por año» juntaba las de todos y parecía que una nómina era para toda la plantilla.
   Cada nómina siempre ha sido privada (solo la ve su titular y RR. HH.); ahora la pantalla lo deja claro. */
function psEmps(){return S.employees.filter(function(e){return e.active!==0&&isStaffRole(e.role||'employee');}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});}
function psLabel(e){return (e.no||'')+' · '+(e.name||'');}
function psFind(q){q=String(q||'').trim();if(!q)return null;var L=psEmps(),n=q.split('·')[0].trim();
  var x=L.filter(function(e){return psLabel(e)===q;})[0]||L.filter(function(e){return noNorm(e.no)===noNorm(n);})[0];if(x)return x;
  var t=normTxt(q),m=L.filter(function(e){return normTxt(e.name).indexOf(t)>=0;});return m.length===1?m[0]:null;}
function normTxt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function psDatalist(){return '<datalist id="ps-emps">'+psEmps().map(function(e){return '<option value="'+esc(psLabel(e))+'"></option>';}).join('')+'</datalist>';}
function psLink(p,txt){return '<a href="#" data-act="pdf" data-path="'+esc(p.path||'')+'" data-name="'+esc(p.file)+'" data-t="Nómina · '+esc(p.period)+'">'+txt+'</a>';}
function vNominasHr(){
  var sel=S.ui.psEmp?byId(S.employees,+S.ui.psEmp):null,yearSel=S.ui.payYear||today().getFullYear(),q=normTxt(S.ui.psQ||'');
  var all=S.payslips.slice().sort(function(a,b){return String(b.created||'')<String(a.created||'')?-1:1;});
  var h='<div class="pay-heading"><div><span class="eyebrow">DOCUMENTACIÓN PERSONAL</span><h1>Gestión de nóminas</h1><p class="muted">Cada nómina es privada: solo la ve la persona a la que se la asignas y RR. HH. Nadie más de la plantilla.</p></div></div>'+psDatalist()+
  '<section class="card pay-upload"><h2>＋ Cargar nómina</h2><p class="muted">Busca al trabajador por nombre o nº, escribe el periodo (por ejemplo: Octubre 2026) y adjunta su PDF.</p><form data-a="payslip"><div class="pay-form-grid">'+
    '<div><label for="ps-who">Trabajador</label><input id="ps-who" name="employee_q" list="ps-emps" required autocomplete="off" placeholder="🔎 Escribe nombre o nº…" value="'+(sel?esc(psLabel(sel)):'')+'"></div>'+
    '<div><label for="ps-per">Mes y año</label><input id="ps-per" name="period" placeholder="Octubre 2026" required></div><div><label for="ps-pdf">Archivo PDF</label><input id="ps-pdf" type="file" name="pdf" accept="application/pdf" required></div><div class="pay-submit"><button class="primary">Publicar nómina</button></div></div></form></section>';
  /* nóminas de una persona */
  h+='<section class="card pay-calendar-card"><div class="pay-calendar-head"><div><h2>Nóminas de una persona</h2><p class="muted">Busca a alguien para ver sus nóminas mes a mes.</p></div></div>'+
    '<form data-a="psemp" class="row wrap" style="gap:8px;align-items:end"><div style="flex:1;min-width:220px"><input name="q" list="ps-emps" autocomplete="off" placeholder="🔎 Nombre o nº de operario" value="'+(sel?esc(psLabel(sel)):'')+'"></div><button class="primary">Ver</button>'+(sel?'<button type="button" class="ghost" data-act="psclear">Quitar</button>':'')+'</form>';
  if(sel){var rows=all.filter(function(p){return +p.eid===+sel.id;}),avail={},years={};years[yearSel]=1;years[today().getFullYear()]=1;
    rows.forEach(function(r){var pp=parsePeriod(r.period);if(!pp)return;years[pp[0]]=1;if(pp[0]===yearSel&&!avail[pp[1]])avail[pp[1]]=r;});
    var other=rows.filter(function(r){return !parsePeriod(r.period);});
    h+='<div class="pay-calendar-head" style="margin-top:14px"><div><h3 class="no-tr" style="margin:0">'+esc(sel.name)+' <small class="muted">nº '+esc(sel.no)+'</small></h3></div><div class="year-picker"><label for="year">Año</label><select id="year" data-act="year">'+Object.keys(years).sort().map(function(y){return '<option value="'+y+'"'+(+y===yearSel?' selected':'')+'>'+y+'</option>';}).join('')+'</select></div></div>'+
      '<div class="pay-month-grid">'+MONTHS.map(cap).map(function(mn,i){var d=avail[i+1];return d?'<a class="pay-month available" href="#" data-act="pdf" data-path="'+esc(d.path||'')+'" data-name="'+esc(d.file)+'" data-t="Nómina · '+esc(d.period)+'"><span class="pay-month-icon">📄</span><strong>'+mn+'</strong><small>Disponible · Ver nómina</small></a>':'<div class="pay-month pending"><span class="pay-month-icon">◷</span><strong>'+mn+'</strong><small>Sin nómina</small></div>';}).join('')+'</div>'+
      (other.length?'<p class="muted">Otros documentos sin mes reconocible: '+other.map(function(p){return psLink(p,esc(p.period));}).join(', ')+'</p>':'');}
  h+='</section>';
  /* últimas publicadas, con buscador */
  var list=all.filter(function(p){if(!q)return true;var e=byId(S.employees,p.eid)||{};return normTxt(e.name+' '+e.no+' '+p.period).indexOf(q)>=0;});
  h+='<section class="card"><div class="card-title-row"><div><h2>Últimas nóminas publicadas</h2><p class="muted">'+all.length+' en total.</p></div></div>'+
    '<input id="psq" placeholder="🔎 Buscar por nombre, nº o mes" value="'+esc(S.ui.psQ||'')+'" autocomplete="off" style="margin-bottom:10px">'+
    '<div id="ps-list">'+(list.slice(0,40).map(function(p){var e=byId(S.employees,p.eid)||{};return '<div class="row"><div><b>'+esc(p.period)+'</b><p class="no-tr">'+esc(e.name||'')+' · '+esc(e.no||'')+'</p></div>'+psLink(p,'Ver PDF')+'</div>';}).join('')||'<p class="muted">'+(all.length?'Nada coincide con la búsqueda.':'Todavía no hay nóminas cargadas.')+'</p>')+
    (list.length>40?'<p class="muted">Se muestran 40 de '+list.length+'. Afina la búsqueda.</p>':'')+'</div></section>';
  return h;}
var _vNomPs=VIEWS.nominas[0];VIEWS.nominas[0]=function(){return role()==='hr'?vNominasHr():_vNomPs.apply(this,arguments);};
A.psemp=function(f){var e=psFind(f.q);if(!e){flash('No encuentro a esa persona. Elige una de la lista.','error');return stay();}S.ui.psEmp=e.id;stay();};
C.psclear=function(){S.ui.psEmp=0;stay();};
var _payslipPs=A.payslip;A.payslip=function(f,form){if(f.employee_q!==undefined&&!f.employee_id){var e=psFind(f.employee_q);
    if(!e){flash('Elige el trabajador de la lista (escribe su nombre o nº).','error');return;}
    f.employee_id=String(e.id);
    if(!confirm('¿Publicar la nómina «'+String(f.period||'').trim()+'» para '+e.name+' (nº '+e.no+')?\n\nSolo la verá esa persona y RR. HH.'))return;
    S.ui.psEmp=e.id;}
  return _payslipPs(f,form);};
document.addEventListener('input',function(ev){var t=ev.target;if(!t||t.id!=='psq')return;S.ui.psQ=t.value;var pos=t.selectionStart;clearTimeout(window.__psT);
  window.__psT=setTimeout(function(){var box=document.getElementById('ps-list');if(!box)return;var tmp=document.createElement('div');tmp.innerHTML=vNominasHr();var nb=tmp.querySelector('#ps-list');if(nb){box.innerHTML=nb.innerHTML;if(typeof trDom==='function')trDom(box);}},150);});

/* ===== 50) Nóminas en bloque: un PDF con todas (o varios PDF) → se reparten solas =====
   Todo se hace en el navegador de RR. HH.: el PDF no sale del ordenador hasta que se publica cada nómina en la carpeta privada de su titular. */
var PSB_FILES=[],PSB_LIBS=null;
function psbLibs(){if(PSB_LIBS)return PSB_LIBS;
  PSB_LIBS=Promise.all([
    import(new URL('lib/pdf.min.mjs',location.href).href).then(function(m){m.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.min.mjs',location.href).href;return m;}),
    window.PDFLib?Promise.resolve(window.PDFLib):new Promise(function(ok,ko){var s=document.createElement('script');s.src=new URL('lib/pdf-lib.min.js',location.href).href;s.onload=function(){ok(window.PDFLib);};s.onerror=function(){ko(new Error('No se ha podido cargar el lector de PDF'));};document.head.appendChild(s);})
  ]).catch(function(e){PSB_LIBS=null;throw e;});return PSB_LIBS;}
var PSB_STOP={DE:1,DEL:1,LA:1,LAS:1,LOS:1,Y:1,I:1,EL:1,FICTICIO:1,FICTICIA:1};
function psbNorm(s){return ' '+String(s||'').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9Ñ]+/g,' ').trim()+' ';}
function psbToks(name){return psbNorm(name).trim().split(' ').filter(function(t){return t.length>1&&!PSB_STOP[t];});}
var PSB_MES={ENERO:1,GENER:1,FEBRERO:2,FEBRER:2,MARZO:3,MARC:3,ABRIL:4,MAYO:5,MAIG:5,JUNIO:6,JUNY:6,JULIO:7,JULIOL:7,AGOSTO:8,AGOST:8,SEPTIEMBRE:9,SETIEMBRE:9,SETEMBRE:9,OCTUBRE:10,NOVIEMBRE:11,NOVEMBRE:11,DICIEMBRE:12,DESEMBRE:12};
function psbPeriod(t){var m=/ (ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|SETIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE|GENER|FEBRER|MARC|MAIG|JUNY|JULIOL|AGOST|SETEMBRE|NOVEMBRE|DESEMBRE) (DE )?(20\d\d) /.exec(t);
  if(m)return cap(MONTHS[PSB_MES[m[1]]-1])+' '+m[3];
  m=/ 0?1 (0?[1-9]|1[0-2]) (20\d\d) (A|AL|HASTA|-)? ?(2[89]|3[01]) \1 \2 /.exec(t);if(m)return cap(MONTHS[+m[1]-1])+' '+m[2];
  return '';}
function psbMatch(t,emps){var best=null,second=null;
  emps.forEach(function(e){var tk=e._tk;if(!tk.length)return;var hit=tk.filter(function(x){return t.indexOf(' '+x+' ')>=0;}).length;
    var full=hit===tk.length,near=tk.length>=3&&hit>=tk.length-1;if(!full&&!near)return;
    var no=String(e.no||'').replace(/^0+/,''),nohit=no&&new RegExp(' 0*'+no+' ').test(t);
    var sc=hit*10+(full?50:0)+(nohit?5:0)+tk.length;var r={e:e,sc:sc,full:full};
    if(!best||sc>best.sc){second=best;best=r;}else if(!second||sc>second.sc)second=r;});
  if(!best)return null;
  return {e:best.e,ok:best.full&&!(second&&second.sc===best.sc),why:!best.full?'nombre incompleto':(second&&second.sc===best.sc?'coincide con varias personas':'')};}
async function psbAnalyze(files,period){var L=await psbLibs(),pdfjs=L[0],emps=psEmps().map(function(e){return Object.assign({_tk:psbToks(e.name)},e);}),items=[],per0='';
  for(var fi=0;fi<files.length;fi++){var buf=await files[fi].arrayBuffer();PSB_FILES[fi]={name:files[fi].name,buf:buf};
    var doc=await pdfjs.getDocument({data:buf.slice(0)}).promise,cur=null,fnT=psbNorm(files[fi].name.replace(/\.pdf$/i,''));
    for(var p=1;p<=doc.numPages;p++){var pg=await doc.getPage(p),tc=await pg.getTextContent(),raw,hdr,raw=psbNorm(tc.items.map(function(i){return i.str;}).join(' ')),hdr=raw.indexOf(' GARCIA DE POU ')>=0||raw.indexOf(psbNorm(CO().name))>=0||raw.replace(/ /g,'').indexOf(CO().cif.replace(/[^A-Z0-9]/gi,'').toUpperCase())>=0,t=raw.replace(/ GARCIA DE POU( S ?A)? /g,' ').replace(psbNorm(CO().name),' ');
      if(!per0)per0=psbPeriod(t);
      var m=psbMatch(t,emps)||(doc.numPages===1?psbMatch(fnT,emps):null);
      if(m&&(!cur||cur.empId!==m.e.id)){cur={f:fi,pages:[p],empId:m.e.id,state:m.ok?'ok':'check',why:m.why};items.push(cur);}
      else if(m&&cur)cur.pages.push(p);
      else if(cur&&cur.f===fi&&!hdr){cur.pages.push(p);if(cur.state==='ok'){cur.state='check';cur.why='lleva páginas sin nombre';}}
      else{cur={f:fi,pages:[p],empId:0,state:'none',why:'no se reconoce a nadie'};items.push(cur);}
      setPsbProgress('Leyendo '+files[fi].name+' · página '+p+' de '+doc.numPages+'…');}
    cur=null;}
  var seen={};items.forEach(function(it){if(!it.empId)return;if(seen[it.empId]){it.state='check';it.why='esta persona sale más de una vez';seen[it.empId].state='check';seen[it.empId].why='esta persona sale más de una vez';}else seen[it.empId]=it;});
  return {period:period||per0,items:items};}
function setPsbProgress(t){var el=document.getElementById('psb-prog');if(el)el.textContent=t;}
function psbCard(){var B=S.ui.psBulk;
  var h='<section class="card"><h2>📦 Subir las nóminas de todo el mes</h2>';
  if(!B||!B.items){return h+'<p class="muted">Sube el PDF que sale del programa de nóminas con <b>todas las nóminas juntas</b> (o varios PDF a la vez). El portal lee cada página, reconoce a quién pertenece por el nombre y te enseña el reparto para que lo revises <b>antes de publicar</b>. Cada persona solo verá la suya.</p>'+
    '<form data-a="psbgo"><div class="pay-form-grid"><div><label for="psb-per">Mes y año</label><input id="psb-per" name="period" placeholder="Si lo dejas vacío, se lee del PDF"></div><div><label for="psb-pdf">PDF con las nóminas</label><input id="psb-pdf" type="file" name="pdf" accept="application/pdf" multiple required></div><div class="pay-submit"><button class="primary">Analizar</button></div></div></form><p class="muted" id="psb-prog" style="font-size:13px"></p></section>';}
  var ok=B.items.filter(function(i){return i.empId;}).length,chk=B.items.filter(function(i){return i.state!=='ok';}).length;
  h+='<p><b>'+B.items.length+'</b> <span>nóminas encontradas</span> · <b>'+ok+'</b> <span>con trabajador</span>'+(chk?' · <b style="color:#b54708">'+chk+'</b> <span>a revisar</span>':'')+'</p>'+
    '<form data-a="psbpub"><label for="psb-per2">Mes y año</label><input id="psb-per2" name="period" required value="'+esc(B.period||'')+'" placeholder="Noviembre 2026" style="max-width:260px">'+
    '<div class="table-wrap"><table class="vac-table"><thead><tr><th>PDF · páginas</th><th>Trabajador</th><th>Estado</th></tr></thead><tbody>'+
    B.items.map(function(it,i){var e=it.empId?byId(S.employees,it.empId):null,f=PSB_FILES[it.f]||{};
      return '<tr><td><span class="no-tr">'+esc(f.name||'')+'</span><br><small class="muted">'+(it.pages.length>1?'<span>págs.</span> '+it.pages[0]+'–'+it.pages[it.pages.length-1]:'<span>pág.</span> '+it.pages[0])+'</small> <a href="#" data-act="psbview" data-i="'+i+'" style="font-size:13px">Ver</a></td>'+
        '<td style="min-width:280px"><input style="width:100%;min-width:260px" data-inp="psb" data-i="'+i+'" list="ps-emps" autocomplete="off" placeholder="🔎 Elige trabajador o déjalo vacío para no publicar" value="'+(e?esc(psLabel(e)):'')+'"></td>'+
        '<td>'+(!it.empId?'<span class="chip">No se publica</span>':it.state==='ok'?'<span class="chip chip-ok">✅ OK</span>':'<span class="chip" style="background:#fffaeb;color:#b54708">⚠️ <span>Revisar</span></span>')+(it.why&&it.empId&&it.state!=='ok'?'<br><small class="muted">'+esc(it.why)+'</small>':'')+(!it.empId&&it.why?'<br><small class="muted">'+esc(it.why)+'</small>':'')+'</td></tr>';}).join('')+
    '</tbody></table></div><div class="bk-btns" style="margin-top:12px"><button class="primary">Publicar '+ok+' nóminas</button><button type="button" class="ghost" data-act="psbx">Cancelar</button></div></form><p class="muted" id="psb-prog" style="font-size:13px"></p></section>';
  return h;}
A.psbgo=function(f,form){var fs=[].slice.call(form.querySelector('input[type=file]').files||[]).filter(function(x){return /\.pdf$/i.test(x.name);});
  if(!fs.length){flash('Elige el PDF con las nóminas.','error');return;}
  var btn=form.querySelector('button');btn.disabled=true;btn.textContent='Analizando…';PSB_FILES=[];
  psbAnalyze(fs,String(f.period||'').trim()).then(function(B){S.ui.psBulk=B;if(!B.items.length)flash('No se ha encontrado ninguna página en el PDF.','error');stay();},
    function(e){btn.disabled=false;btn.textContent='Analizar';flash('No se ha podido leer el PDF: '+((e&&e.message)||e),'error');});};
C.psbx=function(){S.ui.psBulk=null;PSB_FILES=[];stay();};
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.getAttribute||t.getAttribute('data-inp')!=='psb'||!S.ui.psBulk)return;var it=S.ui.psBulk.items[+t.dataset.i];if(!it)return;
  var v=String(t.value||'').trim();if(!v){it.empId=0;it.state='none';it.why='';stay();return;}var e=psFind(v);if(!e){flash('No encuentro a esa persona. Elígela de la lista.','error');return;}
  it.empId=e.id;it.state='ok';it.why='';stay();});
async function psbPdf(it){var PDFLib=(await psbLibs())[1],src=await PDFLib.PDFDocument.load(PSB_FILES[it.f].buf.slice(0),{ignoreEncryption:true}),out=await PDFLib.PDFDocument.create();
  var pg=await out.copyPages(src,it.pages.map(function(p){return p-1;}));pg.forEach(function(x){out.addPage(x);});return new Blob([await out.save()],{type:'application/pdf'});}
C.psbview=function(b){var it=S.ui.psBulk&&S.ui.psBulk.items[+b.dataset.i];if(!it)return;var w=window.open('','_blank');
  psbPdf(it).then(function(bl){var u=URL.createObjectURL(bl);if(w)w.location.href=u;setTimeout(function(){URL.revokeObjectURL(u);},120000);},function(){if(w)w.close();flash('No se ha podido abrir.','error');});};
A.psbpub=function(f,form){var B=S.ui.psBulk;if(!B)return;var per=String(f.period||'').trim();if(!per){flash('Escribe el mes y año.','error');return;}
  var L=B.items.filter(function(i){return i.empId;}),chk=L.filter(function(i){return i.state!=='ok';}).length;
  if(!L.length){flash('No hay ninguna nómina asignada a un trabajador.','error');return;}
  if(!confirm('¿Publicar '+L.length+' nóminas de «'+per+'»?'+(chk?'\n\n⚠️ Hay '+chk+' marcadas para revisar.':'')+'\n\nCada persona solo verá la suya y le llegará un aviso.'))return;
  [].slice.call(form.querySelectorAll('button')).forEach(function(b){b.disabled=true;});
  (async function(){var done=0,fail=0;
    for(var i=0;i<L.length;i++){var it=L[i];setPsbProgress('Publicando '+(i+1)+' de '+L.length+'…');
      try{var bl=await psbPdf(it),path=await storagePut(String(it.empId),bl,'.pdf'),fn=('nomina_'+per).toLowerCase().replace(/[^a-z0-9ñ]+/g,'_')+'.pdf';
        var ex=S.payslips.filter(function(p){return +p.eid===+it.empId&&p.period===per;})[0];
        if(ex){ex.file=fn;ex.path=path;}else S.payslips.push({id:nextId(),eid:it.empId,period:per,file:fn,path:path,created:nowStr()});done++;
        if(done%20===0)save();}catch(e){fail++;it.state='check';it.why='no se ha podido subir';}}
    if(fail){S.ui.psBulk.items=B.items.filter(function(x){return x.empId&&x.why==='no se ha podido subir';});flash(done+' nóminas publicadas. '+fail+' no se han podido subir: vuelve a pulsar Publicar para reintentarlas.','error');}
    else{S.ui.psBulk=null;PSB_FILES=[];flash(done+' nóminas de '+per+' publicadas. Cada persona ya puede ver la suya.','success');}
    stay();})();};
var _vNomPsb=vNominasHr;vNominasHr=function(){var h=_vNomPsb(),k=h.indexOf('<section class="card pay-upload">');return k<0?h+psbCard():h.slice(0,k)+psbCard()+h.slice(k);};

