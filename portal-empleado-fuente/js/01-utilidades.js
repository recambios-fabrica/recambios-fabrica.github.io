/* ---------- utilidades ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function pad(n){return (n<10?'0':'')+n;}
function isoD(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function parseD(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function today(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x;}
function diffDays(a,b){return Math.round((a-b)/86400000);}
function nowStr(){var d=new Date();return isoD(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
function monthEnd(y,m){return new Date(y,m+1,0).getDate();}
function fechaCorta(s){var d=parseD(s);return d.getDate()+' '+MONTHS_SHORT[d.getMonth()];}
function fechaLarga(s){var d=parseD(s);return WEEKDAYS[(d.getDay()+6)%7]+' '+d.getDate()+' de '+MONTHS[d.getMonth()];}
function periodLabel(p){var a=p.split('-');return cap(MONTHS[+a[1]-1])+' '+a[0];}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function f1(n){return (Math.round(n*10)/10).toFixed(1);}
function dias(n){return n===0?'hoy':n===1?'mañana':'en '+n+' días';}
function byId(list,id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}

