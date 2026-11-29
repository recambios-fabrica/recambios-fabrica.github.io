/* ===== 18) Organigrama de la empresa: lo ven todos; RR. HH. lo edita (cargos y nombres) ===== */
var ORG_AREAS={dir:['Dirección','#123f70'],prod:['Producción','#1d7a43'],tec:['Técnico y soporte','#b45309'],adm:['Administración y gestión','#6d28d9'],rep:['Representación','#64748b']};
/* Estructura tipo: solo cargos. Los nombres los pone RR. HH. */
var ORG_TPL=[
 ['g','', 'Dirección General / Gerencia','dir',''],
 ['adm','g','Dirección de Administración y Finanzas','adm',''],
 ['cont','adm','Contabilidad y Tesorería','adm',''],
 ['admo','adm','Administración','adm',''],
 ['rh','g','Recursos Humanos','adm','Personal, nóminas, contratación y formación'],
 ['prl','rh','Prevención de Riesgos Laborales','adm',''],
 ['com','g','Dirección Comercial','adm',''],
 ['vent','com','Ventas y Atención al cliente','adm',''],
 ['compr','g','Compras','adm',''],
 ['dcart','g','Dirección de Cartón','dir','Autoriza los sábados de las secciones de cartón'],
 ['ecart','dcart','Encargados de sección · Cartón','prod','Visto bueno de los sábados de su sección'],
 ['ocart','ecart','Operarios · Cartón','prod',''],
 ['dserv','g','Dirección de Servilletas, Bolsas y Manteles','dir','Autoriza los sábados de sus secciones'],
 ['eserv','dserv','Encargado · Servilletas','prod',''],
 ['oserv','eserv','Operarios · Servilletas','prod',''],
 ['ebols','dserv','Encargado · Bolsas','prod',''],
 ['obols','ebols','Operarios · Bolsas','prod',''],
 ['emant','dserv','Encargado · Manteles','prod',''],
 ['omant','emant','Operarios · Manteles','prod',''],
 ['mto','g','Mantenimiento','tec','Recambios y reparaciones'],
 ['mtot','mto','Técnicos de mantenimiento','tec',''],
 ['cal','g','Calidad','tec',''],
 ['log','g','Logística y Almacén','tec',''],
 ['exp','log','Expediciones','tec',''],
 ['alm','log','Almacén y carretilleros','tec',''],
 ['it','g','Informática y Sistemas','tec','']
];
function orgTplNodes(){var ids={},b=Date.now()%1000000*1000;ORG_TPL.forEach(function(t,i){ids[t[0]]=b+i+1;});
  return ORG_TPL.map(function(t,i){return {id:ids[t[0]],parent:t[1]?ids[t[1]]:0,title:t[2],area:t[3],note:t[4],name:'',ord:i};});}
function orgNodes(){return (S.org&&S.org.length)?S.org:(S._orgTpl||(S._orgTpl=orgTplNodes()));}
function orgIsTpl(){return !(S.org&&S.org.length);}
function orgMaterialize(){if(orgIsTpl()){S.org=orgNodes().map(function(n){return Object.assign({},n);});S._orgTpl=null;}}
function orgKids(p){return orgNodes().filter(function(n){return (n.parent||0)===p;}).sort(function(a,b){return (a.ord||0)-(b.ord||0);});}
function orgRoots(){var ids={};orgNodes().forEach(function(n){ids[n.id]=1;});return orgNodes().filter(function(n){return !n.parent||!ids[n.parent];}).sort(function(a,b){return (a.ord||0)-(b.ord||0);});}
function orgCard(n){var a=ORG_AREAS[n.area]||ORG_AREAS.dir,ed=S.ui.orgEditMode&&role()==='hr';
  var names=String(n.name||'').split(/\n|;/).map(function(s){return s.trim();}).filter(Boolean);
  return '<div class="org-card'+(S.ui.orgSel===n.id?' sel':'')+'" style="border-top-color:'+a[1]+'"><b>'+esc(n.title||'(sin cargo)')+'</b>'+
    (names.length?'<div class="org-names">'+names.map(function(x){return '<span>👤 '+esc(x)+'</span>';}).join('')+'</div>':'<div class="org-names empty">'+(ed?'Sin nombre asignado':'')+'</div>')+
    (n.note?'<small>'+esc(n.note)+'</small>':'')+
    (ed?'<div class="org-btns"><button class="ghost" data-act="orged" data-id="'+n.id+'" title="Editar">✏️</button><button class="ghost" data-act="orgadd" data-id="'+n.id+'" title="Añadir un puesto que dependa de este">＋</button><button class="ghost" data-act="orgmv" data-id="'+n.id+'" data-d="-1" title="Mover a la izquierda">◀</button><button class="ghost" data-act="orgmv" data-id="'+n.id+'" data-d="1" title="Mover a la derecha">▶</button><button class="ghost" data-act="orgdel" data-id="'+n.id+'" title="Quitar">🗑</button></div>':'')+'</div>';}
