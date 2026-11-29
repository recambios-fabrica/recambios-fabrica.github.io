# Portal del empleado · documentación técnica

Última revisión: 29/11/2026 · Corresponde al commit publicado `a4fa6cc`.

## 1. Qué es y dónde vive

| Pieza | Dónde |
|---|---|
| Web publicada | GitHub Pages · repo `recambios-fabrica/recambios-fabrica.github.io`, carpeta `portal-empleado-garcia-de-pou/` |
| Código fuente | este directorio (`portal-empleado-fuente/`) |
| Servidor | Supabase, proyecto `oolqhlomiituycyxocyy` (base de datos Postgres, inicio de sesión, ficheros, funciones) |
| IA | Groq (modelos `openai/gpt-oss-120b`, `gpt-oss-20b`, `qwen3-32b`), solo a través de las funciones de Supabase |
| Librerías externas | `xlsx 0.18.5` (cdnjs, para exportar a Excel); `lib/pdf-lib.min.js` y `lib/pdf.min.mjs` en la carpeta publicada |

Es una aplicación de una sola página en JavaScript sin frameworks ni compilación,
salvo juntar las piezas con `construir.py`.

Ficheros de la carpeta publicada que **no** salen de aquí y se mantienen a mano:
`config.js` (URL de Supabase y clave *publishable*, pensada para ir en la web),
`sw.js` (service worker solo para notificaciones push), `manifest.webmanifest`,
iconos, `logo.png`, `fondo.jpg`, fotos `epi-*.jpg` y la carpeta `lib/`.

## 2. Cómo está organizado el código

`construir.py` hace exactamente esto:
1. Lee `plantilla.html`.
2. Pone `css/portal.css` en `{{CSS}}`.
3. Junta los módulos de `js/` en el orden de `js/ORDEN.txt` y los pone en `{{JS}}`.
4. Sustituye `{{I18N_KEYS}}` por `i18n/claves.json`.
5. Comprueba que cada `i18n/<idioma>.json` tiene el mismo número de textos que `claves.json`.

### El orden de los módulos importa

El portal se fue ampliando por capas. Los módulos posteriores **modifican** funciones de
los anteriores en lugar de cambiarlas en su sitio. Hay tres patrones:

```js
var _render = render; render = function(){ _render(); /* añadido */ };   // ~50 casos
VIEWS.informes = [vInformes2, ['hr']];                                    // ~47 vistas sustituidas o ampliadas
layout = function(){ ... }                                                // layout() se envuelve 15 veces
```

Por eso **no se puede cambiar el orden de `ORDEN.txt`** ni borrar un módulo sin revisar
quién lo envuelve después. Quitar estas capas es la **fase 2** (pendiente): fusionar cada
función con sus envoltorios, módulo a módulo, pasando las pruebas después de cada cambio.

Bloques principales:
- `00` a `08`: base, utilidades, datos y sincronización, protección de datos, plantillas de pantalla (`05`, el más grande), navegación y permisos, y acciones.
- `09` a `50`: cada apartado añadido después. El título de cada módulo está en el comentario `/* ===== … ===== */` del principio.

Nota: el comentario del módulo `14-idiomas` dice «sin servicios externos». Eso era cierto
para el catalán y el inglés, que van dentro del portal. Desde el módulo `50`, los demás
idiomas y los mensajes se traducen con IA (ver §5).

### Roles

`employee` (trabajador), `committee` (comité), `sup` (encargado de sección),
`dir` (director), `hr` (RR. HH.). Cada vista declara qué roles la ven, por ejemplo
`VIEWS.x = [función, ['hr','dir']]`. **Esto solo oculta pantallas.** La seguridad real
está en Supabase (RLS y funciones `SECURITY DEFINER` que comprueban `p_role()`).

## 3. Supabase

### Tablas
| Tabla | Uso |
|---|---|
| `p_items` | Almacén genérico: columnas `list`, `k`, `data` (JSON), `deleted`, `seq`. Cada «lista» (ausencias, tickets, firmas, encuestas…) es un valor de `list`. El portal sincroniza por `seq` (solo pide lo nuevo) y guarda con `upsert` sobre `(list,k)`. |
| `p_emp` | Personas: número de empleado, rol, secciones, estado activo… |

