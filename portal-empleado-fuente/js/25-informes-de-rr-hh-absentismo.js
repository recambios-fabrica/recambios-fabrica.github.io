/* ===== 32) Informes de RR. HH. (absentismo, vacaciones, horas sindicales, sábados) con descarga a Excel ===== */
function rpActive(e){return e&&e.active!==0&&e.active!==false&&isStaffRole(e.role);}
function rpYm(){return S.ui.rpYm||isoD(today()).slice(0,7);}
function rpMonthName(ym){var a=ym.split('-');return cap(MONTHS[+a[1]-1])+' '+a[0];}
function rpShift(ym,d){var a=ym.split('-'),dt=new Date(+a[0],+a[1]-1+d,1);return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');}
function rpDays(ym){var a=ym.split('-'),y=+a[0],m=+a[1],out=[],d=new Date(y,m-1,1,12);while(d.getMonth()===m-1){out.push(isoD(d));d.setDate(d.getDate()+1);}return out;}
function rpPct(a,b){return b>0?a/b*100:0;}
function rpF1(x){return (Math.round(x*10)/10).toFixed(1).replace('.',',');}
function rpBar(p,max){var w=max>0?Math.min(100,p/max*100):0,c=p>=8?'#c0392b':p>=4?'#e8a317':'#2f8a57';return '<span class="rp-bar"><i style="width:'+w.toFixed(1)+'%;background:'+c+'"></i></span>';}
/* --- absentismo del mes por sección --- */
function rpAbs(ym){var off=vacOffDays(),days=rpDays(ym).filter(function(k){return isWorkDay(k,off);}),nd=days.length,set={};days.forEach(function(k){set[k]=1;});
  var bySec={},emps=S.employees.filter(rpActive),secOf={};
  emps.forEach(function(e){var s=String(e.center||'').trim()||'(sin sección)',k=secNorm(s);secOf[e.id]=k;var r=bySec[k]||(bySec[k]={sec:s,n:0,baja:0,perm:0,vac:0});if(r.sec===r.sec.toUpperCase()&&s!==s.toUpperCase())r.sec=s;r.n++;});
  S.leaves.forEach(function(l){if(lvStatus(l.status)!=='Aprobada'||l.deleted)return;var s=secOf[l.eid];if(!s)return;var r=bySec[s];
    var d=new Date(l.start+'T12:00:00'),e=new Date((l.end||l.start)+'T12:00:00');for(;d<=e;d.setDate(d.getDate()+1)){var k=isoD(d);if(!set[k])continue;
      if(l.kind==='Vacaciones')r.vac++;else if(l.kind==='Baja médica')r.baja++;else r.perm++;}});
  var rows=Object.keys(bySec).map(function(k){var r=bySec[k];r.teo=r.n*nd;r.pAbs=rpPct(r.baja+r.perm,r.teo);r.pBaja=rpPct(r.baja,r.teo);return r;}).sort(function(a,b){return b.pAbs-a.pAbs||a.sec.localeCompare(b.sec);});
  var t={sec:'TOTAL',n:0,baja:0,perm:0,vac:0,teo:0};rows.forEach(function(r){t.n+=r.n;t.baja+=r.baja;t.perm+=r.perm;t.vac+=r.vac;t.teo+=r.teo;});t.pAbs=rpPct(t.baja+t.perm,t.teo);t.pBaja=rpPct(t.baja,t.teo);
  return {nd:nd,rows:rows,tot:t};}
function rpAbsView(){var ym=rpYm(),A=rpAbs(ym),max=Math.max.apply(null,A.rows.map(function(r){return r.pAbs;}).concat([10]));
  return '<div class="rp-head"><div class="rp-month"><button class="ghost" data-act="rpmon" data-d="-1">‹</button><b>'+esc(rpMonthName(ym))+'</b><button class="ghost" data-act="rpmon" data-d="1">›</button></div><button class="primary" data-act="rpxls" data-t="abs">⬇ Descargar Excel</button></div>'+
    '<div class="vac-boxes rp-kpis"><div class="vac-box"><small>Absentismo total</small><b>'+rpF1(A.tot.pAbs)+' %</b></div><div class="vac-box"><small>Por baja médica</small><b>'+rpF1(A.tot.pBaja)+' %</b></div><div class="vac-box"><small>Días de baja</small><b>'+A.tot.baja+'</b></div><div class="vac-box"><small>Días de permisos</small><b>'+A.tot.perm+'</b></div><div class="vac-box"><small>Días laborables del mes</small><b>'+A.nd+'</b></div></div>'+
    '<div class="table-wrap"><table class="vac-table rp-table"><thead><tr><th>Sección</th><th class="num">Personas</th><th class="num">Días de baja</th><th class="num">Días de permisos</th><th class="num">Días de vacaciones</th><th>Absentismo</th></tr></thead><tbody>'+
    A.rows.map(function(r){return '<tr><td>'+esc(r.sec)+'</td><td class="num">'+r.n+'</td><td class="num">'+r.baja+'</td><td class="num">'+r.perm+'</td><td class="num">'+r.vac+'</td><td class="rp-pc">'+rpBar(r.pAbs,max)+'<b>'+rpF1(r.pAbs)+' %</b></td></tr>';}).join('')+
    '<tr class="rp-tot"><td>Total</td><td class="num">'+A.tot.n+'</td><td class="num">'+A.tot.baja+'</td><td class="num">'+A.tot.perm+'</td><td class="num">'+A.tot.vac+'</td><td class="rp-pc"><b>'+rpF1(A.tot.pAbs)+' %</b></td></tr></tbody></table></div>'+
    '<p class="muted rp-note">Absentismo = días laborables de baja médica y permisos (sin vacaciones) ÷ (personas × días laborables del mes). Solo cuenta ausencias aprobadas. Festivos y vacaciones de empresa del calendario no cuentan como laborables.</p>';}
/* --- vacaciones por persona --- */
function rpVacRows(){var y=+(S.ui.rpYear||today().getFullYear()),q=(S.ui.rpQ||'').trim().toLowerCase(),sec=S.ui.rpSec||'';
  return S.employees.filter(rpActive).filter(function(e){if(sec&&secNorm(e.center)!==secNorm(sec))return false;if(!q)return true;return (String(e.name)+' '+e.no+' '+String(e.no).replace(/^0+/,'')+' '+(e.center||'')).toLowerCase().indexOf(q)>=0;})
    .map(function(e){var v=vacInfo(e,y);return {e:e,v:v};}).sort(function(a,b){return String(a.e.center||'').localeCompare(String(b.e.center||''))||String(a.e.name).localeCompare(String(b.e.name));});}
function rpVacView(){var y=+(S.ui.rpYear||today().getFullYear()),rows=rpVacRows(),secs=empSections();
  var sum={d:0,u:0,p:0,l:0};rows.forEach(function(r){sum.d+=r.v.anual+r.v.prev;sum.u+=r.v.used;sum.p+=r.v.pend;sum.l+=r.v.left;});
  return '<div class="rp-head"><div class="rp-month"><button class="ghost" data-act="rpyear" data-d="-1">‹</button><b>'+y+'</b><button class="ghost" data-act="rpyear" data-d="1">›</button></div>'+
    '<div class="rp-filters"><input id="rpq" placeholder="Buscar por nombre, nº o sección" value="'+esc(S.ui.rpQ||'')+'"><select data-chg="rpsec"><option value="">Todas las secciones</option>'+secs.map(function(s){return '<option'+(secNorm(s)===secNorm(S.ui.rpSec||'')?' selected':'')+'>'+esc(s)+'</option>';}).join('')+'</select></div>'+
    '<button class="primary" data-act="rpxls" data-t="vac">⬇ Descargar Excel</button></div>'+
    '<div class="vac-boxes rp-kpis"><div class="vac-box"><small>Personas</small><b>'+rows.length+'</b></div><div class="vac-box"><small>Días disfrutados</small><b>'+sum.u+'</b></div><div class="vac-box"><small>Días pendientes de aprobar</small><b>'+sum.p+'</b></div><div class="vac-box"><small>Días que quedan</small><b>'+sum.l+'</b></div></div>'+
    '<div class="table-wrap"><table class="vac-table rp-table"><thead><tr><th>Nº</th><th>Nombre</th><th>Sección</th><th class="num">Derecho</th><th class="num">Disfrutados</th><th class="num">Pendientes</th><th class="num">Quedan</th></tr></thead><tbody>'+
    rows.map(function(r){var v=r.v,lw=v.left<0?' class="num rp-neg"':v.left>10&&today().getMonth()>=9?' class="num rp-warn"':' class="num"';return '<tr><td>'+esc(r.e.no)+'</td><td>'+esc(r.e.name)+'</td><td>'+esc(r.e.center||'')+'</td><td class="num">'+(v.anual+v.prev)+(v.prev?' <small>('+v.anual+'+'+v.prev+')</small>':'')+'</td><td class="num">'+v.used+'</td><td class="num">'+v.pend+'</td><td'+lw+'><b>'+v.left+'</b></td></tr>';}).join('')+
    '</tbody></table></div><p class="muted rp-note">Días laborables. «Pendientes» son solicitudes aún sin aprobar. En naranja, a partir de octubre, quien aún tiene más de 10 días por disfrutar.</p>';}
/* --- horas sindicales del año --- */
function rpUhView(){var y=+(S.ui.rpYear||today().getFullYear()),mem=uhMembers();
  var cols=[];for(var m=1;m<=12;m++)cols.push(y+'-'+String(m).padStart(2,'0'));
  return '<div class="rp-head"><div class="rp-month"><button class="ghost" data-act="rpyear" data-d="-1">‹</button><b>'+y+'</b><button class="ghost" data-act="rpyear" data-d="1">›</button></div><button class="primary" data-act="rpxls" data-t="uh">⬇ Descargar Excel</button></div>'+
    (mem.length?'<div class="table-wrap"><table class="vac-table rp-table"><thead><tr><th>Miembro del comité</th><th class="num">Crédito/mes</th>'+cols.map(function(c){return '<th class="num">'+cap(MONTHS[+c.slice(5)-1]).slice(0,3)+'</th>';}).join('')+'<th class="num">Total año</th></tr></thead><tbody>'+
      mem.map(function(e){var al=uhAllow(e.id),tot=0;return '<tr><td>'+esc(e.name)+'</td><td class="num">'+f1(al)+'</td>'+cols.map(function(c){var u=uhUsed(e.id,c);tot+=u;return '<td class="num'+(u>al?' rp-neg':'')+'">'+(u?f1(u):'·')+'</td>';}).join('')+'<td class="num"><b>'+f1(tot)+'</b></td></tr>';}).join('')+'</tbody></table></div><p class="muted rp-note">En rojo, los meses en que se ha superado el crédito mensual.</p>'
    :'<p class="muted">No hay miembros del comité dados de alta.</p>');}
/* --- sábados del mes --- */
function rpSatView(){var ym=rpYm(),list=(S.satreq||[]).filter(function(x){return !x.deleted&&String(x.date||'').slice(0,7)===ym;}),by={};
  list.forEach(function(x){var s=x.section||'(sin sección)',r=by[s]||(by[s]={sec:s,a:0,p:0,r:0});var st=satSt(x);if(st==='Autorizada')r.a++;else if(st==='Rechazada')r.r++;else r.p++;});
  var rows=Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return a.sec.localeCompare(b.sec);});
  return '<div class="rp-head"><div class="rp-month"><button class="ghost" data-act="rpmon" data-d="-1">‹</button><b>'+esc(rpMonthName(ym))+'</b><button class="ghost" data-act="rpmon" data-d="1">›</button></div><button class="primary" data-act="rpxls" data-t="sat">⬇ Descargar Excel</button></div>'+
    (rows.length?'<div class="table-wrap"><table class="vac-table rp-table"><thead><tr><th>Sección</th><th class="num">Autorizadas</th><th class="num">Pendientes</th><th class="num">Rechazadas</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+esc(r.sec)+'</td><td class="num">'+r.a+'</td><td class="num">'+r.p+'</td><td class="num">'+r.r+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="muted">No hay peticiones de sábados este mes.</p>');}