function orgBranch(n,depth){if(depth>12)return '';var k=orgKids(n.id);
  return '<li>'+orgCard(n)+(k.length?'<ul>'+k.map(function(c){return orgBranch(c,depth+1);}).join('')+'</ul>':'')+'</li>';}
function orgForm(){var id=S.ui.orgSel;if(!S.ui.orgEditMode||role()!=='hr'||id==null)return '';
  var isNew=id==='new',n=isNew?{id:0,parent:S.ui.orgNewParent||0,title:'',name:'',area:'',note:''}:byId(orgNodes(),id);if(!n)return '';
  var par=(byId(orgNodes(),n.parent)||{});if(isNew&&!n.area)n.area=par.area||'prod';
  function desc(x){var out=[x.id];orgKids(x.id).forEach(function(c){out=out.concat(desc(c));});return out;}
  var bad=isNew?[]:desc(n);
  var opts='<option value="0"'+(!n.parent?' selected':'')+'>— Nadie (arriba del todo) —</option>'+orgNodes().filter(function(x){return bad.indexOf(x.id)<0;}).map(function(x){return '<option value="'+x.id+'"'+(x.id===n.parent?' selected':'')+'>'+esc(x.title||'(sin cargo)')+'</option>';}).join('');
  var dl='<datalist id="orgpeople">'+S.employees.filter(function(e){return e.active!==0;}).map(function(e){return '<option value="'+esc(e.name)+'">';}).join('')+'</datalist>';
  return '<section class="card org-form" id="orgform"><h2>'+(isNew?'Nuevo puesto':'Editar puesto')+'</h2><form data-a="orgsave" data-id="'+(isNew?'new':n.id)+'"><div class="grid two"><div><label>Cargo o departamento</label><input name="title" maxlength="80" required value="'+esc(n.title)+'" placeholder="Ej. Jefe de turno · Cartón"></div><div><label>Depende de</label><select name="parent">'+opts+'</select></div></div>'+
    '<label>Persona (si son varias, sepáralas con «;»). Se puede dejar vacío</label><input name="name" maxlength="400" list="orgpeople" value="'+esc(n.name||'')+'" placeholder="Nombre y apellidos">'+dl+
    '<div class="grid two"><div><label>Color / tipo</label><select name="area">'+Object.keys(ORG_AREAS).map(function(k){return '<option value="'+k+'"'+(n.area===k?' selected':'')+'>'+ORG_AREAS[k][0]+'</option>';}).join('')+'</select></div><div><label>Nota (opcional)</label><input name="note" maxlength="120" value="'+esc(n.note||'')+'" placeholder="Ej. Turno de noche, ext. 214…"></div></div>'+
    '<button class="primary">Guardar</button> <button type="button" class="ghost" data-act="orgcancel">Cancelar</button></form></section>';}
