/* ---------- nómina ---------- */
function payrollStatus(){
  var t=today(),ts=isoD(t),rows=S.payroll.filter(function(r){return r.pay>=ts;}).sort(function(a,b){return a.pay<b.pay?-1:1;});
  if(!rows.length)return null;var r=rows[0];
  var dc=diffDays(parseD(r.close),t),dp=diffDays(parseD(r.pay),t),phase=dc>=0?'open':'closed';
  return {period:r.period,label:periodLabel(r.period),close:r.close,pay:r.pay,note:r.note,dc:dc,dp:dp,phase:phase,warning:phase==='open'&&dc<=WARN_DAYS};
}

