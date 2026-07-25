# Arcano Dorado — web bilingüe ES/EN lista para subir a hosting

Web completa y bilingüe de **Arcano Dorado**: inicio, arcanos, blog,
tienda, contacto, motor de lectura con Arkan, planes de pago y páginas
legales, en **español** (`/es/`) e **inglés** (`/en/`), compartiendo

## 🎵 Ambiente sonoro — "Cámara de Arkan"

Añadido un botón discreto (icono ♪, esquina inferior derecha) en
**todas las páginas** del sitio, inyectado automáticamente desde
`js/main.js` — no hizo falta repetir HTML en cada archivo.

Reglas que sigue, tal como se pidió:
- **Nunca suena automáticamente al cargar la página.** Solo empieza
  cuando la persona pulsa el botón (requisito explícito, y además
  los navegadores bloquean el autoplay con sonido sin gesto del
  usuario).
- Volumen inicial: **15%**.
- El mismo botón alterna reproducir/pausar (con un brillo dorado
  pulsante mientras suena, para indicar el estado).
- La pista se reproduce en bucle (`loop`) mientras esté activada.
- Accesible: `aria-pressed`, `aria-label` y `title` en español o
  inglés según el idioma de la página.
- Archivo de audio: `assets/audio/arkan-ambiente.mp3` (la pista
  "Cámara de Arkan 1", ~2,9 MB, ~3:11 min), con `preload="none"` para
  no gastar datos de quien no lo active.

Si más adelante queréis usar **"Cámara de Arkan 2"** para un momento
puntual (inicio de consulta, revelación de cartas), puedo añadir un
segundo `<audio>` específico en `lectura.html`/`reading.html` sin
tocar el ambiente general — decídmelo cuando queráis.

### Nota técnica encontrada y corregida de camino
Al implementar esto detecté un bug real (no cosmético) en
`js/main.js`: en algunos casos `NodeList.forEach` podía fallar y, al
lanzar un error, interrumpía silenciosamente TODO el script —
incluido el menú móvil y el resaltado del enlace activo en el menú,
además del nuevo botón de sonido. Lo reescribí con bucles clásicos y
cada bloque aislado en su propio `try/catch`, así un fallo puntual en
una función ya no puede tumbar el resto. Esto hace todo el sitio más
robusto, no solo el sonido.


los mismos recursos (`css/`, `js/`, `assets/`, `api/`) en la raíz.

## Imagen de Arkan — actualizada al "joven Arkan"

Sustituida la ilustración por la que subiste (`EL_JOVEN_ARKAN.png`).
Un aviso técnico honesto sobre cómo se integró:

- **No pude recortar la figura y montarla sobre el paisaje de montañas
  del primer mockup.** Lo intenté con la mejor herramienta de recorte
  automático que tengo disponible sin conexión a internet (GrabCut de
  OpenCV), pero su túnica negra es casi del mismo tono que su propio
  fondo oscuro, y el recorte dejaba agujeros irregulares en la ropa —
  un resultado que se vería roto y poco profesional, así que no lo usé.
- En su lugar, **potencié el resplandor dorado que ya emana de sus
  manos** en la foto original (degradado radial cálido en modo
  "screen" + viñeta), para reforzar la sensación de "amanecer dorado"
  sin recortar nada ni dañar la imagen.
- El resultado ya está integrado en las tres pantallas: la portada raíz
  (`index.html`, selector de idioma), `es/index.html` y `en/index.html`.
- **Si quieres la escena literal con el paisaje de montañas y el sol**,
  la mejor vía es que generes tú, con vuestra herramienta de IA
  habitual, una única imagen que ya combine a este mismo Arkan joven
  de pie ante ese paisaje — decirle al generador "este personaje,
  en este entorno" da mucha mejor calidad que cualquier recorte manual
  que yo pueda hacer aquí. En cuanto la tengas, la integro igual de
  rápido que esta.

## ✅ Imagen hero horizontal definitiva — ya integrada

Sustituida por `POTADA_WEB_DEFINITIVA.jpg` en los tres archivos
acordados: `index.html`, `es/index.html`, `en/index.html`. Nada más se
ha tocado (estructura, navegación, precios y textos principales quedan
exactamente igual que en la beta aprobada).

Detalles técnicos de la integración:

- La imagen vertical anterior (`EL_JOVEN_ARKAN.png`) se conservó con su
  propio nombre de archivo (`assets/img/brand/arkan-portrait.*`) y
  sigue usándose, sin cambios, en la sección **"Arkan / El Mago del
  Poder"** de `es/index.html` y `en/index.html`.
- La nueva imagen horizontal vive en `assets/img/brand/arkan-hero.*`
  (JPG + WebP, versión de escritorio y versión móvil más ligera),
  reutilizando los mismos nombres de archivo que ya usaban las tres
  páginas — así no hizo falta tocar las etiquetas `<picture>`.
- Ajustado `object-position` (encuadre) por separado para escritorio y
  móvil, y reforzado el degradado oscuro de la izquierda, para que
  Arkan, el símbolo de infinito y sus manos queden visibles sin cortes
  y el texto principal quede legible.
- Se redujo ligeramente el tamaño del título **ARCANO DORADO** (antes
  ocupaba casi todo el ancho disponible incluso a un tamaño más
  pequeño de columna) para que no invada nunca la zona donde aparece
  Arkan, en cualquier ancho de pantalla.
- En el selector de idioma (`index.html`), el bloque de texto se
  realineó a la parte inferior de la imagen (antes quedaba centrado
  verticalmente, justo a la altura de las manos de Arkan).

## Portada raíz (selector de idioma)

`index.html` ahora muestra la escena completa antes de elegir idioma:
imagen de Arkan a pantalla completa, emblema, título **ARCANO DORADO**,
lema bilingüe, y los dos botones de idioma — en vez de la pantalla
minimalista anterior. Es la misma estructura visual que `es/index.html`
y `en/index.html`, reutilizando los mismos recursos de imagen.

## Estructura de carpetas

```
/                        ← selector de idioma (dos botones)
/es/                      ← versión española (12 páginas)
/en/                      ← versión inglesa (12 páginas)
/css/style.css            ← compartido
/js/                      ← compartido (bilingüe)
/assets/img/               ← compartido
/api/                     ← compartido (backend bilingüe)
```

| Español (`/es/`) | Inglés (`/en/`) |
|---|---|
| index.html | index.html |
| arcanos.html | arcana.html |
| lectura.html | reading.html |
| precios.html | pricing.html |
| tienda.html | shop.html |
| contacto.html | contact.html |
| blog.html | blog.html |
| blog/tarot-sincronicidad-jung.html | blog/tarot-and-jungian-synchronicity.html |
| aviso-legal.html | legal-notice.html |
| privacidad.html | privacy.html |
| cookies.html | cookies.html |
| condiciones-contratacion.html | terms.html |

