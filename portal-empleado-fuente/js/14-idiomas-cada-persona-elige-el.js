/* ===== 17) Idiomas: cada persona elige el idioma; traducción propia (sin servicios externos) ===== */
var LANGS=[['es','Castellano'],['ca','Català'],['en','English'],['ro','Română'],['de','Deutsch'],['it','Italiano'],['fr','Français'],['cs','Čeština'],['tl','Filipino'],['hu','Magyar'],['ar','العربية'],['wo','Wolof']];
var LANG_READY=["es", "ca", "en"];            /* idiomas ya traducidos */
var I18N_KEYS={{I18N_KEYS}};
var LANG='es',TRM=null,TRX=null,TRP=null,TRMSG=null,langBusy=false;
var ES_M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],ES_m=['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sept.','oct.','nov.','dic.'],ES_D=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
var RE_NUM=/\d+(?:[.,]\d+)*/g,RE_M=new RegExp('\\b('+ES_M.join('|')+')\\b','gi'),RE_m=new RegExp('(^|[^A-Za-zÁÉÍÓÚáéíóúñÑ])('+ES_m.map(function(x){return x.replace('.','\\.');}).join('|')+')(?![A-Za-z])','gi');
function langSaved(){try{return localStorage.getItem('portal_lang')||'';}catch(e){return '';}}
function capF(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
function trCore(t){ /* traducción exacta con números, meses y días */
  if(!TRM)return null;var nums=[],ms=[],mss=[];
  var k=t.replace(RE_NUM,function(x){nums.push(x);return '{n}';});
  k=k.replace(RE_m,function(a,pre,x){mss.push(ES_m.indexOf(x.toLowerCase()));return pre+'{m}';});
  k=k.replace(RE_M,function(x,g,off){ms.push([ES_M.indexOf(x.toLowerCase()),x.charAt(0)===x.charAt(0).toUpperCase()&&(off===0||LANG==='en'||LANG==='de')]);return '{M}';});
  if(k==='{M}'&&ms.length){var a=ms[0];return a[1]?capF(TRX.M[a[0]]):TRX.M[a[0]];}
  var di=ES_D.indexOf(k.toLowerCase());if(di>=0&&!nums.length)return k.charAt(0)===k.charAt(0).toUpperCase()?capF(TRX.D[di]):TRX.D[di];
  var v=TRM.get(k);if(v==null)return null;
  return v.replace(/\{n\}/g,function(){return nums.length?nums.shift():'';}).replace(/\{m\}/g,function(){var i=mss.shift();return i!=null?TRX.m[i]:'';}).replace(/\{M\}/g,function(){var a=ms.shift();return a?(a[1]?capF(TRX.M[a[0]]):TRX.M[a[0]]):'';});}
function trPrefix(t){for(var i=0;i<TRP.length;i++){var p=TRP[i][0];if(t.indexOf(p+' ')===0)return TRP[i][1]+' '+t.slice(p.length+1);}return null;}
function trText(raw,loose){
  if(!TRM||raw==null)return raw;var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(raw),t=m[2].replace(/\s+/g,' ');if(!t||!/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(t))return raw;
  var r=trCore(t);
  if(r==null){var segs=t.split(/( · | – | → )/);if(segs.length>1){var any=false;segs=segs.map(function(s,i){if(i%2)return s;var x=trCore(s)||trPrefix(s);if(x!=null){any=true;return x;}return s;});if(any)r=segs.join('');}}
  if(r==null)r=trPrefix(t);
  if(r==null&&loose)r=trLoose(t);
  return r==null?raw:m[1]+r+m[3];}
function trLoose(t){var out=t,hit=false;for(var i=0;i<TRMSG.length;i++){var k=TRMSG[i][0],p=out.indexOf(k);
    while(p>=0){var b=out.charAt(p-1),a=out.charAt(p+k.length);if(!/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(b)&&!/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(a)){out=out.slice(0,p)+TRMSG[i][1]+out.slice(p+k.length);hit=true;p=out.indexOf(k,p+TRMSG[i][1].length);}else p=out.indexOf(k,p+1);}}
  return hit?out:null;}
function trDom(root){if(!TRM||!root)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,list=[];while((n=w.nextNode()))list.push(n);
  list.forEach(function(n){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||(p.closest&&p.closest('.bub,.no-tr,.lang-pick')))return;
    var loose=!!(p.closest&&p.closest('.flash,.tk-banner'));var v=trText(n.nodeValue,loose);if(v!==n.nodeValue)n.nodeValue=v;});
  [].forEach.call(root.querySelectorAll('[placeholder],[title],[aria-label]'),function(el){['placeholder','title','aria-label'].forEach(function(a){var v=el.getAttribute(a);if(v){var x=trText(v);if(x!==v)el.setAttribute(a,x);}});});}