function vInformes(){if(role()!=='hr')return '';var t=S.ui.rpTab||'abs';
  function tab(k,l){return '<button data-act="rptab" data-t="'+k+'" class="'+(t===k?'on':'')+'">'+l+'</button>';}
  return '<div class="card-title-row"><div><h1>Informes</h1><p class="muted">Datos de toda la plantilla para RR. HH. Se pueden descargar en Excel.</p></div></div>'+
    '<div class="tabs rp-tabs">'+tab('abs','📉 Absentismo')+tab('vac','🏖️ Vacaciones')+tab('uh','⏱️ Horas sindicales')+tab('sat','📅 Sábados')+'</div>'+
    '<section class="card">'+(t==='vac'?rpVacView():t==='uh'?rpUhView():t==='sat'?rpSatView():rpAbsView())+'</section>';}
C.rptab=function(b){S.ui.rpTab=b.dataset.t;stay();};
C.rpmon=function(b){S.ui.rpYm=rpShift(rpYm(),+b.dataset.d);stay();};
C.rpyear=function(b){S.ui.rpYear=+(S.ui.rpYear||today().getFullYear())+(+b.dataset.d);stay();};
document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-chg')==='rpsec'){S.ui.rpSec=t.value;stay();}});
document.addEventListener('input',function(e){var t=e.target;if(!t||t.id!=='rpq')return;S.ui.rpQ=t.value;var pos=t.selectionStart;clearTimeout(window.__rpT);window.__rpT=setTimeout(function(){stay();var n=document.getElementById('rpq');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}},250);});
C.rpxls=function(b){if(typeof XLSX==='undefined'){flash('No se ha podido cargar el generador de Excel. Recarga la página.','error');return stay();}
  var t=b.dataset.t,wb=XLSX.utils.book_new(),name,data;
  if(t==='abs'){var ym=rpYm(),A=rpAbs(ym);name='absentismo-'+ym;data=A.rows.concat([A.tot]).map(function(r){return {'Sección':r.sec,'Personas':r.n,'Días laborables':A.nd,'Días de baja':r.baja,'Días de permisos':r.perm,'Días de vacaciones':r.vac,'% absentismo':+r.pAbs.toFixed(2),'% baja médica':+r.pBaja.toFixed(2)};});}
  else if(t==='vac'){var y=+(S.ui.rpYear||today().getFullYear());name='vacaciones-'+y;data=rpVacRows().map(function(r){var v=r.v;return {'Nº':r.e.no,'Nombre':r.e.name,'Sección':r.e.center||'','Anuales':v.anual,'Arrastre año anterior':v.prev,'Derecho':v.anual+v.prev,'Disfrutados':v.used,'Pendientes de aprobar':v.pend,'Quedan':v.left};});}
  else if(t==='uh'){var y2=+(S.ui.rpYear||today().getFullYear());name='horas-sindicales-'+y2;data=uhMembers().map(function(e){var o={'Miembro':e.name,'Crédito mensual':uhAllow(e.id)},tot=0;for(var m=1;m<=12;m++){var c=y2+'-'+String(m).padStart(2,'0'),u=uhUsed(e.id,c);tot+=u;o[cap(MONTHS[m-1])]=u;}o['Total año']=tot;return o;});}
  else{var ym2=rpYm();name='sabados-'+ym2;data=(S.satreq||[]).filter(function(x){return !x.deleted&&String(x.date||'').slice(0,7)===ym2;}).map(function(x){var e=byId(S.employees,x.eid)||{};return {'Fecha':fDMY(x.date),'Nº':e.no||'','Nombre':e.name||'','Sección':x.section||'','Estado':satSt(x),'Encargado':x.supBy||'','Director':x.dirBy||''};});}
  if(!data.length){flash('No hay datos para descargar.','error');return stay();}
  var ws=XLSX.utils.json_to_sheet(data);ws['!cols']=Object.keys(data[0]).map(function(k){return {wch:Math.max(10,k.length+2,Math.min(40,Math.max.apply(null,data.map(function(r){return String(r[k]).length;}))+2))};});
  XLSX.utils.book_append_sheet(wb,ws,'Informe');XLSX.writeFile(wb,'informe-'+name+'.xlsx');};
VIEWS.informes=[vInformes,['hr']];
var _layoutRp=layout;layout=function(c){var h=_layoutRp(c);if(role()!=='hr')return h;return h.replace(/(<a href="#" data-go="empleados"[^>]*>)/g,'<a href="#" data-go="informes">'+navIc('informes')+'Informes</a>$1');};
NAV_IC.informes='<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>';