## Menú de navegación

Se ha sustituido el menú anterior por la estructura solicitada:

**Inicio · Cómo funciona · Consultas · Arkan · Tienda · Contacto** (+ selector ES/EN)

- "Cómo funciona" y "Arkan" son anclas dentro de la portada
  (`index.html#como-funciona` e `index.html#filosofia`).
- "Consultas" enlaza directamente al motor de lectura.
- **Nota de diseño:** para no perder el trabajo ya hecho, "Planes"
  (precios) y "Blog" siguen existiendo y son accesibles desde el pie de
  página de todas las páginas y desde los botones de compra dentro del
  flujo de lectura — pero ya no están en el menú superior, tal como
  pediste. Si prefieres que "Planes" vuelva a la barra superior, es un
  cambio de una línea por página; dímelo y lo hago.

## Portada: jerarquía de marca restaurada

El hero de `index.html` (ES y EN) ahora sigue exactamente la estructura
de tu imagen de referencia: **ARCANO DORADO** como gran título en
tipografía decorativa dorada, el lema completo debajo ("Donde la
tradición se encuentra con la inteligencia artificial."), el texto de
presentación de Arkan, los dos botones, y las tres insignias de
confianza (Privado / Personalizado / Disponible 24/7). Ya no se abre
con una frase alternativa a modo de titular.

El lema de marca "Imagina y vencerás" / "Imagine, and you shall
prevail" se movió a la sección "Arkan" (a la que apunta el botón
"Conocer a Arkan"), como cierre poético — se mantiene fuera de las
lecturas propiamente dichas para no contradecir el aviso legal de
finalidad simbólica y no predictiva.

Se corrigió también "I.A." → "inteligencia artificial" en todo el
sitio en español.

## Catálogo de tiradas y precios (corregido)

| Tirada | Precio | Cartas | Estado |
|---|---|---|---|
| Carta única | Gratis | 1 | Activa (bonus de prueba, no pedido explícitamente pero no contradice tus instrucciones) |
| Lectura de Inicio | 3,99 € | 3 | Activa |
| Lectura Clara | 7,99 € | 5 | Activa |
| Rueda del Destino | 14,99 € | 7 + carta del consultante | Activa |
| Cruz Celta de Arkan | 24,99 € | 11 (incluida carta del consultante) | Activa |
| Árbol de la Vida de Arkan | Próximamente (sin precio) | 17 + carta del consultante | **No a la venta** — sin botón de compra |
| Plan Arcano Mensual | 19,99 €/mes | — | Activa. Hasta 30 consultas breves/mes o 10 profundas/mes (no ilimitado) |

Las 11 posiciones de la Cruz Celta de Arkan son exactamente las que
definiste: El consultante, Lo que cubre, Lo que cruza, Lo que está
debajo, Lo que está detrás, Lo que corona, Lo que está delante, Temores
y debilidades, Familiares y amigos, Esperanzas, Salida final.

El Árbol de la Vida de Arkan aparece en `precios.html`/`pricing.html`
como tarjeta atenuada, sin precio ni botón de compra activo (el botón
está deshabilitado y dice "Próximamente"), y en el selector de
`lectura.html`/`reading.html` aparece bloqueado de forma permanente con
la etiqueta "próximamente" — no se puede desbloquear ni comprar todavía
por diseño.

### lookup_key de Stripe (actualizados)

**Pagos únicos**
- `tirada_inicio_399` — 3,99 €
- `lectura_clara_799` — 7,99 €
- `rueda_destino_1499` — 14,99 €
- `cruz_celta_arkan_2499` — 24,99 €

**Suscripción mensual**
- `plan_arcano_mensual_1999` — 19,99 €/mes

El backend (`api/create-checkout-session.js`) sigue siendo
completamente genérico: busca el precio en Stripe por `lookup_key`, así
que este cambio de catálogo no tocó ni una línea de lógica del backend,
solo los datos en el HTML y en `js/tarot-data.js`.

### Límite del Plan Arcano Mensual — aviso honesto

El plan indica "hasta 30 consultas breves o 10 profundas al mes". El
frontend (sin backend de cuentas todavía) no puede contar ni hacer
cumplir ese número exacto: el `localStorage` solo sabe "este plan está
activo en este navegador", no cuántas consultas van en el mes. Para
hacer cumplir el límite de verdad, hace falta el backend con cuentas de
usuario que ya se recomendaba en la versión anterior de este README.

## Tienda y Contacto (nuevas)

- `tienda.html` / `shop.html`: catálogo en modo "Próximamente" con
  baraja física, láminas, libro de interpretaciones, consultas
  especiales y merchandising — todo con botón deshabilitado, sin
  prometer una fecha ni un precio que aún no existen.
- `contacto.html` / `contact.html`: formulario funcional en el
  frontend (valida campos, muestra confirmación), pero **no envía
  correos todavía** — necesita conectarse a un servicio como
  Formspree/Resend o a un backend propio en `/api/contact`. Mientras
  tanto se muestra un email de contacto de ejemplo
  (`hola@arcanodorado.com` / `hello@arcanodorado.com`) que debes
  sustituir por el real.

## Motor de IA real (Arkan con Claude)

Sin cambios de fondo respecto a la versión anterior: sube `api/` a un
hosting con funciones serverless, define `ANTHROPIC_API_KEY`, y
`POST /api/arkan` queda activo. El prompt de sistema sigue en
`api/arkan-system-prompt.js` (ES/EN), con la misma red de seguridad
ante crisis emocional.

## Pagos reales (Stripe)

1. Crea cuenta en Stripe, modo de prueba primero.
2. Crea los 5 precios de la tabla de arriba con esos `lookup_key`
   exactos y `tax_behavior: inclusive`.
3. Define `STRIPE_SECRET_KEY` y `DOMAIN_URL`.
4. `cd api && npm install`.

## Cómo funciona el desbloqueo de tiradas (monedero de créditos)

Sin cambios de mecánica: `localStorage` en el navegador de quien
compra, compartido entre `/es/` y `/en/`. Cada tirada suelta da 1
crédito de esa tirada; el Plan Arcano Mensual desbloquea Carta única,
Lectura de Inicio, Lectura Clara, Rueda del Destino y Cruz Celta de
Arkan de forma indefinida en ese navegador (no el Árbol de la Vida,
que no está a la venta).