function langPicker(){var cur=LANG;return '<span class="lang-pick no-tr" title="Idioma / Language">🌐 <select data-chg="lang" aria-label="Idioma">'+LANGS.filter(function(l){return LANG_READY.indexOf(l[0])>=0;}).map(function(l){return '<option value="'+l[0]+'"'+(l[0]===cur?' selected':'')+'>'+l[1]+'</option>';}).join('')+'</select></span>';}
function langDecorate(){var root=document.getElementById('app');if(!root)return;
  if(LANG_READY.length>1&&!root.querySelector('.lang-pick')){var tb=root.querySelector('.topbar');var wrap=document.createElement('span');wrap.innerHTML=langPicker();var el=wrap.firstChild;
    if(tb)tb.insertBefore(el,tb.lastChild);else{el.classList.add('floating');root.appendChild(el);}}
  trDom(root);try{document.title=trText('Portal del empleado')+' · García de Pou';}catch(e){}}
function applyDir(){var h=document.documentElement;h.setAttribute('lang',LANG);h.setAttribute('dir',LANG==='ar'?'rtl':'ltr');}
function loadLang(code){
  if(!code||code==='es'||LANG_READY.indexOf(code)<0){LANG='es';TRM=null;applyDir();return Promise.resolve();}
  if(code===LANG&&TRM)return Promise.resolve();
  langBusy=true;
  return i18nFetch(code).then(function(j){
    var m=new Map(),pre=[],msg=[];I18N_KEYS.forEach(function(kt,i){var v=j.t[i];if(v==null||v==='')return;m.set(kt[0],v);
      if(/[:,]$/.test(kt[0])||/^(Pedido el|Formas parte del|Hola,)$/.test(kt[0]))pre.push([kt[0],v]);
      if(kt[0].indexOf('{')<0&&kt[0].length>=4)msg.push([kt[0],v]);});
    pre.sort(function(a,b){return b[0].length-a[0].length;});msg.sort(function(a,b){return b[0].length-a[0].length;});
    TRM=m;TRP=pre;TRMSG=msg;TRX={M:j.M,m:j.m,D:j.D};LANG=code;applyDir();langBusy=false;
  },function(){langBusy=false;LANG='es';TRM=null;applyDir();});}
function setLang(code,persist){try{localStorage.setItem('portal_lang',code);}catch(e){}
  if(persist!==false&&S.session){var u=me();if(u&&u.lang!==code){u.lang=code;}}
  loadLang(code).then(function(){render(false);});}
document.addEventListener('change',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-chg');if(c==='lang')setLang(e.target.value);});
(function(){var _c=window.confirm,_p=window.prompt,_a=window.alert;
  window.confirm=function(m){return _c.call(window,trMsg(m));};window.prompt=function(m,d){return _p.call(window,trMsg(m),d);};window.alert=function(m){return _a.call(window,trMsg(m));};})();
function trMsg(m){if(!TRM||m==null)return m;return String(m).split('\n').map(function(l){return trText(l,true);}).join('\n');}
render=(function(orig){return function(a){
  if(S&&S.session&&!langBusy){var u=me();if(u&&u.lang&&u.lang!==LANG&&LANG_READY.indexOf(u.lang)>=0){try{localStorage.setItem('portal_lang',u.lang);}catch(e){}loadLang(u.lang).then(function(){render(false);});}
    else if(u&&!u.lang&&LANG!=='es'){u.lang=LANG;}}
  orig(a);langDecorate();};})(render);
var LANG_V='1795709252';
(function(){var l=langSaved();if(l&&l!=='es')loadLang(l).then(function(){try{render(false);}catch(e){}});})();

