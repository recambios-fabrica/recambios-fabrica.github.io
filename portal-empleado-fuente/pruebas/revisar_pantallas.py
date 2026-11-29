#!/usr/bin/env python3
"""Revisa todas las pantallas del portal con todos los perfiles, en ordenador y en móvil.

No usa el servidor real: simula Supabase con los datos inventados de datos_demo.json.
Busca errores de JavaScript, textos rotos («undefined», «NaN», «[object Object]»…)
y pantallas que se salen por los lados en el móvil.

Requisitos: Python 3, Playwright (pip install playwright) y Google Chrome o Chromium.

Uso:
    python3 construir.py                         # primero, montar el portal en dist/
    python3 pruebas/revisar_pantallas.py         # castellano
    python3 pruebas/revisar_pantallas.py ca en   # además catalán e inglés

Sale con código 0 si todo está bien y 1 si encuentra algún problema.
"""
import json, os, re, shutil, sys
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(AQUI, '..', 'dist')
ROWS = json.load(open(os.path.join(AQUI, 'datos_demo.json'), encoding='utf-8'))
PRES = json.load(open(os.path.join(AQUI, 'presencia_demo.json'), encoding='utf-8'))
HTML = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read()
HTML = re.sub(r'<script src="https://cdnjs[^"]*xlsx[^"]*"></script>', '<script>window.XLSX={};</script>', HTML)

VISTAS = ['inicio', 'sabados', 'plantilla', 'accesos', 'turnos', 'calendario', 'fichaje', 'nominas', 'ausencias', 'tickets',
          'comite', 'convenio', 'empresa', 'organigrama', 'misdatos', 'empleados', 'formaciones', 'privacidad', 'vehiculos',
          'acogida', 'ayuda', 'cae', 'cartas', 'citas', 'comunicados', 'encuestas', 'epis', 'ergo', 'evaluacion', 'firmas',
          'idiomas', 'incidentes', 'informes', 'inspecciones', 'prevencion', 'riesgos', 'ropa']
TODAS = ['Cartón', 'Servilletas 1', 'Servilletas 2', 'Bolsas', 'Manteles', 'Mantenimiento', 'Expedición']
PERFILES = {
    'rrhh': ({'eid': 2, 'role': 'hr', 'prl': True, 'adm': True}, None),
    'trabajador': ({'eid': 10, 'role': 'employee'}, None),
    'encargado': ({'eid': 11, 'role': 'employee', 'sup': TODAS[:3]}, 'sup'),
    'director': ({'eid': 12, 'role': 'employee', 'dir': TODAS}, 'dir'),
}
TEXTOS_ROTOS = ['undefined', 'NaN', '[object Object]', 'Invalid Date']
QUIEN = {}


def servidor(route):
    u = route.request.url
    if u.endswith('/portal/index.html'):
        return route.fulfill(body=HTML, content_type='text/html')
    if 'config.js' in u:
        return route.fulfill(body="window.PORTAL_CONFIG={url:'https://mock.local',anonKey:'x'};", content_type='application/javascript')
    m = re.search(r'/portal/(i18n-\w+\.json)', u)
    if m and os.path.exists(os.path.join(DIST, m.group(1))):
        return route.fulfill(body=open(os.path.join(DIST, m.group(1)), encoding='utf-8').read(), content_type='application/json')
    if u.startswith('https://mock.local'):
        if '/functions/v1/traducir' in u:
            b = json.loads(route.request.post_data)
            return route.fulfill(body=json.dumps({'t': b['texts'], 'src': ['es'] * len(b['texts'])}), content_type='application/json')
        if '/rpc/p_needs_setup' in u:
            return route.fulfill(body='false', content_type='application/json')
        if '/rpc/p_me' in u:
            return route.fulfill(body=json.dumps(QUIEN), content_type='application/json')
        if '/rpc/p_absence_people' in u:
            gente = [{'eid': r['data']['id'], 'name': r['data']['name'], 'no': r['data']['no'], 'turno': 'Mañana', 't': ''}
                     for r in ROWS if r['list'] == 'employees' and r['data'].get('role') == 'employee'][:12]
            return route.fulfill(body=json.dumps(gente), content_type='application/json')
        if '/rpc/p_absence' in u:
            return route.fulfill(body=json.dumps(PRES), content_type='application/json')
        if '/p_items' in u:
            if route.request.method == 'POST':
                return route.fulfill(status=201, body='')
            return route.fulfill(body=json.dumps(ROWS if 'seq=gt.0' in u else []), content_type='application/json')
        return route.fulfill(body='[]', content_type='application/json')
    return route.fulfill(status=404, body='')


def revisar(idiomas):
    problemas = []
    chrome = shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        for idioma in idiomas:
            for disp, (w, h) in [('ordenador', (1366, 900)), ('móvil', (390, 844))]:
                for perfil, (quien, modo) in PERFILES.items():
                    QUIEN.clear(); QUIEN.update(quien)
                    ctx = nav.new_context(viewport={'width': w, 'height': h}, is_mobile=disp == 'móvil', has_touch=disp == 'móvil')
                    ui = {'ui': {'view': 'inicio', 'cmode': modo}} if modo else {'ui': {'view': 'inicio'}}
                    ctx.add_init_script(
                        "localStorage.setItem('gdp_portal_auth_v1',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:9999999999}));"
                        "localStorage.setItem('gdp_portal_ui_v1',%s);localStorage.setItem('portal_lang',%s);" % (json.dumps(json.dumps(ui)), json.dumps(idioma)))
                    ctx.route('**/*', servidor)
                    pg = ctx.new_page(); actual = {'v': 'arranque'}
                    pg.on('pageerror', lambda e: problemas.append((idioma, disp, perfil, actual['v'], 'Error JS: ' + str(e)[:200])))
                    pg.goto('https://portal.test/portal/index.html#inicio'); pg.wait_for_timeout(2500)
                    for v in VISTAS:
                        actual['v'] = v
                        pg.evaluate('v=>{location.hash=v}', v); pg.wait_for_timeout(350)
                        txt = pg.evaluate("()=>(document.querySelector('main')||document.body).innerText")
                        for malo in TEXTOS_ROTOS:
                            if malo in txt:
                                k = txt.find(malo)
                                problemas.append((idioma, disp, perfil, v, 'Texto «%s»: …%s…' % (malo, txt[max(0, k - 50):k + 30].replace('\n', ' '))))
                        if disp == 'móvil':
                            sobra = pg.evaluate('()=>document.documentElement.scrollWidth-window.innerWidth')
                            if sobra > 8:
                                problemas.append((idioma, disp, perfil, v, 'Se sale %d px por el lado' % sobra))
                    ctx.close()
                    print('  revisado: %s · %s · %s' % (idioma, disp, perfil), flush=True)
        nav.close()
    vistos = set()
    for pr in problemas:
        k = (pr[2], pr[3], pr[4][:80])
        if k in vistos: continue
        vistos.add(k); print('PROBLEMA', ' | '.join(pr))
    print('\nResultado: %d problema(s) en %d pantallas × %d perfiles × 2 dispositivos × %d idioma(s).' % (len(vistos), len(VISTAS), len(PERFILES), len(idiomas)))
    return not vistos


if __name__ == '__main__':
    idiomas = ['es'] + [a for a in sys.argv[1:] if a != 'es']
    sys.exit(0 if revisar(idiomas) else 1)