## Próximos pasos recomendados (no bloqueantes)

- **La imagen definitiva de Arkan** (ver aviso al principio de este
  documento) — es lo más urgente pendiente de tu lado.
- Cuentas de usuario + webhook de Stripe, para hacer cumplir de verdad
  el límite de 30/10 consultas del Plan Arcano Mensual y para que los
  créditos vivan en un servidor, no en `localStorage`.
- Conectar el formulario de contacto a un servicio real de envío de
  correo.
- Rellenar los datos de las 8 páginas legales (placeholders entre
  corchetes `[ ]`).
- Revisión legal y lingüística humana antes de la primera venta real.

## 🖐️ Lectura de la Mano con IA — demostración (NUEVO)

Ampliación bilingüe del sitio con un segundo servicio: **quiromancia
con Arkan**, sin tocar ni una línea del tarot existente (Stripe,
`/api/arkan`, wallet de créditos, música, todo sigue igual).

**Estado real de esta entrega: demo de captura + lectura SIMULADA.**
No hay conexión a Claude Vision ni envío de imágenes a ningún
servidor todavía — así lo pidió expresamente Alex antes de conectar
pagos o la API real.

### Archivos nuevos
- `es/quiromancia.html` / `en/palm-reading.html` — flujo completo:
  consentimiento (edad + tratamiento temporal de imágenes) → mano
  dominante → foto palma izquierda → foto palma derecha → revisión →
  "análisis" animado → lectura de muestra.
- `css/palmistry.css` — estilos del flujo, reutilizando las
  variables de `css/style.css` (mismo dorado/negro de marca).
- `js/palmistry.js` — toda la lógica del flujo. Bilingüe vía
  `window.SITE_LANG`, igual que `js/lectura.js`. Documentado por
  dentro: la validación de imagen actual es un marcador de posición
  (comprueba que el archivo es una imagen y su resolución mínima) a
  la espera de **MediaPipe Hand Landmarker** real, que no pude
  instalar aquí porque este entorno no tiene acceso a red para bajar
  el paquete `@mediapipe/tasks-vision` ni el modelo `.task`. La
  función a sustituir está marcada `validateCaptureLocally()`.
- `data/` — el paquete de conocimiento que preparaste, guardado
  dentro del proyecto para cuando se conecte la API real:
  `palmistry-knowledge-base.json`, los dos prompts de Arkan
  (`arkan-palmistry-system-prompt-es.txt` / `-en.txt`), el método
  completo (`.docx`) y la base en Excel. **Ninguno de estos archivos
  está todavía importado por ningún código** — son solo la fuente
  para el próximo paso (`/api/palm-reading.js`).
- Las imágenes de la demo viven únicamente en memoria del navegador
  (`URL.createObjectURL`) y se liberan al reiniciar el flujo. No se
  suben a ningún sitio.

### Archivos modificados (mínimamente)
- Las 12 páginas de `/es/` y las 12 de `/en/`: se añadió el enlace
  **"Lectura de la Mano" / "Palm Reading"** al menú principal, justo
  después de "Consultas" / "Consult".
- `es/index.html` y `en/index.html`: nueva sección "Elige cómo
  quieres consultar a Arkan" con las dos tarjetas (Tarot / Lectura de
  la Mano), debajo de Arcanos Mayores/Menores. Nada más se ha tocado.

### Lo que falta para pasar de demo a producción real
1. Instalar `@mediapipe/tasks-vision` y el modelo `hand_landmarker.task`
   (necesita red) y sustituir `validateCaptureLocally()` por la
   detección real de lateralidad, 21 puntos y encuadre.
2. Crear `/api/palm-reading.js` (mismo patrón que `api/arkan.js`):
   recibe las imágenes, llama a Claude Vision en dos pasos —
   extracción de rasgos → redacción de Arkan con
   `data/arkan-palmistry-system-prompt-es.txt` / `-en.txt` — valida
   el JSON contra `data/palmistry-knowledge-base.json` y aplica los
   18 bloqueos de seguridad antes de responder.
3. Eliminar EXIF, comprimir, borrar originales tras responder.
4. Conectar precios reales (`Lectura Esencial de la Mano` / `Gran
   Lectura Quiromántica`) en `precios.html`/`pricing.html` con sus
   propios `lookup_key` de Stripe, siguiendo el mismo patrón que las
   tiradas de tarot.
5. Pasar el wallet de créditos de `localStorage` a servidor con
   cuentas de usuario (pendiente también para el tarot, ver más
   abajo en este README).

### Estado de la integración MediaPipe (NUEVO)

`js/palmistry-quality.js` ya usa **MediaPipe Hand Landmarker real**,
cargado por CDN en el navegador del usuario final (no requiere
`npm install` ni descargar el modelo en este servidor de build):

- WASM: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm`
- Modelo: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`

Comprueba, sobre la foto ya capturada: una sola mano presente,
lateralidad frente a la mano que el usuario dijo fotografiar,
encuadre completo (los 21 puntos dentro del marco) e inclinación
aproximada de la palma. Si el CDN no está accesible (red bloqueada,
navegador antiguo), se degrada sin bloquear: avisa y deja pasar la
foto con solo la validación básica (tipo de archivo + resolución
mínima).

**Sigue sin analizar las líneas de la palma** — eso es explícitamente
tarea de Claude Vision en la Fase 2, no de MediaPipe. La lectura que
se muestra al final del flujo **sigue siendo simulada** (textos
elegidos al azar de una colección de muestra), tal como se acordó:
primero afinar la captura, después conectar el análisis real.

### Cómo lo pruebas
Abre `es/quiromancia.html` (o `en/palm-reading.html`) en un navegador
con conexión a internet — la primera vez tardará unos segundos en
descargar el modelo la primera vez que subas una foto. Prueba con:
- una foto sin mano (debe rechazarla),
- una foto con dos manos (debe rechazarla),
- una foto de la mano contraria a la seleccionada (debe avisar),
- una mano cortada por el borde (debe pedir alejar la cámara).

### Lateralidad: de error bloqueante a confirmación del usuario (NUEVO)

Cambio pedido explícitamente por Alex: si MediaPipe detecta que la
foto podría ser de la mano contraria a la indicada, **ya no rechaza
la foto automáticamente**. En su lugar, `renderCapture()` muestra un
aviso con dos botones — "Sí, es la mano correcta" / "No, quiero
repetir la foto" — y bloquea "Continuar" hasta que el usuario
responda. Motivo: la lateralidad de MediaPipe asume cámara frontal
(efecto espejo); con cámara trasera, o según cómo el sistema
operativo guarde la imagen, puede invertirse sin que la foto esté
mal. El resto de rechazos (sin mano, dos manos, mano cortada, mano
demasiado pequeña) siguen siendo bloqueantes porque no dependen de
una convención de espejo — son problemas reales de encuadre.