function vOrganigrama(){var hr=role()==='hr',ed=hr&&S.ui.orgEditMode,roots=orgRoots();
  var ow=document.querySelector&&document.querySelector('.org-wrap'),sl=ow?ow.scrollLeft:null;
  setTimeout(function(){var w=document.querySelector&&document.querySelector('.org-wrap');if(w&&w.scrollWidth>w.clientWidth)w.scrollLeft=sl!=null?sl:(w.scrollWidth-w.clientWidth)/2;},0);
  var legend='<div class="org-legend">'+Object.keys(ORG_AREAS).filter(function(k){return k!=='rep';}).map(function(k){return '<span><i style="background:'+ORG_AREAS[k][1]+'"></i>'+ORG_AREAS[k][0]+'</span>';}).join('')+'</div>';
  var comm=S.employees.filter(function(e){return e.role==='committee';}).length;
  return '<div class="card-title-row org-top"><div><h1>Organigrama</h1><p class="muted">Cómo está organizada y dirigida la empresa.</p></div><div class="org-actions">'+
    (hr?(ed?'<button data-act="orgadd" data-id="0">＋ Puesto arriba del todo</button> <button class="success" data-act="orgedit">✓ Terminar de editar</button>':'<button data-act="orgedit">✏️ Editar organigrama</button>'):'')+
    ' <button class="ghost" data-act="orgprint">🖨 Imprimir</button></div></div>'+
    (orgIsTpl()?'<div class="flash org-tip">'+(hr?'Esta es la <b>estructura tipo</b> (solo cargos). Pulsa «Editar organigrama» para poner los nombres y adaptarla: al primer cambio se guarda para todos.':'El organigrama está pendiente de completar por RR. HH.')+'</div>':'')+
    (ed?'<p class="muted" style="font-size:13px">✏️ editar · ＋ añadir un puesto que dependa de ese · ◀ ▶ cambiar el orden · 🗑 quitar (lo que dependía de él pasa a depender de su superior).</p>':'')+
    orgForm()+legend+
    '<section class="card org-wrap"><ul class="org-tree">'+roots.map(function(n){return orgBranch(n,0);}).join('')+'</ul></section>'+
    '<section class="card org-side"><h2>👥 Representación de los trabajadores</h2><p><b>Comité de empresa</b>'+(comm?' · '+comm+' miembro'+(comm===1?'':'s'):'')+'. No depende de la dirección: representa a la plantilla ante la empresa. Puedes escribirle desde «Comité de empresa».</p></section>';}
C.orgedit=function(){S.ui.orgEditMode=!S.ui.orgEditMode;S.ui.orgSel=null;stay();};
C.orgprint=function(){window.print();};
C.orgcancel=function(){S.ui.orgSel=null;stay();};
C.orged=function(b){S.ui.orgSel=+b.dataset.id;stay('orgform');};
C.orgadd=function(b){S.ui.orgSel='new';S.ui.orgNewParent=+b.dataset.id||0;stay('orgform');};
C.orgmv=function(b){orgMaterialize();var n=byId(S.org,+b.dataset.id);if(!n)return;var sib=orgKids(n.parent||0);sib.forEach(function(x,i){x.ord=i;});var i=sib.indexOf(n),j=i+(+b.dataset.d);if(j<0||j>=sib.length)return stay();
  var t=sib[j].ord;sib[j].ord=n.ord;n.ord=t;var y=window.scrollY;stay();window.scrollTo(0,y);};
C.orgdel=function(b){var n=byId(orgNodes(),+b.dataset.id);if(!n)return;var k=orgKids(n.id);
  if(!confirm('¿Quitar «'+(n.title||'')+'» del organigrama?'+(k.length?'\n\nLos '+k.length+' puestos que dependen de él pasarán a depender de su superior.':'')))return;
  orgMaterialize();n=byId(S.org,n.id);S.org.forEach(function(x){if(x.parent===n.id)x.parent=n.parent||0;});S.org=S.org.filter(function(x){return x.id!==n.id;});S.ui.orgSel=null;flash('Puesto quitado.','success');stay();};
A.orgsave=function(f,form){if(role()!=='hr')return;orgMaterialize();var id=form.dataset.id,par=+f.parent||0;
  var d={title:String(f.title||'').trim().slice(0,80),name:String(f.name||'').trim().slice(0,400),area:ORG_AREAS[f.area]?f.area:'prod',note:String(f.note||'').trim().slice(0,120),parent:par};
  if(!d.title){flash('Pon el nombre del cargo.','error');return stay();}
  if(id==='new'){var mx=0;S.org.forEach(function(x){if((x.parent||0)===par&&(x.ord||0)>=mx)mx=(x.ord||0)+1;});S.org.push(Object.assign({id:nextId(),ord:mx},d));}
  else{var n=byId(S.org,+id);if(!n)return stay();Object.assign(n,d);}
  S.ui.orgSel=null;flash('Organigrama guardado.','success');stay();};

