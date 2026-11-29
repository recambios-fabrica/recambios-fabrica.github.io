/* ===== 47) Menú de RR. HH. agrupado en bloques plegables ===== */
var NAV_GROUPS=[
  ['personas','👥','Personas',['empleados','plantilla','acogida','evaluacion','organigrama','vehiculos','accesos']],
  ['tiempo','🗓️','Tiempo y turnos',['turnos','calendario','fichaje','ausencias','sabados','comite']],
  ['nomina','💶','Nóminas y salarios',['nominas','convenio','informes']],
  ['comunica','📣','Comunicación',['empresa','firmas','encuestas','cartas','tickets']],
  ['prl','🦺','Prevención',['prevencion','formaciones']]
];
var NAVOPEN={};
(function(){var css=document.createElement('style');css.textContent=
  'nav .nav-grp{margin:2px 0}nav .nav-grp>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:8px;color:#fff;font-weight:700;font-size:13px;letter-spacing:.2px;opacity:.92}nav .nav-grp>summary::-webkit-details-marker{display:none}'+
  'nav .nav-grp>summary:hover{background:#ffffff1a}nav .nav-grp>summary .gi{width:20px;text-align:center}nav .nav-grp>summary .ch{margin-left:auto;transition:transform .15s;font-size:11px;opacity:.8}nav .nav-grp[open]>summary .ch{transform:rotate(90deg)}'+
  'nav .nav-grp>summary .gdot{background:#f04438;color:#fff;border-radius:999px;font-size:11px;padding:0 7px;line-height:18px}nav .nav-grp[open]>summary .gdot{display:none}nav .nav-grp .gl{padding-left:10px;border-left:1px solid #ffffff26;margin-left:18px}'+
  '.mobile-more-panel .nav-gh{grid-column:1/-1;font-size:12px;font-weight:700;color:#475467;margin:8px 2px 0;text-transform:uppercase;letter-spacing:.4px}';
  document.head.appendChild(css);})();
function navGrpSplit(html){var a=[],rest=html.replace(/<a [^>]*data-go="([a-z_]+)"[^>]*>[\s\S]*?<\/a>/g,function(m,g){a.push([g,m]);return '\u0000';});return {links:a,rest:rest};}
function navGroupHtml(html,mobile){var sp=navGrpSplit(html),used={},byG={};
  if(sp.links.length<12)return html;
  sp.links.forEach(function(l){NAV_GROUPS.forEach(function(G){if(!used[l[0]]&&G[3].indexOf(l[0])>=0){(byG[G[0]]=byG[G[0]]||[]).push(l);used[l[0]]=1;}});});
  var top='',bottom='',groups='';
  sp.links.forEach(function(l){if(used[l[0]])return;if(l[0]==='inicio')top+=l[1];else bottom+=l[1];});
  NAV_GROUPS.forEach(function(G){var L=byG[G[0]];if(!L)return;
    var inner=L.map(function(l){return l[1];}).join(''),act=L.some(function(l){return l[0]===S.ui.view;}),
        bad=L.reduce(function(n,l){var m=l[1].match(/badge-(?:red|amber)">(\d+)/);return n+(m?+m[1]:0);},0),red=L.some(function(l){return /badge-red/.test(l[1]);});
    if(mobile){groups+='<div class="nav-gh"><span>'+G[1]+'</span> <span>'+G[2]+'</span></div>'+inner;return;}
    var open=NAVOPEN[G[0]]!==undefined?NAVOPEN[G[0]]:act;if(act)open=true;
    groups+='<details class="nav-grp" data-g="'+G[0]+'"'+(open?' open':'')+'><summary><span class="gi">'+G[1]+'</span><span>'+G[2]+'</span>'+(bad?'<span class="gdot"'+(red?'':' style="background:#f79009"')+'>'+bad+'</span>':'')+'<span class="ch">▸</span></summary><div class="gl">'+inner+'</div></details>';});
  var out=top+groups+bottom,i=0;
  /* lo que no son enlaces de vista (cambio de modo, etc.) se queda al final, en su orden */
  return out+sp.rest.replace(/\u0000/g,'');}
var _layoutGrp=layout;layout=function(c){var h=_layoutGrp(c);if(role()!=='hr'||(typeof prlReal==='function'&&prlReal())||(typeof admReal==='function'&&admReal()))return h;
  h=h.replace(/<nav>([\s\S]*?)<\/nav>/,function(m,inner){return '<nav>'+navGroupHtml(inner,false)+'</nav>';});
  h=h.replace(/(<div class="mobile-more-panel">)([\s\S]*?)(<button class="mobile-logout")/,function(m,a,inner,b){return a+navGroupHtml(inner,true)+b;});
  return h;};
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('nav-grp'))NAVOPEN[d.dataset.g]=d.open;},true);