### ⚠️ Pruebas en dispositivo real — PENDIENTES, no ejecutadas por Claude

Este build se genera en un entorno sin navegador ni cámara: puedo
escribir el código e integrarlo correctamente, comprobar su sintaxis
y su lógica sobre el papel, pero **no puedo ejecutar MediaPipe en un
DOM real ni fotografiar una mano**. Los 9 casos que pidió Alex deben
probarse en un navegador y un móvil reales antes de dar por buena
esta fase:

1. Fotografía sin mano.
2. Fotografía con dos manos.
3. Mano cortada por el borde.
4. Mano demasiado pequeña.
5. Mano muy inclinada.
6. Mano izquierda con cámara frontal.
7. Mano izquierda con cámara trasera.
8. Mano derecha con cámara frontal.
9. Mano derecha con cámara trasera.

Con el cambio de este build, los casos 6–9 ya no deberían poder
bloquear por sí solos un flujo completo (como mucho piden
confirmación), pero conviene comprobar que el mensaje y los botones
aparecen correctamente en cada combinación de cámara/mano.

### Ajustes v12 (a partir de la revisión de Alex)

1. **Mensaje de lateralidad coherente tras confirmar.** Antes, al
   pulsar "Sí, es la mano correcta" el aviso original seguía visible.
   Ahora, al confirmar, se guarda `handednessConfirmedByUser: true`,
   `level: 'ok'` y el mensaje pasa a "Mano confirmada por ti. Puedes
   continuar." / "Hand confirmed by you. You can continue." Además,
   la pregunta de confirmación ya no se duplica en `quality-msg`:
   mientras se está pidiendo confirmación, solo aparece dentro del
   cuadro con los dos botones.
2. **Mensaje de rotación corregido.** `estimateTiltDeg()` solo mide
   cuánto está girada la mano dentro del plano de la foto (x/y), no
   si la palma está inclinada hacia la cámara (eso requeriría la
   coordenada z de MediaPipe, pendiente de una fase posterior). El
   mensaje ya no dice "no está paralela a la cámara"; dice "la mano
   está bastante girada dentro del encuadre".

### ⚠️ Advertencia pendiente para producción (todavía no resuelta)

El fallback actual —si el CDN de MediaPipe no carga, se deja pasar
la foto con solo la validación básica— es aceptable **solo para la
demostración**. Antes de cobrar por una lectura real hay que elegir
una de estas dos opciones y implementarla:

- Pedir al usuario que repita la captura más tarde porque no se pudo
  validar automáticamente, en vez de aceptarla sin más; o
- Añadir una segunda validación en el servidor (con Claude Vision)
  antes de generar la lectura de pago.

Tal como está ahora, nunca debe interpretarse el mensaje de aviso de
`mediapipeUnavailable` como "validación superada" — y de momento no
lo hace (queda en nivel `warn`, no `ok` engañoso), pero el flujo
completo sigue dejando avanzar al usuario, lo cual no es aceptable
para el servicio de pago.

### Ajustes v13 — a partir de pruebas reales en móvil

Alex probó los 9 casos en un teléfono real. Resultado: MediaPipe
funciona correctamente (rechazó bien ausencia de mano, dos manos y
encuadre cortado; la confirmación de lateralidad se activó en varias
pruebas y funcionó). Dos fallos encontrados, ya corregidos aquí:

1. **Umbral de tamaño demasiado permisivo.** Una mano que ocupaba
   ~15% de la foto pasaba el filtro anterior (`área > 0.12`). Ahora
   se exige además una altura y anchura mínimas del cuadro delimitador
   de la mano, no solo área, para no dejar pasar manos alargadas y
   estrechas que superaban el área mínima sin ocupar el encuadre de
   forma útil:
   ```javascript
   const area = bbox.width * bbox.height;
   const tooSmall = bbox.height < 0.50 || bbox.width < 0.25 || area < 0.18;
   ```
2. **El aviso de rotación quedaba oculto por la duda de lateralidad.**
   Con una mano girada ~45°, la función devolvía solo el aviso de baja
   confianza en lateralidad y nunca llegaba a comprobar la rotación.
   Ahora los avisos se acumulan en un array y se muestran todos los
   que apliquen a la vez (unidos en un solo mensaje), en vez de
   devolver el primero que se encuentre.

Pendiente de repetir en dispositivo real tras este cambio (según pidió
Alex): prueba 4 (mano pequeña, con el nuevo umbral), prueba 5 (mano
girada, para comprobar que ahora sí aparece el aviso de rotación) y
prueba 9 (mano derecha con cámara trasera, sin anotar todavía).

## 🔮 v14 — Recomendaciones de interfaz + endpoint beta de Claude Vision

> **Nota:** la sección "2. Endpoint beta" de aquí abajo describe la
> primera versión del endpoint (formato Vercel, JSON.parse simple).
> Quedó **superada por la v15**, más abajo en este README, que lo
> adapta a Netlify y añade Structured Outputs, contradicciones,
> `qualityScore` y protección de la beta. Se deja este texto tal cual
> por contexto histórico de las decisiones tomadas.


### 1. Recomendaciones de interfaz de Alex, aplicadas

A partir de las pruebas reales en móvil (cámara trasera claramente
superior), en `js/palmistry.js`:

- El texto de instrucciones (`PT.hint`) ahora recomienda explícitamente
  la cámara trasera y pide que la mano ocupe **entre el 40% y el 80%**
  del encuadre, con dedos extendidos hacia arriba y muñeca visible.
- Se mantiene `capture="environment"` como preferencia (ya lo estaba).
- Se mantiene la posibilidad de elegir foto de galería (ya lo estaba;
  ahora se menciona explícitamente en el texto para que no pase
  desapercibido).
- Se mantiene la confirmación manual de lateralidad (v11/v12).
- **No se ha endurecido más el control de tamaño** (`tooSmall`), tal
  como pidió Alex: una foto de cámara trasera con la mano al ~40% del
  encuadre puede tener sobrada resolución.

### 2. Endpoint beta `/api/palm-reading` — Claude Vision en dos pasos

**IMPORTANTE: este endpoint existe pero NO está conectado al
front-end.** `js/palmistry.js` sigue generando la lectura simulada de
siempre. Es una beta privada de backend para probarla aparte (curl,
Postman, o una página de prueba interna) antes de decidir cuándo
enchufarla al flujo visible — tal como pidió Alex explícitamente
("sin Stripe, sin consumir créditos, sin publicar comercialmente").