### Funciones RPC que llama el portal
Sesión y personas: `p_me`, `p_bootstrap`, `p_needs_setup`, `p_check_pin`, `p_pin_changed`, `p_reset_pin`, `p_create_user`, `p_create_ext_admin`, `p_set_role`, `p_set_scopes`, `p_set_active`, `p_set_adm`, `p_set_prl`, `p_adm_people`, `p_directory`.
Ausencias y plantilla: `p_absence`, `p_absence_range`, `p_absence_people`.
EPIs y ropa: `p_epi_request`, `p_epi_resolve`, `p_epi_cancel`, `p_epi_receipt`, `p_ropa_request`, `p_ropa_resolve`, `p_ropa_cancel`, `p_ropa_receipt`.
Firmas y acuses: `p_training_sign`, `p_risk_ack`, `p_notice_ack`, `p_cite_ack`, `p_letter_ack`, `p_letter_propose`, `p_sdoc_remind`, `p_onb_tick`, `p_inc_report`, `p_safety`, `p_safety_set`.
Encuestas y evaluación: `p_survey_answer`, `p_survey_mine`, `p_survey_counts`, `p_survey_results`, `p_survey_remind`, `p_ev_list`, `p_ev_self`, `p_ev_sup`, `p_ev_ack`.
Avisos: `p_notify_get`, `p_notify_set`, `p_notify_test`, `p_push_add`, `p_push_del`.
Copias: `p_backup_now`, `p_backup_list`, `p_backup_get`.

### Almacenamiento (buckets)
| Bucket | Acceso |
|---|---|
| `portal` | Privado. Adjuntos (justificantes, fotos de tickets, PDF firmados). |
| `i18n` | Lectura pública; escritura solo RR. HH. Idiomas generados desde la pantalla «Idiomas» (`<código>.json` + `index.json`). |

### Funciones Edge
| Función | Qué hace | Secretos |
|---|---|---|
| `asistente` | Preguntas sobre convenio, portal y procedimientos | `GROQ_API_KEY` |
| `avisos` | Correo y notificaciones push | claves de correo y push (en Supabase) |
| `traducir` | Traduce textos del portal (solo RR. HH.) y mensajes trabajador ↔ RR. HH. (solo si el trabajador lo ha aceptado en «Mis datos») | `GROQ_API_KEY` |

Solo el código de `traducir` está en este repositorio (`supabase/functions/traducir/index.ts`).

## 4. Pruebas

`pruebas/revisar_pantallas.py` abre el portal montado (`dist/`) en Chromium con Playwright y
**simula Supabase** con los datos inventados de `pruebas/datos_demo.json` (generados por
`datos_demo.py`; ninguna persona real). Recorre 37 pantallas con 4 perfiles, en ordenador y
en móvil, y falla si encuentra:
- errores de JavaScript;
- textos rotos (`undefined`, `NaN`, `[object Object]`);
- pantallas que se salen por los lados en el móvil.

Resultado a 29/11/2026: **0 problemas** en castellano, catalán e inglés.

**Procedimiento para cualquier cambio:** editar la pieza, ejecutar `construir.py`, pasar las
pruebas, ejecutar `construir.py --publicar`, y hacer commit y push.

## 5. Datos personales y privacidad

- Los datos reales (unas 320 personas) están solo en Supabase, nunca en este repositorio.
- A Groq solo llegan las preguntas al asistente y, si el trabajador lo acepta, el texto de sus mensajes con RR. HH. para traducirlos. **Pendiente:** el texto de privacidad del portal todavía dice que Groq solo recibe las preguntas del asistente. Hay que añadir la traducción de mensajes, y lo debe revisar el asesor de protección de datos.

## 6. Copias de seguridad

- **Datos:** desde el portal, RR. HH. › Copias de seguridad (`p_backup_now` / `p_backup_list` / `p_backup_get`). Además, las copias automáticas de Supabase según el plan contratado.
- **Código:** este repositorio. Cada publicación queda en el historial de git.

## 7. Quién tiene acceso

- **GitHub** (`recambios-fabrica`): las personas que mantienen el portal. El repositorio es público, como exige GitHub Pages gratuito, así que **no se debe subir nunca ningún secreto ni dato real**. La clave de `config.js` es la *publishable*, que es pública por diseño.
- **Supabase** (panel del proyecto): las mismas personas. Las claves de servidor (`service_role`, `GROQ_API_KEY` y las de correo y push) están solo en Supabase.
- **Dentro del portal**, el acceso lo da RR. HH. por roles (pantalla «Accesos»).

## 8. Pendiente y limitaciones conocidas

1. **Fase 2:** quitar las capas de envoltorios (§2).
2. Descargar a este repositorio el código de `asistente` y `avisos` (`supabase functions download asistente`, ídem `avisos`).
3. Descargar a este repositorio el esquema de la base de datos (tablas, RLS y funciones): `supabase db dump --schema-only > supabase/esquema.sql`. Ahora mismo solo está en Supabase.
4. El límite diario de traducciones de mensajes (400 por persona) se cuenta en la memoria de la función. Si Supabase reinicia la función, el contador vuelve a cero. Para un límite estricto habría que guardarlo en una tabla.
5. Idiomas en `i18n` (bucket): rumano completo, francés parcial. Faltan pt, de, it, pl, zh, tl y ar; se generan desde la pantalla «Idiomas».
6. Texto de privacidad (§5).
