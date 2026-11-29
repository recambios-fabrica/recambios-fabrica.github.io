# Portal del empleado · García de Pou · código fuente

Esta carpeta es el **código fuente** del portal publicado en
`../portal-empleado-garcia-de-pou/` (GitHub Pages).

El portal es una sola página web (`index.html`, unos 890 KB) en JavaScript sin frameworks,
con Supabase como servidor (base de datos, inicio de sesión, ficheros y funciones).
Aquí ese fichero está separado en piezas para poder leerlo y cambiarlo por partes.
**El `index.html` publicado no se edita a mano:** se monta con `construir.py`.

## Estructura

```
plantilla.html            HTML base con los huecos {{CSS}} y {{JS}}
css/portal.css            todo el diseño
js/ORDEN.txt              orden en que se juntan los módulos (importa: ver docs/TECNICO.md)
js/00-base.js … 50-*.js   un módulo por apartado del portal (51)
i18n/claves.json          textos en castellano que se traducen
i18n/ca.json, en.json     catalán e inglés (alineados por posición con claves.json)
construir.py              monta el portal en dist/ y, con --publicar, lo copia a la carpeta publicada
pruebas/                  revisión automática de todas las pantallas con datos inventados
supabase/functions/       código de la función «traducir» (las demás: ver docs/TECNICO.md)
docs/TECNICO.md           documentación técnica completa
```

## Uso rápido

```bash
python3 construir.py                        # monta dist/index.html e dist/i18n-*.json
pip install playwright && playwright install chromium   # solo la primera vez
python3 pruebas/revisar_pantallas.py ca en  # revisa 37 pantallas × 4 perfiles × ordenador/móvil
python3 construir.py --publicar             # copia dist/ a ../portal-empleado-garcia-de-pou/
```

Después de `--publicar`, se hace commit y push de la carpeta publicada; GitHub Pages
la sirve en uno o dos minutos.

Si cambias traducciones (`i18n/*.json`), usa `python3 construir.py --version --publicar`
para que los navegadores descarguen los idiomas de nuevo.

## Comprobación de que esto es exactamente lo publicado

A 29/11/2026, `python3 construir.py` genera un `dist/index.html` **idéntico byte a byte**
al publicado (commit `a4fa6cc`), y lo mismo con `i18n-ca.json` e `i18n-en.json`:

```bash
python3 construir.py
cmp dist/index.html ../portal-empleado-garcia-de-pou/index.html && echo IDENTICO
```

Las pruebas dan 0 problemas en castellano, catalán e inglés.

Para más detalle (Supabase, permisos, copias de seguridad, puntos pendientes):
**[docs/TECNICO.md](docs/TECNICO.md)**.
