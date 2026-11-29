/* ---------- visor de PDF de ejemplo ---------- */
function modal(title,body){
  var m=document.createElement('div');m.className='demo-modal';m.innerHTML='<div class="demo-modal-box" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="row"><b>'+esc(title)+'</b><button data-act="closemodal" aria-label="Cerrar">✕</button></div>'+body+'</div>';
  document.body.appendChild(m);
}

