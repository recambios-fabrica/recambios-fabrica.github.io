#!/usr/bin/env python3
"""Monta el portal a partir de las piezas de esta carpeta.

Uso:
    python3 construir.py             -> genera dist/ (index.html e i18n-*.json)
    python3 construir.py --version   -> además cambia LANG_V para que los navegadores
                                        descarguen de nuevo los idiomas
    python3 construir.py --publicar  -> además copia dist/ a la carpeta publicada
                                        ../portal-empleado-garcia-de-pou/

Piezas:
    plantilla.html      HTML base con los huecos {{CSS}} y {{JS}}
    css/portal.css      todo el diseño
    js/ORDEN.txt        orden en que se juntan los módulos de js/
    js/NN-nombre.js     un módulo por apartado del portal
    i18n/claves.json    textos en castellano que se traducen (hueco {{I18N_KEYS}})
    i18n/<idioma>.json  traducciones incluidas en el portal (ca, en)
"""
import hashlib, json, os, re, shutil, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(AQUI, 'dist')
PUBLICADO = os.path.join(AQUI, '..', 'portal-empleado-garcia-de-pou')


def leer(*p):
    with open(os.path.join(AQUI, *p), encoding='utf-8') as f:
        return f.read()


def construir(cambiar_version=False):
    claves = leer('i18n', 'claves.json')
    json.loads(claves)  # comprueba que el JSON es válido
    orden = [l.strip() for l in leer('js', 'ORDEN.txt').splitlines() if l.strip()]
    js = ''.join(leer('js', n) for n in orden)
    assert js.count('{{I18N_KEYS}}') == 1, 'falta el hueco {{I18N_KEYS}} en los módulos'
    js = js.replace('{{I18N_KEYS}}', claves)
    html = leer('plantilla.html')
    assert html.count('{{CSS}}') == 1 and html.count('{{JS}}') == 1, 'plantilla.html sin huecos'
    html = html.replace('{{CSS}}', leer('css', 'portal.css')).replace('{{JS}}', js)
    idiomas = sorted(f[:-5] for f in os.listdir(os.path.join(AQUI, 'i18n')) if f.endswith('.json') and f != 'claves.json')
    n = len(json.loads(claves))
    for c in idiomas:
        t = json.loads(leer('i18n', c + '.json'))['t']
        assert len(t) == n, 'i18n/%s.json tiene %d textos y claves.json %d' % (c, len(t), n)
    if cambiar_version:
        h = hashlib.sha1(''.join(leer('i18n', c + '.json') for c in idiomas).encode()).hexdigest()[:10]
        html = re.sub(r"LANG_V='[^']*'", "LANG_V='%s'" % h, html, count=1)
    os.makedirs(DIST, exist_ok=True)
    with open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    for c in idiomas:
        shutil.copyfile(os.path.join(AQUI, 'i18n', c + '.json'), os.path.join(DIST, 'i18n-%s.json' % c))
    print('Portal montado en dist/: %d módulos, %d textos traducibles, idiomas incluidos: %s' % (len(orden), n, ', '.join(idiomas)))


def publicar():
    assert os.path.isfile(os.path.join(PUBLICADO, 'index.html')), 'no encuentro la carpeta publicada: ' + PUBLICADO
    for f in sorted(os.listdir(DIST)):
        shutil.copyfile(os.path.join(DIST, f), os.path.join(PUBLICADO, f))
        print('  copiado', f, '->', os.path.relpath(PUBLICADO, AQUI))


if __name__ == '__main__':
    construir('--version' in sys.argv)
    if '--publicar' in sys.argv:
        publicar()
