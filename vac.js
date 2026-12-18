/*
 * Vacaciones de los mecánicos 2027. SOLO ADMINISTRADORES.
 * Calendario laboral de fábrica 2027; cada mecánico (nº de operario, equipo, turno) marca sus días
 * y la página avisa si coinciden más mecánicos del mismo equipo de los permitidos.
 * Datos: colección "vac_mecanicos" (un documento por mecánico) y "vac_config/general".
 */
(function () {
  'use strict';
  const Y = 2027, COL = 'vac_mecanicos', CFG = 'vac_config';
  const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const COLS = ['#0a5cff', '#e6261f', '#00a05a', '#8a3ffc', '#ff7a00', '#0096a8', '#c2185b', '#6d4c41', '#5c6bc0', '#7cb342', '#d4a000', '#455a64', '#ef6c9a', '#1b8a8f', '#9e7b00', '#3949ab', '#b23c17', '#2e7d32', '#7b1fa2', '#00838f'];
  // Calendario laboral 2027 de fábrica
  const FN = ['01-01', '01-06', '03-26', '03-29', '05-01', '06-24', '09-11', '10-12', '11-01', '12-06', '12-08', '12-25'];
  const FL = ['05-03', '06-29'];
  const TR = ['04-30', '09-13', '12-24'];
  const VF = ['06-25', '06-28', '10-11', '12-07', '12-31'];
  const tipo = {};
  FN.forEach(d => tipo[Y + '-' + d] = ['fn', 'Fiesta nacional/autonómica']);
  FL.forEach(d => tipo[Y + '-' + d] = ['fl', 'Fiesta local']);
  TR.forEach(d => tipo[Y + '-' + d] = ['tr', 'Traslado de sábado festivo']);
  VF.forEach(d => tipo[Y + '-' + d] = ['vf', 'Vacaciones de fábrica']);

  const p2 = n => String(n).padStart(2, '0');
  const iso = t => t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
  const key = (m, d) => Y + '-' + p2(m + 1) + '-' + p2(d);
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const dow = k => (parse(k).getDay() + 6) % 7;
  const laborable = k => dow(k) < 5 && !tipo[k];
  const fmt = k => { const t = parse(k); return t.getDate() + ' ' + MES[t.getMonth()].slice(0, 3).toLowerCase(); };
  const nextDay = k => { const t = parse(k); t.setDate(t.getDate() + 1); return iso(t); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nom = m => m.num ? (m.num + (m.nombre ? ' · ' + m.nombre : '')) : (m.nombre || '');
  const grp = m => m.grupo || 'Sin equipo';

  const V = { db: null, mecs: [], sel: null, max: 1, borrar: null, edit: null, msg: '', uno: true, dias: 0, unidad: 'lab', vista: 'mec', acceso: [], gente: null };
  try { if (localStorage.getItem('rgv-vista') === 'jar') V.vista = 'jar'; } catch (_) {}
  const col = m => m.colectivo === 'jar' ? 'jar' : 'mec';
  const vis = () => V.mecs.filter(m => col(m) === V.vista);
  const tope = m => (m.tope !== '' && m.tope != null && !isNaN(+m.tope)) ? +m.tope : V.dias;
  const JOR = 465; // jornada de 7 h 45 min, en minutos
  const acum = m => Math.max(0, +m.acum || 0);
  const mins = m => Math.max(0, +m.minutos || 0);
  const pas = m => acum(m) + mins(m) / JOR; // del año pasado, en días
  const total = m => tope(m) + pas(m);
  const hm = n => { const t = Math.round(n * 60); return Math.floor(t / 3600) + ' h ' + Math.floor(t % 3600 / 60) + ' min'; };
  const val = (m, k) => (m.medios || []).includes(k) ? 0.5 : 1;
  const usados = m => m.dias.filter(k => V.unidad === 'nat' || laborable(k)).reduce((a, k) => a + val(m, k), 0);
  const nf = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const medio = v => Math.max(0, Math.round((+String(v).replace(',', '.') || 0) * 2) / 2);
  const UN = () => V.unidad === 'nat' ? 'nat.' : 'lab.';
  const guardaCfg = async () => { try { await V.db.collection(CFG).doc('general').set({ max: V.max, dias: V.dias, unidad: V.unidad }); } catch (_) {} };
  try { V.uno = localStorage.getItem('rgv-uno') !== '0'; } catch (_) {}
  const UNO = '#4A5568', SELC = '#C9772E';
  const $ = id => document.getElementById(id);

  function porDia() { const r = {}; vis().forEach(m => (m.dias || []).forEach(k => (r[k] = r[k] || []).push(m))); return r; }
  function choques(who) { const g = {}; who.forEach(m => (g[grp(m)] = g[grp(m)] || []).push(m)); return Object.entries(g).filter(([, l]) => l.length > V.max); }

  function css() {
    if ($('rgv-css')) return;
    const s = document.createElement('style'); s.id = 'rgv-css';
    s.textContent = `
    #rgv{position:fixed;inset:0;z-index:9000;background:linear-gradient(rgba(243,242,238,.94),rgba(243,242,238,.94)),url(fondo.jpg) center/cover fixed,#f3f2ee;overflow:auto;font:14px/1.45 'IBM Plex Sans',system-ui,sans-serif;color:#1c1f22}
    #rgv header{position:sticky;top:0;z-index:3;background:#0B66C3;color:#fff;display:flex;align-items:center;gap:14px;padding:10px 22px;flex-wrap:wrap}
    #rgv header img{height:22px} #rgv header b{font-size:16px} #rgv header .sp{flex:1}
    #rgv header button{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:6px;padding:4px 12px;cursor:pointer;font:inherit}
    #rgv-st{font-size:12px;opacity:.85}
    .rgv-tabs{display:inline-flex;background:rgba(255,255,255,.15);border-radius:8px;padding:2px}
    #rgv header .rgv-tabs button{border:0;border-radius:6px;padding:4px 14px;font-weight:600}
    #rgv header .rgv-tabs button.on{background:#fff;color:#0B66C3}
    .rgv-acc label{display:flex;align-items:center;gap:8px;font-size:13px;color:#1c1f22;margin:4px 0}.rgv-acc input{width:18px;min-height:0;height:18px}
    #rgv main{max-width:1400px;margin:0 auto;padding:18px 22px 60px;display:grid;grid-template-columns:minmax(0,330px) minmax(0,1fr);gap:20px}
    @media(max-width:880px){#rgv main{grid-template-columns:minmax(0,1fr);padding:14px 12px 60px}}
    .rgv-p{background:#fff;border:1px solid #dddbd4;border-radius:10px;padding:14px 16px;margin-bottom:14px}
    .rgv-p h3{margin:0 0 10px;font-size:15px}
    .rgv-p input,.rgv-p select{padding:8px 10px;border:1px solid #dddbd4;border-radius:8px;font:inherit;background:#fff;width:100%;box-sizing:border-box;min-height:38px}
    .rgv-p label{display:block;font-size:12px;color:#55595e;margin:8px 0 3px}
    .rgv-r{display:flex;gap:8px;flex-wrap:wrap}.rgv-r>*{flex:1 1 120px}
    .rgv-btn{padding:8px 14px;border:0;border-radius:8px;background:#e8590c;color:#fff;font:600 14px 'IBM Plex Sans',system-ui,sans-serif;cursor:pointer;min-height:38px}
    .rgv-btn.sec{background:#fff;color:#1c1f22;border:1px solid #dddbd4;font-weight:500}
    .rgv-h{font-size:13px;color:#55595e;margin:8px 0 0}
    .rgv-gh{margin:12px 0 4px;font-size:12px;font-weight:700;color:#55595e;text-transform:uppercase;letter-spacing:.02em}
    .rgv-gh:first-child{margin-top:0}
    .rgv-m{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;cursor:pointer;border:2px solid transparent}
    .rgv-m:hover{background:#f7f6f2}.rgv-m.on{border-color:#e8590c;background:#fff6f0}
    .rgv-sw{width:14px;height:14px;border-radius:4px;flex:none}
    .rgv-m b{flex:1;font-weight:600;font-size:13px;line-height:1.3;overflow-wrap:anywhere}
    .rgv-m b span{display:block;font-weight:400;font-size:12px;color:#55595e}
    .rgv-m small{color:#55595e;font-size:12px;text-align:right;line-height:1.25;white-space:nowrap}
    .rgv-x{border:0;background:transparent;color:#55595e;font:12px 'IBM Plex Sans',system-ui,sans-serif;cursor:pointer;padding:4px 6px;border-radius:6px}
    .rgv-x:hover{background:#eeede8}.rgv-x.ok{background:#b42318;color:#fff}
    .rgv-ed{border:2px solid #e8590c;border-radius:8px;padding:4px 10px 10px;margin:4px 0}
    .rgv-cols{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
    .rgv-c{width:26px;height:26px;border-radius:6px;border:2px solid #fff;box-shadow:0 0 0 1px #dddbd4;cursor:pointer;padding:0}
    .rgv-c.on{box-shadow:0 0 0 2px #1c1f22}
    .rgv-cols input[type=color]{width:40px;height:30px;padding:0 2px;min-height:0;cursor:pointer}
    .rgv-bar{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr) 70px;gap:8px;align-items:center;font-size:12px;margin:3px 0}
    .rgv-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .rgv-trk{height:14px;background:#efeee9;border-radius:4px;position:relative;overflow:hidden}
    .rgv-trk i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
    .rgv-mesg{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;align-items:end;height:120px;margin-top:6px}
    .rgv-mesg div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;color:#55595e}
    .rgv-mesg b{display:block;width:100%;background:#4A5568;border-radius:4px 4px 0 0;min-height:1px}
    .rgv-gr2{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px}@media(max-width:1000px){.rgv-gr2{grid-template-columns:minmax(0,1fr)}}
    .rgv-fil{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff6f0;border:1px solid #f3c7a8;border-radius:10px;padding:8px 12px;margin-bottom:12px;font-size:13px}
    .rgv-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px;text-align:center}
    .rgv-res div{background:#f7f6f2;border-radius:8px;padding:6px 4px;font-size:11px;color:#55595e}.rgv-res b{display:block;font-size:20px;color:#1c1f22}
    #rgv-conf{list-style:none;margin:0;padding:0}
    #rgv-conf li{padding:8px 0;border-top:1px solid #eeede8;font-size:13px}#rgv-conf li:first-child{border-top:0}
    #rgv-conf b{color:#b42318}.rgv-ok{color:#1a7f37;font-weight:600}
    .rgv-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:#55595e;margin-bottom:12px}
    .rgv-leg span{display:inline-flex;align-items:center;gap:5px}.rgv-leg i{width:12px;height:12px;border-radius:3px;display:inline-block}
    #rgv-cal{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
    .rgv-mes{background:#fff;border:1px solid #dddbd4;border-radius:10px;padding:10px 12px}
    .rgv-mes h4{margin:0 0 6px;display:flex;justify-content:space-between;font-size:14px}
    .rgv-mes h4 small{font-weight:400;color:#55595e;font-size:12px}
    .rgv-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
    .rgv-g .h{font-size:11px;color:#55595e;text-align:center}
    .rgv-d{position:relative;aspect-ratio:1;border-radius:6px;display:flex;align-items:center;justify-content:center;font:13px 'IBM Plex Sans',system-ui,sans-serif;cursor:pointer;user-select:none;border:0;padding:0;background:transparent;color:#1c1f22}
    .rgv-d:hover{box-shadow:inset 0 0 0 2px #1c1f22}
    .rgv-d.we{color:#9a9da1;background:#f3f2ee}
    .rgv-d.fn{background:#F6CFCF;color:#8A1C1C;font-weight:600}.rgv-d.fl{background:#FBF1B0;color:#6B5A00;font-weight:600}
    .rgv-d.tr{background:#CDEBF7;color:#0B5A75;font-weight:600}.rgv-d.vf{background:#DCEFD4;color:#2F6B1E;font-weight:600}
    .rgv-d.v{color:#fff;font-weight:600}
    .rgv-half{position:absolute;bottom:1px;right:3px;font-size:10px;font-weight:700;line-height:1}
    .rgv-d.c{box-shadow:inset 0 0 0 2px #fff,0 0 0 2px #C0392B}
    .rgv-d em{position:absolute;top:-5px;right:-5px;background:#b42318;color:#fff;font-style:normal;font-size:10px;font-weight:700;border-radius:99px;min-width:16px;height:16px;line-height:16px;text-align:center;padding:0 3px}
    @keyframes rgvp{50%{box-shadow:inset 0 0 0 3px transparent}}
    @media (prefers-reduced-motion:reduce){.rgv-d.c{animation:none}}`;
    document.head.appendChild(s);
  }

  async function open() {
    if (!window.RG_PRIV) return;
    const admin = RG_PRIV.isAdmin();
    if (!admin) { try { const db0 = await claude.use('db'); const s0 = await db0.collection(CFG).doc('acceso').get(); const me0 = RG_PRIV.me(); if (!(s0.exists && me0 && ((s0.data() || {}).ids || []).includes(me0.id))) { alert('No tienes acceso a las vacaciones.'); return; } } catch (_) { return; } }
    css();
    let d = $('rgv');
    if (!d) {
      d = document.createElement('div'); d.id = 'rgv';
      d.innerHTML = `<header><img src="logo.png" alt=""><b>Vacaciones ${Y}</b><span class="rgv-tabs"><button type="button" data-vista="mec">Mecánicos</button><button type="button" data-vista="jar">Jardineros</button></span><span id="rgv-st">Cargando…</span><span class="sp"></span><button id="rgv-xx">← Volver a pedidos</button></header>
      <main>
        <div class="rgv-side">
          <section class="rgv-p"><h3 id="rgv-tit">Mecánicos</h3><div id="rgv-lista"></div>
            <form id="rgv-add" style="margin-top:10px"><div class="rgv-r"><input id="rgv-nop" placeholder="Nº operario" maxlength="12" inputmode="numeric" style="flex:0 1 110px"><input id="rgv-nno" placeholder="Nombre" maxlength="60"></div>
            <div class="rgv-r" style="margin-top:6px"><input id="rgv-ngr" placeholder="Equipo" maxlength="30" list="rgv-grs"><button class="rgv-btn" type="submit" style="flex:0 0 auto">Añadir</button></div><datalist id="rgv-grs"></datalist></form>
            <p class="rgv-h">Elige un mecánico y pulsa un día del calendario: una vez, día entero; otra vez, medio día (½); otra vez, se quita.</p></section>
          <section class="rgv-p"><h3>Añadir un periodo</h3><form id="rgv-rg">
            <label for="rgv-rm">Mecánico</label><select id="rgv-rm"></select>
            <div class="rgv-r"><div><label for="rgv-de">Desde</label><input id="rgv-de" type="date" min="${Y}-01-01" max="${Y}-12-31"></div><div><label for="rgv-a">Hasta</label><input id="rgv-a" type="date" min="${Y}-01-01" max="${Y}-12-31"></div></div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#1c1f22;margin-top:10px;cursor:pointer"><input type="checkbox" id="rgv-med" style="width:18px;height:18px;min-height:0"> Medio día</label>
            <div class="rgv-r" style="margin-top:10px"><button class="rgv-btn" type="submit">Marcar</button><button class="rgv-btn sec" type="button" id="rgv-qt">Quitar</button></div>
            <p class="rgv-h" id="rgv-rmsg"></p></form></section>
          <section class="rgv-p"><h3>Días de vacaciones</h3>
            <div id="rgv-res" class="rgv-res"></div>
            <div class="rgv-r"><div><label for="rgv-dias">Días de libre elección por persona</label><input id="rgv-dias" type="number" min="0" max="60" step="0.5" placeholder="17"></div>
            <div><label for="rgv-uni">Se cuentan</label><select id="rgv-uni"><option value="lab">Días laborables</option><option value="nat">Días naturales</option></select></div></div>
            <p class="rgv-h">Los 5 días de vacaciones de fábrica son fijos y ya están marcados en el calendario. Si a alguien le corresponden otros días de libre elección, cámbialo en «Editar».</p></section>
          <section class="rgv-p"><h3>Coincidencias</h3>
            <label for="rgv-max">Máximo del mismo equipo de vacaciones a la vez</label>
            <select id="rgv-max"><option value="1">1 por equipo (no puede coincidir nadie)</option><option value="2">2</option><option value="3">3</option></select>
            <ul id="rgv-conf" style="margin-top:10px"></ul></section>
          ${RG_PRIV.isAdmin() ? '<section class="rgv-p"><h3>Quién más puede verlo</h3><p class="rgv-h" style="margin-top:0">Usuarios de la web que pueden abrir y editar las vacaciones, además de los administradores.</p><div id="rgv-acc" class="rgv-acc"></div></section>' : ''}
          <section class="rgv-p"><h3>Exportar</h3><button class="rgv-btn sec" id="rgv-xls" style="width:100%">⬇ Descargar Excel</button><p class="rgv-h" id="rgv-xmsg">Periodos de cada mecánico y calendario día a día.</p></section>
        </div>
        <div>
          <div class="rgv-leg"><span><i style="background:#F6CFCF"></i>Fiesta nacional / autonómica</span><span><i style="background:#FBF1B0"></i>Fiesta local</span><span><i style="background:#CDEBF7"></i>Traslado de sábado festivo</span><span><i style="background:#DCEFD4"></i>Vacaciones de fábrica</span><span><i style="background:#f3f2ee;box-shadow:inset 0 0 0 1px #e2e0da"></i>Fin de semana</span><span><i style="box-shadow:0 0 0 2px #C0392B"></i>Coincidencia</span><span id="rgv-leg1"><i style="background:#4A5568"></i>Vacaciones <i style="background:#C9772E;margin-left:6px"></i>Persona elegida</span><label style="display:inline-flex;align-items:center;gap:6px;margin-left:auto;cursor:pointer;color:#1c1f22"><input type="checkbox" id="rgv-uno" style="width:18px;height:18px;min-height:0"> Un color por mecánico</label></div>
          <section class="rgv-p" id="rgv-gr"></section>
          <div id="rgv-fil" class="rgv-fil" style="display:none"></div>
          <div id="rgv-cal"></div>
        </div>
      </main>`;
      document.body.appendChild(d);
      bind(d);
    }
    d.style.display = ''; document.body.style.overflow = 'hidden';
    clearInterval(V.tick); V.tick = setInterval(() => { if (!document.hidden && RG_PRIV.sync) RG_PRIV.sync(); }, 1500);
    if (!V.db) {
      V.db = await claude.use('db');
      V.db.collection(COL).onSnapshot(sn => {
        const n = sn.docs.filter(x => x.exists).map(x => { const o = x.data() || {}; return { id: x.id, num: o.num || '', nombre: o.nombre || '', grupo: o.grupo || '', turno: o.turno || '', color: o.color || COLS[0], orden: o.orden || 0, colectivo: o.colectivo === 'jar' ? 'jar' : 'mec', dias: [...(o.dias || [])], medios: [...(o.medios || [])], tope: o.tope == null ? '' : o.tope, acum: +o.acum || 0, minutos: +o.minutos || 0 }; });
        const go = {}; n.sort((a, b) => a.orden - b.orden).forEach(m => { if (!(grp(m) in go)) go[grp(m)] = m.orden; });
        n.sort((a, b) => go[grp(a)] - go[grp(b)] || a.orden - b.orden);
        V.mecs = n; if (V.sel && !n.some(m => m.id === V.sel)) V.sel = null; if (V.edit && !n.some(m => m.id === V.edit)) V.edit = null;
        st('Guardado en línea'); draw();
      }, () => st('No se han podido cargar los datos'));
      V.db.collection(CFG).doc('acceso').onSnapshot(s => { V.acceso = s.exists ? [...((s.data() || {}).ids || [])] : []; drawAcc(); });
      if (RG_PRIV.isAdmin() && RG_PRIV.people) RG_PRIV.people().then(l => { const me0 = RG_PRIV.me(); V.gente = (l || []).filter(p => !me0 || p.id !== me0.id); drawAcc(); }).catch(() => { V.gente = []; drawAcc(); });
      V.db.collection(CFG).doc('general').onSnapshot(s => { if (s.exists) { const o = s.data() || {}; const v = +o.max; if (v) { V.max = v; $('rgv-max').value = String(v); } V.dias = +o.dias || 0; V.unidad = o.unidad === 'nat' ? 'nat' : 'lab'; if (document.activeElement !== $('rgv-dias')) $('rgv-dias').value = V.dias || ''; $('rgv-uni').value = V.unidad; draw(); } });
    }
    draw();
  }
  const st = t => { const e = $('rgv-st'); if (e) e.textContent = t; };

  function drawLista() {
    const keep = V.edit && $('rgv-enum') ? ['rgv-enum', 'rgv-enom', 'rgv-egr', 'rgv-etu', 'rgv-eco', 'rgv-eto', 'rgv-eac', 'rgv-emi'].map(i => [i, $(i).value]) : null, foc = document.activeElement && document.activeElement.id;
    let ult = null;
    $('rgv-lista').innerHTML = vis().length ? vis().map(m => {
      const cab = grp(m) !== ult ? `<p class="rgv-gh">${esc(ult = grp(m))}</p>` : '';
      if (m.id === V.edit) return cab + `<form class="rgv-ed" id="rgv-edf"><label for="rgv-enum">Nº operario</label><input id="rgv-enum" value="${esc(m.num)}" maxlength="12" inputmode="numeric"><label for="rgv-enom">Nombre</label><input id="rgv-enom" value="${esc(m.nombre)}" maxlength="60"><label for="rgv-egr">Equipo</label><input id="rgv-egr" value="${esc(m.grupo)}" maxlength="30" list="rgv-grs"><label for="rgv-etu">Turno</label><input id="rgv-etu" value="${esc(m.turno)}" maxlength="30"><label for="rgv-eto">Días de libre elección (vacío = los generales${V.dias ? ', ' + V.dias : ''})</label><input id="rgv-eto" type="number" min="0" max="60" step="0.5" value="${esc(m.tope)}"><label for="rgv-eac">Días pendientes del año pasado</label><input id="rgv-eac" type="number" min="0" max="60" step="0.5" value="${acum(m) || ''}" placeholder="0"><label for="rgv-emi">Minutos pendientes del año pasado (se pasan a días con jornada de 7 h 45 min)</label><input id="rgv-emi" type="number" min="0" max="30000" step="0.01" value="${mins(m) || ''}" placeholder="0"><label for="rgv-eco">Color</label><div class="rgv-cols">${COLS.map(c => `<button type="button" class="rgv-c${c === m.color ? ' on' : ''}" data-col="${c}" style="background:${c}" title="${c}"></button>`).join('')}<input id="rgv-eco" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(m.color) ? m.color : '#0a5cff')}" title="Otro color"></div><div class="rgv-r" style="margin-top:10px"><button class="rgv-btn" type="submit">Guardar</button><button class="rgv-btn sec" type="button" data-cancel>Cancelar</button></div><p class="rgv-h" id="rgv-emsg"></p></form>`;
      const u = usados(m), t = total(m), q = t - u;
      return cab + `<div class="rgv-m${m.id === V.sel ? ' on' : ''}" data-id="${esc(m.id)}" tabindex="0">${V.uno ? '' : `<span class="rgv-sw" style="background:${esc(m.color)}"></span>`}<b>${esc(nom(m))}${m.turno ? `<span>${esc(m.turno)}</span>` : ''}</b><small${t && q < 0 ? ' style="color:#b42318;font-weight:700"' : ''}>${t ? `${nf(u)} de ${nf(t)} ${UN()}<br>${q >= 0 ? 'quedan ' + nf(q) : 'se pasa ' + nf(-q)}${pas(m) ? `<br>(${nf(pas(m))} del año pasado${mins(m) ? ': ' + hm(mins(m)) : ''})` : ''}` : `${nf(u)} ${UN()}`}</small><button class="rgv-x" type="button" data-edit="${esc(m.id)}">Editar</button><button class="rgv-x${V.borrar === m.id ? ' ok' : ''}" type="button" data-del="${esc(m.id)}">${V.borrar === m.id ? '¿Borrar?' : 'Quitar'}</button></div>`;
    }).join('') : '<p class="rgv-h" style="margin:0">Todavía no hay nadie en esta lista.</p>';
    if (keep) { keep.forEach(([i, v]) => { if ($(i)) $(i).value = v; }); if (foc && $(foc)) $(foc).focus(); }
    $('rgv-grs').innerHTML = [...new Set(vis().map(x => x.grupo).filter(Boolean))].map(g => `<option value="${esc(g)}">`).join('');
    const o = $('rgv-rm').value;
    $('rgv-rm').innerHTML = vis().map(m => `<option value="${esc(m.id)}">${esc(nom(m))}</option>`).join('');
    if (V.sel && vis().some(m => m.id === V.sel)) $('rgv-rm').value = V.sel; else if (o) $('rgv-rm').value = o;
  }

  function drawCal() {
    const pd = porDia(); let h = '';
    for (let m = 0; m < 12; m++) {
      const n = new Date(Y, m + 1, 0).getDate(), first = (new Date(Y, m, 1).getDay() + 6) % 7;
      let lab = 0; for (let d = 1; d <= n; d++) if (laborable(key(m, d))) lab++;
      h += `<div class="rgv-mes"><h4>${MES[m]}<small>${lab} días laborables</small></h4><div class="rgv-g">` + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<span class="h">${x}</span>`).join('') + '<span></span>'.repeat(first);
      for (let d = 1; d <= n; d++) {
        const k = key(m, d), t = tipo[k], w = dow(k) > 4, todos = pd[k] || [], who = V.sel ? todos.filter(x => x.id === V.sel) : todos;
        let cls = 'rgv-d', sty = '', tit = fmt(k) + (t ? ' · ' + t[1] : w ? ' · fin de semana' : ''), badge = '';
        if (who.length) {
          cls += ' v'; const c = V.uno ? [V.sel ? SELC : UNO] : who.map(x => x.color);
          sty = c.length === 1 ? `background:${c[0]}` : `background:linear-gradient(135deg,${c.map((x, i) => `${x} ${i * 100 / c.length}% ${(i + 1) * 100 / c.length}%`).join(',')})`;
          tit += ' · ' + who.map(x => nom(x) + (val(x, k) < 1 ? ' (medio día)' : '')).join(', ');
          if (who.some(x => val(x, k) < 1)) badge += '<small class="rgv-half">½</small>';
          const ch = laborable(k) ? choques(todos).filter(([, l]) => !V.sel || l.some(x => x.id === V.sel)) : [];
          if (ch.length) { cls += ' c'; badge += `<em>${Math.max(...ch.map(([, l]) => l.length))}</em>`; tit += ' · COINCIDEN: ' + ch.map(([g, l]) => g + ' (' + l.map(nom).join(', ') + ')').join('; '); }
        } else if (t) cls += ' ' + t[0]; else if (w) cls += ' we';
        h += `<button class="${cls}" type="button" data-k="${k}" style="${esc(sty)}" title="${esc(tit)}">${d}${badge}</button>`;
      }
      h += '</div></div>';
    }
    $('rgv-cal').innerHTML = h;
  }

  function seguido(a, b) { const t = parse(a); for (let i = 0; i < 10; i++) { t.setDate(t.getDate() + 1); const k = iso(t); if (k === b) return true; if (laborable(k)) return false; } return false; }
  function rachas(m) { // tramos de días laborables seguidos
    const ds = m.dias.filter(laborable).sort(), out = []; let r = null;
    ds.forEach(k => { if (r && seguido(r.fin, k)) { r.fin = k; r.n++; } else out.push(r = { ini: k, fin: k, n: 1 }); });
    return out;
  }
  function drawConf() {
    const pd = porDia(), items = [];
    Object.keys(pd).sort().forEach(k => { if (laborable(k)) choques(pd[k]).forEach(([g, l]) => items.push({ k, g, l })); });
    const largas = []; vis().forEach(m => rachas(m).forEach(r => { if (r.n > 15) largas.push({ m, r }); }));
    if (!items.length && !largas.length) { $('rgv-conf').innerHTML = `<li class="rgv-ok">${vis().length ? 'Sin coincidencias. Todo cuadra.' : 'Añade personas para empezar.'}</li>`; return; }
    const gr = [], ab = {};
    items.forEach(({ k, g: eq, l }) => { const ids = l.map(x => x.id).sort().join('|'), g = ab[eq + ids]; if (g && seguido(g.fin, k)) { g.fin = k; g.n++; } else gr.push(ab[eq + ids] = { eq, ini: k, fin: k, n: 1, who: l }); });
    gr.sort((a, b) => a.ini < b.ini ? -1 : 1);
    $('rgv-conf').innerHTML = gr.map(g => `<li><b>${g.ini === g.fin ? fmt(g.ini) : fmt(g.ini) + ' – ' + fmt(g.fin)}</b> · ${g.n} día${g.n > 1 ? 's' : ''} laborable${g.n > 1 ? 's' : ''} · ${esc(g.eq)}<br>${g.who.map(x => esc(nom(x))).join(', ')}</li>`).join('')
      + largas.map(({ m, r }) => `<li><b>Más de 15 días seguidos</b> · ${esc(nom(m))}<br>${fmt(r.ini)} – ${fmt(r.fin)}: ${r.n} días laborables (máximo 15)</li>`).join('');
  }
  function draw() { if (!$('rgv-lista')) return; document.querySelectorAll('[data-vista]').forEach(b => b.classList.toggle('on', b.dataset.vista === V.vista)); $('rgv-tit').textContent = V.vista === 'jar' ? 'Jardineros' : 'Mecánicos'; drawLista(); drawCal(); drawConf(); drawGr(); drawFiltro(); drawRes(); drawAcc(); }
  function drawGr() {
    const el = $('rgv-gr'); if (!el) return;
    const L = vis(); if (!L.length) { el.style.display = 'none'; return; } el.style.display = '';
    const mx = Math.max(1, ...L.map(m => Math.max(total(m) || 0, usados(m))));
    const bars = L.map(m => { const u = usados(m), t = total(m), over = t && u > t;
      return `<div class="rgv-bar"><span title="${esc(nom(m))}">${esc(nom(m))}</span><div class="rgv-trk">${t ? `<i style="width:${t / mx * 100}%;background:#dcd9cf"></i>` : ''}<i style="width:${u / mx * 100}%;background:${over ? '#b42318' : (V.uno ? UNO : esc(m.color))}"></i></div><span>${nf(u)}${t ? ' / ' + nf(t) : ''} ${UN()}</span></div>`; }).join('');
    const pm = Array(12).fill(0); L.forEach(m => m.dias.forEach(k => { if (V.unidad === 'nat' || laborable(k)) pm[+k.slice(5, 7) - 1] += val(m, k); }));
    const pmx = Math.max(1, ...pm);
    const meses = pm.map((v, i) => `<div><span>${v ? nf(v) : ''}</span><b style="height:${v / pmx * 85}%"></b>${MES[i].slice(0, 3)}</div>`).join('');
    el.innerHTML = `<div class="rgv-gr2"><div><h3>Días cogidos por persona</h3>${bars}<p class="rgv-h">Barra gris: días que le corresponden (libre elección más los del año pasado). En rojo, si se pasa.</p></div><div><h3>Días de vacaciones por mes</h3><div class="rgv-mesg">${meses}</div><p class="rgv-h">Suma de días ${V.unidad === 'nat' ? 'naturales' : 'laborables'} de todas las personas de la lista.</p></div></div>`;
  }
  function drawFiltro() {
    const el = $('rgv-fil'); if (!el) return;
    const m = V.sel && V.mecs.find(x => x.id === V.sel);
    if (!m) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = `<span>Mostrando solo las vacaciones de <b>${esc(nom(m))}</b>.</span><button class="rgv-btn sec" type="button" id="rgv-todos">Ver las de todos</button>`;
    $('rgv-todos').onclick = () => { V.sel = null; drawLista(); drawCal(); drawFiltro(); };
  }
  function drawRes() {
    const el = $('rgv-res'); if (!el) return;
    const lib = V.dias || 0;
    el.innerHTML = `<div><b>${VF.length}</b>Vacaciones de fábrica</div><div><b>${lib ? nf(lib) : '—'}</b>Libre elección</div><div><b>${lib ? nf(lib + VF.length) : '—'}</b>Total</div>`;
  }
  function drawAcc() {
    const el = $('rgv-acc'); if (!el) return;
    if (!V.gente) { el.innerHTML = '<p class="rgv-h">Cargando usuarios…</p>'; return; }
    el.innerHTML = V.gente.length ? V.gente.map(p => `<label><input type="checkbox" data-acc="${esc(p.id)}"${V.acceso.includes(p.id) ? ' checked' : ''}> ${esc(p.name || p.email || '')}</label>`).join('') : '<p class="rgv-h">No hay más usuarios.</p>';
  }

  async function guardar(m) {
    try { await V.db.collection(COL).doc(m.id).set({ num: m.num || '', nombre: m.nombre || '', grupo: m.grupo || '', turno: m.turno || '', color: m.color, orden: m.orden, colectivo: col(m), dias: [...new Set(m.dias)].sort(), medios: [...new Set(m.medios || [])].filter(k => m.dias.includes(k)).sort(), tope: m.tope === '' || m.tope == null ? '' : +m.tope, acum: acum(m), minutos: mins(m) }); st('Guardado'); }
    catch (e) { st('No se ha podido guardar: ' + (e.message || e)); }
  }

  function rango(add) {
    const m = vis().find(x => x.id === $('rgv-rm').value), a = $('rgv-de').value, b = $('rgv-a').value || a, msg = $('rgv-rmsg');
    if (!m || !a) { msg.textContent = 'Elige mecánico y fechas.'; return; }
    if (b < a) { msg.textContent = 'La fecha «Hasta» es anterior a «Desde».'; return; }
    const med = add && $('rgv-med').checked; m.medios = m.medios || [];
    let n = 0; for (let k = a; k <= b; k = nextDay(k)) { const i = m.dias.indexOf(k), j = m.medios.indexOf(k);
      if (add) { if (i < 0) m.dias.push(k); if (med && j < 0) m.medios.push(k); if (!med && j >= 0) m.medios.splice(j, 1); n++; }
      else if (i >= 0) { m.dias.splice(i, 1); if (j >= 0) m.medios.splice(j, 1); n++; } }
    V.sel = m.id; draw(); guardar(m);
    msg.textContent = (add ? 'Marcados ' : 'Quitados ') + n + (med ? (n === 1 ? ' medio día' : ' medios días') : (n === 1 ? ' día' : ' días')) + ' a ' + nom(m) + '.';
  }

  function bind(d) {
    d.querySelector('#rgv-xx').onclick = () => { d.style.display = 'none'; document.body.style.overflow = ''; clearInterval(V.tick); };
    $('rgv-add').onsubmit = e => {
      e.preventDefault(); const n = $('rgv-nno').value.trim(), op = $('rgv-nop').value.trim();
      if (!n && !op) return;
      if (op && V.mecs.some(m => m.num === op)) { st('Ese nº de operario ya está'); return; }
      const used = V.mecs.map(m => m.color), color = COLS.find(c => !used.includes(c)) || COLS[V.mecs.length % COLS.length];
      const m = { id: 'op' + (op || Date.now().toString(36)), num: op, nombre: n, grupo: $('rgv-ngr').value.trim(), turno: '', colectivo: V.vista, color, orden: Math.max(0, ...V.mecs.map(x => x.orden)) + 1, dias: [] };
      if (V.mecs.some(x => x.id === m.id)) m.id = 'm' + Date.now().toString(36);
      V.mecs.push(m); V.sel = m.id; $('rgv-nno').value = ''; $('rgv-nop').value = ''; draw(); guardar(m);
    };
    const L = $('rgv-lista');
    L.addEventListener('click', async e => {
      const ed = e.target.closest('[data-edit]');
      if (ed) { V.edit = ed.dataset.edit; V.borrar = null; drawLista(); const f = $('rgv-enom'); if (f) f.focus(); return; }
      if (e.target.closest('[data-cancel]')) { V.edit = null; drawLista(); return; }
      const cb = e.target.closest('[data-col]');
      if (cb) { $('rgv-eco').value = cb.dataset.col; L.querySelectorAll('.rgv-c').forEach(x => x.classList.toggle('on', x === cb)); return; }
      if (e.target.closest('.rgv-ed')) return;
      const del = e.target.closest('[data-del]');
      if (del) {
        const id = del.dataset.del;
        if (V.borrar !== id) { V.borrar = id; drawLista(); return; }
        V.borrar = null; V.mecs = V.mecs.filter(m => m.id !== id); if (V.sel === id) V.sel = null; draw();
        try { await V.db.collection(COL).doc(id).delete(); st('Borrado'); } catch (_) { st('No se ha podido borrar'); }
        return;
      }
      const r = e.target.closest('.rgv-m'); if (r) { V.sel = r.dataset.id === V.sel ? null : r.dataset.id; V.borrar = null; drawLista(); drawCal(); drawFiltro(); }
    });
    L.addEventListener('submit', e => {
      e.preventDefault(); const m = V.mecs.find(x => x.id === V.edit); if (!m) return;
      const num = $('rgv-enum').value.trim(), nombre = $('rgv-enom').value.trim();
      if (!num && !nombre) { $('rgv-emsg').textContent = 'Pon al menos el número o el nombre.'; return; }
      if (num && V.mecs.some(x => x.id !== m.id && x.num === num)) { $('rgv-emsg').textContent = 'Ese nº de operario ya lo tiene otra persona.'; return; }
      Object.assign(m, { num, nombre, grupo: $('rgv-egr').value.trim(), turno: $('rgv-etu').value.trim(), color: $('rgv-eco').value || m.color, tope: $('rgv-eto').value.trim() === '' ? '' : medio($('rgv-eto').value), acum: medio($('rgv-eac').value), minutos: Math.max(0, Math.round((+String($('rgv-emi').value).replace(',', '.') || 0) * 100) / 100) });
      V.edit = null; draw(); guardar(m);
    });
    L.addEventListener('keydown', e => {
      if (e.key === 'Escape' && V.edit) { V.edit = null; drawLista(); return; }
      if (e.key === 'Enter' && e.target.classList.contains('rgv-m')) e.target.click();
    });
    $('rgv-cal').addEventListener('click', e => {
      const b = e.target.closest('.rgv-d'); if (!b) return;
      const m = V.mecs.find(x => x.id === V.sel);
      if (!m) { st(vis().length ? 'Primero elige a alguien de la lista' : 'Primero añade a alguien'); return; }
      const k = b.dataset.k, i = m.dias.indexOf(k); m.medios = m.medios || [];
      if (i < 0) { m.dias.push(k); m.medios = m.medios.filter(x => x !== k); }
      else if (!m.medios.includes(k)) m.medios.push(k);
      else { m.dias.splice(i, 1); m.medios = m.medios.filter(x => x !== k); }
      draw(); guardar(m);
    });
    $('rgv-rg').onsubmit = e => { e.preventDefault(); rango(true); };
    $('rgv-qt').onclick = () => rango(false);
    $('rgv-max').onchange = () => { V.max = +$('rgv-max').value; drawCal(); drawConf(); guardaCfg(); };
    $('rgv-dias').onchange = () => { const v = Math.min(60, medio($('rgv-dias').value)); V.dias = v; $('rgv-dias').value = v || ''; drawLista(); drawGr(); drawRes(); guardaCfg(); };
    $('rgv-uni').onchange = () => { V.unidad = $('rgv-uni').value; drawLista(); drawGr(); guardaCfg(); };
    $('rgv-xls').onclick = excel;
    d.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => { V.vista = b.dataset.vista; V.sel = null; V.edit = null; V.borrar = null; try { localStorage.setItem('rgv-vista', V.vista); } catch (_) {} draw(); });
    const acc = $('rgv-acc'); if (acc) acc.addEventListener('change', async e => { const id = e.target.dataset.acc; if (!id) return; V.acceso = e.target.checked ? [...new Set([...V.acceso, id])] : V.acceso.filter(x => x !== id); try { await V.db.collection(CFG).doc('acceso').set({ ids: V.acceso }); st('Acceso guardado'); } catch (_) { st('No se ha podido guardar el acceso'); } });
    $('rgv-uno').checked = !V.uno; $('rgv-leg1').style.display = V.uno ? '' : 'none';
    $('rgv-uno').onchange = () => { V.uno = !$('rgv-uno').checked; $('rgv-leg1').style.display = V.uno ? '' : 'none'; try { localStorage.setItem('rgv-uno', V.uno ? '1' : '0'); } catch (_) {} drawLista(); drawCal(); drawGr(); };
  }

  function excel() {
    if (typeof XLSX === 'undefined') { $('rgv-xmsg').textContent = 'No se ha podido cargar el exportador.'; return; }
    const pd = porDia(), wb = XLSX.utils.book_new();
    const per = [['Nº operario', 'Nombre', 'Equipo', 'Turno', 'Desde', 'Hasta', 'Días naturales', 'Días laborables', 'Días de libre elección', 'Del año pasado', 'Quedan']];
    vis().forEach(m => {
      const ds = [...m.dias].sort(); let ini = null, prev = null;
      const push = () => { if (!ini) return; let nat = 0, lab = 0; for (let k = ini; k <= prev; k = nextDay(k)) if (ds.includes(k)) { nat += val(m, k); if (laborable(k)) lab += val(m, k); } per.push([m.num, m.nombre, m.grupo, m.turno, fmt(ini), fmt(prev), nat, lab]); };
      ds.forEach(k => { if (prev && nextDay(prev) === k) prev = k; else { push(); ini = k; prev = k; } }); push();
      per.push([m.num, (m.nombre || '') + ' · TOTAL', m.grupo, m.turno, '', '', ds.reduce((a, k) => a + val(m, k), 0), ds.filter(laborable).reduce((a, k) => a + val(m, k), 0), tope(m) ? tope(m) + ' ' + UN() : '', pas(m) ? Math.round(pas(m) * 100) / 100 : '', total(m) ? Math.round((total(m) - usados(m)) * 100) / 100 : '']); per.push([]);
    });
    const s1 = XLSX.utils.aoa_to_sheet(per); s1['!cols'] = [{ wch: 11 }, { wch: 34 }, { wch: 18 }, { wch: 14 }, { wch: 9 }, { wch: 9 }, { wch: 14 }, { wch: 15 }, { wch: 20 }, { wch: 14 }, { wch: 8 }];
    XLSX.utils.book_append_sheet(wb, s1, 'Periodos');
    const DS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const cal = [['Fecha', 'Día', 'Tipo', ...vis().map(nom), 'Total', 'Coincidencia']];
    for (let m = 0; m < 12; m++) { const n = new Date(Y, m + 1, 0).getDate(); for (let d = 1; d <= n; d++) { const k = key(m, d), who = pd[k] || [], ch = laborable(k) ? choques(who) : [];
      cal.push([p2(d) + '/' + p2(m + 1) + '/' + Y, DS[dow(k)], tipo[k] ? tipo[k][1] : dow(k) > 4 ? 'Fin de semana' : 'Laborable', ...vis().map(x => who.includes(x) ? (val(x, k) < 1 ? '½' : 'V') : ''), who.length || '', ch.map(([g]) => g).join(', ')]); } }
    const s2 = XLSX.utils.aoa_to_sheet(cal); s2['!cols'] = [{ wch: 11 }, { wch: 5 }, { wch: 26 }, ...vis().map(() => ({ wch: 12 })), { wch: 6 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, s2, 'Calendario');
    XLSX.writeFile(wb, `Vacaciones_${V.vista === 'jar' ? 'jardineros' : 'mecanicos'}_${Y}.xlsx`);
    $('rgv-xmsg').textContent = 'Excel descargado.';
  }

  window.RG_VAC = Object.freeze({ open });
})();