**Archivos nuevos:**
- `api/palmistry-vision-prompt.js` — construye el prompt del **paso 1**
  (extracción visual) leyendo directamente
  `data/palmistry-knowledge-base.json` en tiempo de ejecución, para
  que el catálogo de rasgos permitidos (los 92 marcados `mvp: "Sí"`)
  nunca se desincronice del archivo de conocimiento. Este paso **solo
  observa**: nunca redacta prosa ni interpretación.
- `api/palmistry-system-prompt.js` — el prompt del **paso 2**
  (redacción de Arkan), convertido a módulo JS a partir de tus
  `arkan-palmistry-system-prompt-es.txt` / `-en.txt`, mismo patrón que
  `api/arkan-system-prompt.js`. Este paso **nunca ve las fotografías**,
  solo el JSON de rasgos ya filtrado por confianza.
- `api/palm-reading.js` — el endpoint. Contrato de entrada:
  ```json
  {
    "locale": "es",
    "dominantHand": "right",
    "consent": { "accepted": true, "ageConfirmed": true },
    "images": { "left": "data:image/jpeg;base64,...", "right": "..." }
  }
  ```

**Lo que hace, en orden:**
1. Repite en servidor las comprobaciones de consentimiento y edad
   (Q01/Q02) — nunca confía solo en el front-end.
2. Sanea cada imagen con `sharp`: reencuadra la orientación EXIF y
   luego la descarta (recodifica a JPEG limpio, sin `.withMetadata()`),
   la reduce a un máximo de 1280px y limita el tamaño decodificado.
   Nada se escribe en disco.
3. **Paso 1** — llama a Claude Vision con las dos imágenes y el prompt
   de extracción; pide únicamente un JSON de `feature_id` + confianza
   por mano, tomados solo del catálogo permitido.
4. Libera las variables de imagen (`= null`) en cuanto el paso 1
   termina — el paso 2 ya no las necesita.
5. Filtra cada rasgo devuelto contra `minimum_confidence` de la base
   de conocimiento; descarta cualquier `feature_id` desconocido (nunca
   se inventa uno) y cualquiera por debajo de su umbral.
6. Si no queda ningún rasgo por encima del umbral en ninguna mano,
   devuelve una respuesta segura genérica en vez de fingir una lectura.
7. **Paso 2** — llama a Claude (solo texto) con el prompt de Arkan y
   el JSON ya filtrado (incluyendo el `arkan_interpretation` que tú
   redactaste para cada rasgo), pidiendo el JSON de salida con
   `dominantThemes`, `nuances`, `handComparison`, etc.
8. **Red de seguridad final**: escanea el texto ya redactado en busca
   de un listado de términos prohibidos (salud, embarazo, muerte,
   orientación sexual, delito...) — si aparece alguno, se sustituye
   toda la respuesta por un fallback seguro genérico, igual que el
   filtro de señales de crisis de `api/arkan.js`.
9. Nunca registra `req.body` (que contendría las imágenes) en los
   `console.error` — solo mensajes genéricos con el `requestId`.

**Probado con mocks del SDK de Anthropic y de `sharp`** (sin red, en
este entorno de build) para confirmar la lógica de extremo a extremo:
consentimiento rechazado → 400; rasgo por debajo de umbral → se
descarta correctamente (confirmado con un caso de prueba: un rasgo al
0.55 de confianza con umbral 0.70 no llegó al paso 2); flujo completo
con rasgos válidos → JSON de lectura bien formado. **No se ha podido
probar contra la API real de Claude** (sin red en este entorno) — la
primera llamada real corre por vuestra cuenta con una `ANTHROPIC_API_KEY`
válida.

**Pendiente, documentado y no improvisado:**
- El emparejamiento automático de las 25 combinaciones de la base de
  conocimiento no está implementado: su campo `inputs` es texto libre
  ("Vida amplia + Reservas"), no una pareja estructurada de
  `feature_id`, y mapearlo de forma fiable pedía más tiempo del que
  entra en esta fase. El paso 2 solo usa rasgos individuales por ahora.
- El fallback de MediaPipe (dejar pasar la foto si el CDN no carga)
  sigue pendiente de resolver antes de producción, como ya se avisó
  en la v13.

## 🔧 v15 — Adaptación a Netlify + Structured Outputs + correcciones de la revisión

Revisión completa a partir de los 10 puntos de Alex. Resumen de qué
cambió y por qué, con los límites honestos de lo que pude verificar
sin red en este entorno de build.

### 1. Adaptado a Netlify de verdad
- `netlify/functions/palm-reading.mjs` — formato **moderno** de Netlify
  Functions: `export default async (req: Request, context) => Response`,
  no el patrón `(event, context)` de AWS Lambda ni el `module.exports(req,res)`
  de Vercel que tenía la v14. Confirmado el formato actual buscando la
  documentación de Netlify antes de escribirlo.
- `netlify.toml` en la raíz: `functions = "netlify/functions"`,
  `node_bundler = "esbuild"`, e `included_files` apuntando al JSON de
  conocimiento como cinturón de seguridad extra. Redirect
  `/api/palm-reading` → `/.netlify/functions/palm-reading`.
- `package.json` en la raíz con las dependencias.
- **`package-lock.json`: no lo he podido generar.** Este entorno de
  build no tiene acceso a red (no hay `npm install` posible), así que
  no puedo producir un lockfile real con hashes verificables — y
  fabricar uno a mano sería peor que no tenerlo. Tenéis que ejecutar
  `npm install` una vez con conexión para generarlo y commitearlo.
- El endpoint anterior `api/palm-reading.js` (formato Vercel) se ha
  **eliminado**, sustituido por el de Netlify. `api/arkan.js` y
  `api/create-checkout-session.js` (el tarot y Stripe) no se han
  tocado — siguen en su formato original, sin relación con este cambio.

### 2. Compresión en el navegador antes de enviar
Nueva página `internal/palm-reading-test.html` (ver punto 10)
comprime cada foto con `<canvas>` a 1280 o 1568px (selector A/B) y
calidad JPEG 0.88/0.90 **antes** de mandarla, y estima el tamaño del
cuerpo total avisando si supera ~4MB. El servidor (`sanitizeImage` en
`palm-reading.mjs`) vuelve a comprobar tamaño y recomprime igualmente
— nunca confía en que el cliente ya lo hizo bien — pero ya no depende
de que lleguen fotos de 12MB sin comprimir.

