/* ===== 29) Aspecto profesional: iconos en el menú, ficha de usuario arriba, favicon ===== */
var NAV_IC={
  inicio:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  turnos:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  fichaje:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  nominas:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 12h.01M17 12h.01"/>',
  ausencias:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M10 14l4 4M14 14l-4 4"/>',
  tickets:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  comite:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5.5"/>',
  sabados:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  plantilla:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  accesos:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  convenio:'<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/>',
  organigrama:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  empresa:'<path d="M4 21V5l8-3v19M12 9h8v12M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
  misdatos:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  empleados:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M19 14.5c1.8 1 3 3.3 3 6.5"/>',
  formaciones:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6"/>',
  vehiculos:'<path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M5 12h14"/>',
  privacidad:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  _sw:'<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
  _x:'<circle cx="12" cy="12" r="3"/>'
};
function navIc(k){return '<svg class="nic" viewBox="0 0 24 24" aria-hidden="true">'+(NAV_IC[k]||NAV_IC._x)+'</svg>';}
function navDecorate(h){
  return h.replace(/(<a href="#" data-go="(\w+)"[^>]*>)(?:📊 |🧭 )?/g,function(m,a,k){return a+navIc(k);})
          .replace(/(<a href="#" data-act="cmode"[^>]*>)⇄ /g,function(m,a){return a+navIc('_sw');});}
var _layout0=layout;
layout=function(content){
  var h=_layout0(content);
  var i=h.indexOf('<nav>'),j=h.indexOf('</nav>');
  if(i>=0&&j>i)h=h.slice(0,i)+navDecorate(h.slice(i,j))+h.slice(j);
  var a=h.indexOf('<div class="mobile-more-panel">'),b=h.indexOf('</div></details>',a);
  if(a>=0&&b>a)h=h.slice(0,a)+navDecorate(h.slice(a,b))+h.slice(b);
  var f=h.indexOf('<footer class="mobile-nav">'),g=h.indexOf('<details class="mobile-more">',f);
  if(f>=0&&g>f)h=h.slice(0,f)+navDecorate(h.slice(f,g))+h.slice(g);
  h=h.replace('<summary>☰ Menú</summary>','<summary><svg class="nic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Menú</span></summary>');
  // ficha del usuario arriba a la derecha
  var u=me(),r=role(),rl={employee:'EMPLEADO',hr:'RRHH',committee:'COMITÉ',sup:'ENCARGADO',dir:'DIRECCIÓN'}[r];
  var old='<span>'+esc(u.name)+' · '+rl+'</span></header>';
  if(h.indexOf(old)>=0){var ini=String(u.name||'?').trim().split(/\s+/).slice(0,2).map(function(x){return x.charAt(0);}).join('').toUpperCase();
    h=h.replace(old,'<span class="uchip" title="'+esc(u.name)+'"><i>'+esc(ini)+'</i><span class="uchip-t"><b>'+esc(u.name)+'</b><em>'+rl+'</em></span></span></header>');}
  return h;
};
(function(){try{
  var l=document.querySelector('link[rel=icon]')||document.createElement('link');l.rel='icon';l.type='image/png';l.href='favicon.png';document.head.appendChild(l);
  if(!document.querySelector('meta[name=theme-color]')){var m=document.createElement('meta');m.name='theme-color';m.content='#123f70';document.head.appendChild(m);}
}catch(e){}})();