### 3. Structured Outputs reales (no solo "pide JSON y haz JSON.parse")
Verificado en la documentación oficial (GA, sin cabecera beta) antes
de implementarlo: `output_config: { format: { type: 'json_schema', schema } }`.
- **Paso 1**: el esquema restringe `feature_id` a un `enum` con los 92
  IDs permitidos — el modelo no puede devolver un id inventado, ni por
  accidente ni por instrucción en contra.
- **Paso 2**: el `enum` de `evidence` se construye **por petición**,
  con solo los `feature_id` que superaron el umbral en esa lectura
  concreta — el modelo no puede citar como evidencia un rasgo que ya
  fue descartado.
- `disclaimer` se ha sacado del esquema del paso 2 a propósito: el
  servidor lo fija siempre (ver punto 7), así que ni se le pide al modelo.

### 4. Validación de evidencia (defensa adicional, no solo el esquema)
Aunque el esquema del paso 2 ya debería impedirlo, `palm-reading.mjs`
vuelve a filtrar cada `evidence[]` contra el conjunto de `feature_id`
aceptados tras el paso 1, y descarta cualquier tema o matiz que se
quede sin evidencia válida. **Lo probé con un mock** que a propósito
devolvía un id inventado (`ID_INVENTADO`) en la evidencia — se
descartó correctamente sin tocar el resto del tema.

### 5. `qualityScore` usado de verdad
Antes se pedía pero se ignoraba. Ahora, antes de llamar al paso 2:
```
calidad mínima por mano: 0.65
al menos 1 rasgo aceptado por mano
al menos 4 rasgos aceptados en total
```
Si no se cumple, la función devuelve `{ result: { needsRetake: true, message } }`
**sin gastar la llamada del paso 2** — probado con un mock de calidad
baja (0.5 y 0.6): el paso 2 nunca se invocó.

### 6. Contradicciones dentro de la misma mano
Nuevo archivo `api/palmistry-contradictions.js`: grupos de `feature_id`
mutuamente excluyentes, **construidos revisando a mano los 125
rasgos reales** de la base de conocimiento (no una heurística por
nombre) — pares opuestos en líneas (amplia/estrecha, profunda/fina,
continua/interrumpida...), los tres estados de cada monte
(bajo/equilibrado/marcado), y un grupo especial para que como mucho
un tipo de mano sea "predominante" entre los 7 posibles. Probado con
un mock que enviaba dos variantes contradictorias de la línea de la
Vida y dos del monte de Júpiter: en ambos casos se quedó con la de
mayor confianza y documentó el descarte.

### 7. Filtro final ampliado + disclaimer fijo
`flattenReadingText()` ahora también revisa `limitations` (antes se
olvidaba). Y **el modelo ya no decide el disclaimer**: el campo se
sobrescribe siempre en el servidor con un texto fijo
(`FIXED_DISCLAIMER_ES` / `_EN`), tanto en la respuesta normal como en
los fallbacks. El detector de palabras sigue siendo una defensa
adicional, no el mecanismo principal — el esquema ya limita mucho lo
que el modelo puede decir.

### 8. Protección de la beta
- Cabecera obligatoria `x-palmistry-beta-token`, comparada contra la
  variable de entorno `PALMISTRY_BETA_TOKEN`. Sin ella, 401.
- Límite de tamaño de cuerpo (`content-length` > 4MB → 413).
- Límite de solicitudes básico en memoria (5 por minuto por IP) —
  **importante:** esto es una barrera mínima para la beta, no una
  solución robusta. Cada instancia fría de la función serverless
  tiene su propio contador, así que no protege de verdad bajo tráfico
  real repartido entre instancias. Antes de cualquier despliegue con
  tráfico real hace falta Netlify Rate Limiting a nivel de plataforma
  o un almacén compartido (Upstash/Redis).
- Timeout de 25s con `AbortController` para no depender solo del
  corte de la plataforma.
- Mensajes de error genéricos; nunca se registra `req.body` (que
  contendría las imágenes) en los `console.error`.

### 9. Privacidad corregida (no prometemos más de lo que es cierto)
Alex tenía razón: poner variables a `null` libera referencias en
*nuestro* servidor, pero **no es lo mismo que retención cero en
Anthropic**. La política de privacidad de cara al usuario debe decir,
como mínimo:
- Arcano Dorado no guarda las fotografías en disco ni en base de datos.
- Las fotografías SÍ se transmiten temporalmente a la API de Anthropic
  para generar la lectura, bajo las condiciones de la cuenta API.
- La retención cero de datos (ZDR) no es automática: requiere que la
  organización la solicite y la tenga habilitada con Anthropic.
No lo prometemos salvo que la organización tenga ese acuerdo activo.

### 10. Dependencias actualizadas y verificadas
Busqué las versiones actuales antes de escribirlas (no las inventé):
`@anthropic-ai/sdk` en `0.111.0`, `sharp` en `0.35.x`. `package.json`
actualizado en consecuencia. El JSON de conocimiento se carga con
`require()` estático en vez de `fs.readFileSync` con ruta construida
en tiempo de ejecución, para que esbuild lo detecte y empaquete solo.

### Lo que sigue sin probarse contra la API real
Todo lo anterior lo verifiqué con **mocks** del SDK de Anthropic y de
`sharp` (sin red en este entorno): rechazo sin token, contradicciones
resueltas correctamente, umbral de confianza aplicado, evidencia
inventada descartada, `needsRetake` disparado con calidad baja, y
límite de solicitudes funcionando. **No he podido hacer una sola
llamada real a la API de Claude** — eso requiere una
`ANTHROPIC_API_KEY` válida y red, que no tengo aquí. La primera
llamada real, con el token de la beta puesto, os toca a vosotros
usando `internal/palm-reading-test.html`.

Sigue sin conectarse al front-end público. `js/palmistry.js` continúa
con la lectura simulada.

## 🛡️ v16 — Aislamiento de `public/` + correcciones de la revisión

### 1. Reestructurado: solo `public/` se publica
**Este era el problema más grave y tenías razón.** `netlify.toml`
tenía `publish = "."`, lo que habría hecho público todo el repositorio
— prompts, base de conocimiento, documentos Word/Excel, código de las
funciones. Reestructurado así:
```
public/          ← esto es lo único que Netlify publica
  index.html, es/, en/, css/, js/, assets/
  internal/palm-reading-test.html   (temporal, como pediste)
api/              ← fuera de lo publicado
data/             ← fuera de lo publicado (prompts, JSON, docx, xlsx)
netlify/functions/ ← fuera de lo publicado (Netlify las ejecuta, no las sirve como archivos)
netlify.toml → publish = "public"
```
Moví el árbol completo en bloque (`es/`, `en/`, `css/`, `js/`,
`assets/`, `index.html`) para que las rutas relativas (`../css/style.css`,
etc.) siguieran intactas — comprobado: siguen apuntando bien.

### 2. `MAX_IMAGE_DIMENSION` corregido a 1568
Tenías razón: el servidor volvía a reducir siempre a 1280 aunque el
cliente pidiera 1568. Corregido. Con `withoutEnlargement: true`, una
imagen ya comprimida a 1280 se queda en 1280; una de 1568 conserva 1568.

### 3. Cálculo de tamaño real del cuerpo
La página de prueba ahora construye el JSON real con
`JSON.stringify(payload)` y mide `new TextEncoder().encode(...).byteLength`
— no una estimación del peso binario. Si supera 4MB, **detiene el
envío** (`return`) en vez de solo avisar y enviarlo igual. El propio
`fetch` reutiliza ese mismo texto ya calculado, para no serializar dos
veces con el riesgo de que no coincidan.
En el servidor, el cuerpo se lee primero como texto
(`await req.text()`), se mide su tamaño real en bytes, y solo
entonces se hace `JSON.parse` — `Content-Length` se sigue comprobando
como primera señal rápida, pero ya no es el único filtro.

### 4. Timeout — corregido con un matiz importante
**Aquí no apliqué literalmente lo que proponías.** Busqué el límite
real de las funciones síncronas de Netlify antes de escribir el
número, y no son 60 segundos: son **10s por defecto**, ampliables a
**26s como máximo** en plan Pro/Enterprise y solo pidiéndolo a
soporte (verificado en el foro oficial de Netlify, no en marketing).
Configurar un `AbortController` a 50s no habría servido de nada,
porque la plataforma corta antes igualmente. He dejado:
- `netlify.toml`: `[functions.palm-reading] timeout = 26`.
- El `AbortController` interno a 24s (un margen bajo esos 26s, para
  poder devolver un error controlado antes de que la plataforma mate
  la función en seco).
Si en la práctica dos llamadas secuenciales a Claude no caben en 26s,
la solución de fondo no es "subir el número" — es pasar a Background
Functions (hasta 15 minutos, pero responden 202 al momento y hay que
consultar el resultado aparte) o a un patrón de streaming/polling.
Lo dejo anotado para decidirlo con datos reales de latencia, no a priori.

### 5. Esquema del paso 2 ahora es estático
Corregido: `buildStep2Schema()` ya no recibe los `feature_id`
aceptados de esa lectura concreta, sino el catálogo completo y fijo
de 92 ids (el mismo en cada llamada) — para no invalidar la caché de
24h de compilación de gramática de Anthropic en cada petición con una
combinación de rasgos distinta. La restricción real de "solo evidencia
de lo aceptado en esta lectura" se sigue aplicando en software, contra
`acceptedSet`, después de recibir la respuesta.

### 6. IDs duplicados eliminados
`acceptedIds` ahora usa `[...new Set(...)]` antes de pasarlo a nada,
por si un mismo `feature_id` aparece en ambas manos.

### 7. `stop_reason` comprobado en los dos pasos
Si el paso 1 o el paso 2 devuelven `stop_reason === 'refusal'` o
`'max_tokens'`, no se intenta interpretar el JSON: se devuelve
directamente el fallback seguro. **Probado con un mock** que forzaba
`stop_reason: 'refusal'` en el paso 1: la función respondió con el
fallback sin tocar el resto de la lógica.

### 8. `reading.title` añadido al filtro de seguridad
`flattenReadingText()` ahora también revisa el título, además de
apertura, comparación, consejo, temas, matices y limitaciones.

### 9. `external_node_modules` + dependencia nativa
Añadido `external_node_modules = ["sharp"]` en `netlify.toml`, porque
`sharp` es un módulo nativo (binarios por plataforma) y no debe
empaquetarse dentro del bundle de esbuild como si fuera JS puro.
**`package-lock.json` sigue sin generar** — sigo sin red en este
entorno de build; hace falta un `npm install` real vuestro.

### Vuelto a probar todo con mocks tras estos cambios
Repetí la batería completa (auth, flujo con contradicciones y
evidencia inventada, `needsRetake`, rate limit) y añadí el caso nuevo
de `stop_reason: 'refusal'` — los 5 casos pasan. Sigue sin haber
ninguna llamada real a la API de Claude ni a Netlify de verdad (sin
red aquí); eso lo tenéis que hacer vosotros.

Sigue sin conectarse al front-end público.

## ✅ v17 — Dato del timeout corregido + instrucciones de despliegue beta

### Corrección importante: el timeout SÍ es 60s, y no es configurable
Alex tenía razón y yo no en la v16. Volví a comprobarlo pidiendo
directamente la página oficial de configuración de funciones de
Netlify (no una búsqueda general): fecha de última actualización
**6 de julio de 2026**, tabla de valores por defecto, fila
"Synchronous execution limit: 60 seconds, Configurable: No". Mi
búsqueda anterior se había apoyado en un resultado desactualizado
(10s/26s). Corregido:
- `netlify.toml`: quitado el bloque `[functions.palm-reading] timeout = 26`
  (ese parámetro no existe para el límite síncrono — no es
  configurable, así que no hay nada que poner ahí).
- `netlify/functions/palm-reading.mjs`: el `AbortController` interno
  pasa de 24s a **55s**, dejando 5s de margen antes de que la
  plataforma corte la función a los 60s.

### `package-lock.json`: sigue pendiente, sigo sin poder generarlo
No ha cambiado nada respecto a la v16 en este punto: este entorno de
build no tiene red, así que no puedo ejecutar `npm install` de verdad
ni fabricar un lockfile con hashes reales. Tenéis que correr, con
conexión:
```bash
npm install
```
en la raíz del proyecto, y commitear el `package-lock.json` resultante.

### Cómo generar un token de beta válido
Alex pidió que sea largo, aleatorio, distinto de la clave de
Anthropic, y nunca mostrado en capturas. Podéis generarlo con:
```bash
# Cualquiera de estas dos sirve — 32 bytes aleatorios en hexadecimal
openssl rand -hex 32
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Guardadlo únicamente como variable de entorno `PALMISTRY_BETA_TOKEN`
en el panel de Netlify (Project configuration → Environment variables),
nunca en el código ni en este ZIP.

### Desplegar como proyecto beta separado, no sobre la web principal
Esto es una instrucción de despliegue, no un cambio de código, pero
queda documentada aquí porque es fácil de pasar por alto: **este
`netlify.toml` solo implementa `/api/palm-reading` como función
Netlify.** `/api/arkan` y `/api/create-checkout-session` (el tarot y
Stripe) siguen en su formato original — no son funciones de Netlify
en este repositorio. Si desplegáis este ZIP tal cual sobre el
hosting/dominio real de Arcano Dorado, esas dos rutas devolverían 404
y el tarot con Claude y los pagos dejarían de responder.

**Pasos recomendados:**
1. Crear un **proyecto Netlify nuevo y separado** (nombre sugerido:
   `arcano-dorado-quiromancia-beta`), conectado a este mismo
   repositorio o a una copia/rama dedicada.
2. Configurar en ese proyecto — solo ahí — las variables de entorno
   `ANTHROPIC_API_KEY` y `PALMISTRY_BETA_TOKEN`.
3. Desplegar por Git (push a la rama conectada) o con `netlify deploy`
   desde la CLI — **no** con "Deploy manually" arrastrando la carpeta,
   porque eso no instala dependencias ni construye la función.
4. Probar `internal/palm-reading-test.html` en la URL temporal
   `*.netlify.app` que os dé ese proyecto — nunca en el dominio real.
5. Cuando esté validado con datos reales, decidimos si esa función se
   traslada al hosting definitivo o si se adaptan también `arkan.js` y
   `create-checkout-session.js` a Netlify para unificarlo todo.

No toco el dominio ni la configuración de hosting real — eso lo hacéis
vosotros desde el panel de Netlify, yo solo dejo el código y las
instrucciones listas.

## 🎉 v18 — Primera prueba real confirmada + mensaje de repetición por mano

**Primera llamada real a Claude Vision hecha por Alex: funcionó.**
`status 200`, calidad izquierda 0.72, calidad derecha 0.63,
`needsRetake: true` disparado correctamente (protección funcionando
tal como se diseñó: no fuerza una lectura cuando una mano no llega al
umbral).

### Mejora aplicada: mensaje de repetición identifica la mano concreta
Antes, `needsRetake` siempre pedía repetir "ambas fotos" aunque solo
una fallara. Ahora `buildRetakeMessage()` compara `qualityScore` y
rasgos aceptados de cada mano por separado y da uno de cuatro mensajes:
- Solo falla la izquierda → pide repetir solo esa, conservando la derecha.
- Solo falla la derecha → pide repetir solo esa, conservando la izquierda.
- Fallan las dos → pide repetir ambas.
- Ambas superan su umbral individual pero el total combinado de rasgos
  no llega a 4 (caso raro) → mensaje genérico de nitidez.

**El umbral de 0.65 no se ha tocado**, tal como pidió Alex — el cambio
es solo en qué dice el mensaje, no en cuándo se dispara.

**Probado reproduciendo el caso real exacto** (izquierda 0.72,
derecha 0.63) con un mock: el mensaje devuelto fue "La fotografía de
la mano DERECHA no tiene todavía calidad suficiente. Repite
únicamente esa fotografía — conserva la de la mano izquierda que ya
tienes." — tal cual pedía Alex.

## 🎚️ v19 — Umbral de tres niveles (corrige falsos rechazos)

Tras más de 30 pruebas reales, la mano izquierda de Fernando se
quedaba consistentemente en 0.60–0.62 con hasta 18-20 rasgos
detectados, sin ningún problema real de imagen. El umbral binario de
0.65 estaba generando falsos rechazos — protegía de menos de lo que
molestaba.

### Nueva lógica por mano (`decideHandQuality()`)
- **`qualityScore >= 0.65`** → `accepted`.
- **`0.60 – 0.649`** → `conditionally_accepted` si se cumplen las tres
  condiciones a la vez:
  - al menos 12 rasgos **detectados** en el paso 1 (antes del filtro
    de confianza — es el número que de verdad refleja cuánto "ve"
    Claude Vision, no cuántos superan además su umbral individual);
  - se distingue al menos una **línea madre** (Vida, Cabeza o
    Corazón) entre los rasgos ya filtrados por confianza — garantiza
    que hay base real para una lectura, no solo ruido de fondo;
  - ningún problema grave de imagen en `issues` (desenfoque,
    recorte, sobreexposición, oculta/tapada — lista de palabras clave
    ES/EN en `GRAVE_LIMITATION_KEYWORDS`).
- **`< 0.60`**, o no se cumple alguna de las tres condiciones
  anteriores en la franja condicional → `retake`.

### Transparencia: nuevo campo `quality` en la respuesta
Tanto si hace falta repetir como si no, la respuesta incluye:
```json
"quality": {
  "decision": "accepted | conditionally_accepted | retake",
  "reasons": ["left:quality_below_0.60", ...],
  "perHand": {
    "left":  { "quality": 0.62, "decision": "conditionally_accepted", "rawFeatureCount": 18 },
    "right": { "quality": 0.70, "decision": "accepted", "rawFeatureCount": 22 }
  }
}
```

### Si una mano se acepta condicionalmente, Arkan lo sabe
Antes de llamar al paso 2, el servidor **inyecta directamente** en
`limitations` un aviso fijo ("la fotografía de la mano X se aceptó
con calidad condicional...") — no se deja a que el modelo decida si
lo menciona o no. Confirmado con un mock de eco: el aviso llega
íntegro al prompt de Arkan.

### Probado con el caso real exacto de Alex
Reconstruí 18 rasgos reales del catálogo para la izquierda (con
línea de la Vida presente, calidad 0.62) y 22 para la derecha
(calidad 0.70):
- **Izquierda → `conditionally_accepted`** (antes habría sido `retake`).
- **Derecha → `accepted`**.
- **Decisión global → `conditionally_accepted`**, `needsRetake: false`,
  el paso 2 se ejecuta y genera la lectura.

También probé el caso contrario para no relajar de más: una mano al
0.62 con la palabra "desenfoque notable" en `issues` sigue forzando
`retake` — la vía condicional exige ausencia de problemas graves, no
solo un número de confianza aceptable. (De paso encontré y corregí un
error propio: había escrito `'desenfoc'` en vez de `'desenfoq'` en la
lista de palabras clave — con la "c" no habría coincidido nunca con
"desenfoque"; ya probado y corregido.)

Y confirmé que una calidad realmente baja (0.30) sigue forzando
repetición sin más: la vía condicional no es una rampa hacia aceptar
cualquier cosa.

## Cómo subir esta web a un hosting

- **Estático simple**: sube todo menos `api/` a cualquier hosting
  estático (Hostinger, Netlify, GitHub Pages, cPanel...).
- **Con Vercel o Netlify** (recomendado para activar `api/`): conecta
  el repositorio, añade las variables de entorno indicadas arriba.
