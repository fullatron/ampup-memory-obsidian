# AmpUp Memory para Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
**Español** · [Português](README.pt-BR.md) · [Français](README.fr.md) ·
[Deutsch](README.de.md) · [हिन्दी](README.hi.md)

Pregúntale lo que quieras a tu segundo cerebro y recibe respuestas con enlaces a las notas de donde salieron.

AmpUp Memory lee las notas que elijas y recuerda lo que dicen como hechos con fecha. Así sabe qué pasó y cuándo, y qué
versión de un dato es la vigente. Un ejemplo con una bóveda de demostración inventada: una nota diaria dice que el
contrato de alquiler se firmó el 4 de agosto por 1.450 EUR. Otra dice que el casero escribió el 1 de octubre para avisar
de que serían 1.520 EUR desde enero. Una tercera dice que el 10 de octubre se acordó seguir en 1.450 EUR hasta agosto
de 2028. A la pregunta "¿Cuánto pagaré de alquiler el año que viene?", el plugin responde 1.450 EUR, enlaza las tres notas
y explica que la subida no se aplicará.

**[Consíguelo en el directorio de plugins de Obsidian](https://community.obsidian.md/plugins/ampup-memory)**

![Memory chat en Obsidian: una pregunta sobre el alquiler, respondida a partir de tres notas diarias, con enlaces a cada una](images/chat.png)

Este plugin ejecuta **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, un servidor de memoria de código
abierto, en tu propio equipo. AmpUp Memory convierte tus notas en hechos con fecha. Cuando haces una pregunta, el plugin
busca en esos hechos y un modelo redacta la respuesta, citando cada nota que utilizó.

> ⭐ Si te resulta útil, [dale una estrella a AmpUp Memory en GitHub](https://github.com/A79-ai/ampup-memory). Es el
> motor que se encarga de recordar.

Puedes preguntar por cualquier cosa que guardes en tu bóveda:

- **Qué pasó y cuándo**: notas diarias, diarios, registros.
- **Qué se decidió y qué sigue pendiente**: el trabajo, los proyectos, las reuniones, las personas con las que trabajas.
- **Lo que sabes sobre un tema**: investigación, notas de lectura y de cursos, notas de literatura, un Zettelkasten.
- **Lo que tenías en mente**: ideas, borradores, planes y objetivos, y cómo fueron cambiando.
- **Lo que guardaste**: artículos, recortes web, publicaciones, marcadores, chats de IA guardados.
- **Los detalles de tu vida**: salud, dinero, casa, viajes, familia y amigos.

También funciona con todo a la vez: "¿Qué he aprendido desde que empecé este proyecto?", "¿Qué tenía planeado para este
mes y qué pasó en realidad?" o simplemente "¿Qué dicen mis notas sobre esto?"

## Qué puedes hacer

- **Ask memory** (preguntar a la memoria): una pregunta rápida, respondida a partir de tus notas, con `[[links]]` a
  las notas que usó.
- **Plan from memory (deep)** (planificar desde la memoria, a fondo): planes, comparaciones y resúmenes. La
  pregunta se divide en varias búsquedas para que la respuesta se apoye en muchas notas.
- **Memory chat** (chat con la memoria): una vista de chat con historial y preguntas de seguimiento, en una pestaña o
  en la barra lateral. Cada chat se guarda también como nota.
- **Search in** (buscar en): limita una pregunta a una carpeta, como un proyecto o un curso.
- **👍 / 👎**: valora una respuesta. AmpUp Memory aprende de tus valoraciones y le da al modelo consejos breves para
  preguntas parecidas más adelante.

### En qué se fija

- **Lo que se dice de pasada.** "Hoy me compré un escritorio elevable, ¿cómo lo configuro?" se recuerda como una
  compra, no solo como una pregunta.
- **Los cambios con el tiempo.** Cuando un dato cambia (un trabajo nuevo, una dirección nueva, un objetivo nuevo),
  prevalece el más reciente, y el anterior se conserva para que puedas preguntar qué cambió.
- **Las fechas.** "El fin de semana pasado" y "hace dos semanas" se convierten en fechas reales, así que puedes
  preguntar qué pasó en marzo o cuánto tiempo hace de algo.
- **De quién es cada hecho.** Lo que hiciste tú, lo que dijo otra persona en una reunión y lo que un asistente solo
  sugirió se mantienen por separado.
- **Sugerencias a tu medida.** Los consejos parten de lo que tus notas dicen que ya tienes, haces o estás aprendiendo,
  en lugar de recomendarte comprar algo que ya tienes.

Las notas que tienen `source`, `url`, `creator` o `author` en su frontmatter se tratan como contenido guardado de
otra persona: sus hechos tratan de los lugares y temas que cubren, no de ti.

## Qué necesitas

- **Obsidian en macOS o Linux.** El plugin no funciona en Windows ni en el móvil.
- **Un modelo.** Claude Code (la herramienta de línea de comandos `claude`) con la sesión iniciada, o bien una clave de
  API de Claude o de un proveedor compatible con OpenAI.

El texto de las notas que elijas recordar se envía a ese proveedor del modelo. En
[Antes de instalar](#before-you-install) está todo lo que el plugin hace fuera de Obsidian.

## Instalación

### 1. Instala el servidor de AmpUp Memory (una sola vez)

macOS o Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/v0.2.43/install.sh | AMPUP_MEMORY_VERSION=v0.2.43 AMPUP_MEMORY_INSTALL_DIR="$HOME/.ampup-memory-obsidian" sh
```

Instala AmpUp Memory v0.2.43, la versión con la que se ha probado este plugin, en `~/.ampup-memory-obsidian`, una carpeta
que solo usa este plugin. Si ya tienes AmpUp Memory, no se modifica. Las versiones más nuevas, a partir de la v0.2.49,
todavía no funcionan con el plugin. Puedes ignorar lo que diga el instalador sobre el PATH y los pasos siguientes. Si el
plugin no encuentra el servidor, te abre estos pasos.

### 2. Instala el plugin

Abre [AmpUp Memory en el directorio de plugins de Obsidian](https://community.obsidian.md/plugins/ampup-memory) y haz clic en
**Add to Obsidian**, o búscalo en Settings → Community plugins → Browse. Si no funciona, usa una de estas dos formas:

- **Con [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: añade un plugin beta y pega
  `https://github.com/fullatron/ampup-memory-obsidian`.
- **A mano**: descarga `main.js`, `manifest.json` y `styles.css` de la
  [última versión publicada](https://github.com/fullatron/ampup-memory-obsidian/releases/latest) y ponlos en
  `<your vault>/.obsidian/plugins/ampup-memory/`.

Después, comprueba que AmpUp Memory está activado en Settings → Community plugins (Ajustes → Plugins de la comunidad).

### 3. Elige un modelo

El plugin empieza con **My signed-in Claude (no key)**, que usa Claude Code. Si la herramienta de línea de comandos
`claude` está instalada y con la sesión iniciada, no tienes que cambiar nada. Para usar una clave de API en su lugar,
abre Settings → AmpUp Memory → Model y elige un proveedor:

| Proveedor | Qué necesitas |
|---|---|
| My signed-in Claude (no key) | La herramienta de línea de comandos `claude`, con la sesión iniciada |
| Claude API key | Una clave de API de Anthropic |
| OpenAI-compatible API key | Una clave y una URL base de OpenAI, OpenRouter, Gemini o cualquier API compatible |

Un modelo lee tus notas y las convierte en hechos; otro redacta las respuestas. Con Claude, el plugin empieza con
Claude Haiku para leer y Claude Opus para responder, que es la combinación con la que hacemos las pruebas. Con un
proveedor compatible con OpenAI, un solo modelo hace ambas cosas, salvo que configures un modelo de extracción. Leer una
bóveda grande con un modelo grande cuesta muchas veces más.

### 4. Elige qué recordar

Haz clic en el icono del cerebro. La primera vez comprueba que todo lo necesario está instalado y pregunta qué carpetas
debe recordar. No se lee nada ni se envía nada a un modelo hasta que pulsas **Start**.

A partir de ahí:

- **La sincronización es automática.** Las notas se revisan al abrir Obsidian, y un cambio se recoge unos 15 segundos
  después de que dejes de escribir. **Sync now** (sincronizar ahora), en los ajustes, lo revisa todo de una vez.
- **La línea de la parte superior del chat dice cómo va**: `Reading your notes: 20 of 61` y luego `Ready`. Puedes
  preguntar mientras lee, pero a las respuestas puede faltarles algo hasta que termine. Si la lectura se atasca, dice
  por qué.
- **Search in** (buscar en) limita una pregunta a una carpeta. Para cambiar lo que se recuerda, abre
  Settings → AmpUp Memory.

## Qué tan bien recuerda

Usamos dos benchmarks públicos de memoria a largo plazo para encontrar carencias. Cuando el plugin se equivoca en algo,
escribimos una regla general para notas del día a día, nunca una para una pregunta de la prueba.

**Configuración:** cada historial de chat se guarda en una bóveda como una nota por conversación, y el plugin lee las
notas. Claude Haiku 5.5 extrae los hechos, Claude Opus 5.5 responde y Claude Opus 5.5 califica cada respuesta frente a
la respuesta de referencia del benchmark. Medido en diciembre de 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) hace preguntas sobre el historial de chat de
una persona, de unas 50 conversaciones (unos 115.000 tokens) cada uno: hechos sueltos, hechos repartidos en varias
conversaciones, fechas y plazos, cosas que cambiaron, preferencias y preguntas que el historial no puede responder.

Con una muestra de 120 preguntas, la misma que usamos también para encontrar carencias, el plugin obtuvo un **96.7%**
(116/120) con sus reglas actuales y leyendo todas las notas desde cero. Los demás resultados de abajo se midieron antes
de los últimos cambios en las reglas.

Esos mismos 116 de 120, por tipo de pregunta:

| Tipo de pregunta | Aciertos |
|---|---|
| Algo que dijiste en una conversación | 20/20 |
| Algo que dijo el asistente | 20/20 |
| Hechos que cambiaron | 20/20 |
| Hechos repartidos en varias conversaciones | 17/20 |
| Fechas y plazos | 19/20 |
| Preferencias | 20/20 |

Como referencia, Mem0 declara un 94.4 en LongMemEval en [su página de investigación](https://mem0.ai/research). Esa
página no dice qué modelos ni qué preguntas se usaron, así que la cifra no se puede comparar directamente con la
nuestra.

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) pregunta sobre conversaciones largas entre dos personas a lo largo
de muchos meses. En una muestra de 361 preguntas, el plugin obtuvo un **95.3%** (344/361).

Todos estos resultados son de la versión 0.1.0. La 0.2.0 lee las notas con las mismas reglas; solo añade una instrucción
sobre la presentación de las respuestas, que aún no se ha medido.

### Sobre el coste

El coste es una estimación del coste de API por pregunta a precios de lista, incluida la lectura de todo el historial
pero no la calificación. En LongMemEval cada pregunta trae su propio historial, así que el plugin lee unas 50
conversaciones para cada una. En una bóveda real, las notas se leen una vez y después solo las nuevas o modificadas, de
modo que la mayoría de las preguntas solo pagan la respuesta. Con el historial completo en el prompt se paga todo el
historial en cada pregunta, y ese coste crece con la bóveda.

Registramos los tokens de 121 preguntas: leer un historial cuesta unos $0.43, una sola vez, y cada respuesta unos $0.17.
Una pregunta de LongMemEval, que necesita ambas cosas, cuesta en total unos $0.60.

Los scripts que usamos están en [`evals/`](../evals); los conjuntos de datos se descargan aparte.

<a id="before-you-install"></a>

## Antes de instalar: qué hace este plugin fuera de Obsidian

Obsidian pide a los plugins que lo declaren de entrada.

- **Ejecuta un programa en tu equipo.** Inicia el servidor de AmpUp Memory (`ampup-memory`) y lo detiene cuando se
  cierra Obsidian. Con "My signed-in Claude" también ejecuta la herramienta de línea de comandos `claude`.
- **Abre puertos locales.** El servidor de memoria escucha en `127.0.0.1:8094`. Con "My signed-in Claude", un pequeño
  puente local también escucha en `127.0.0.1:8097`. Ambos aceptan conexiones solo desde este equipo, y el puente
  responde únicamente al servidor de memoria que inició este plugin.
- **Envía tus notas al modelo que elijas.** El texto de las notas que lee (toda la bóveda o solo las carpetas que
  incluyas) va a tu proveedor de modelos para extraer los hechos, y los hechos relevantes se envían con cada pregunta.
  No se envía nada a AmpUp. La telemetría y las comprobaciones de actualizaciones del propio servidor están
  desactivadas. La primera vez que se usa, el servidor descarga ONNX Runtime desde su versión en GitHub (verificado
  con su sha256 y guardado en `~/.ampup-memory`) para poder ordenar los resultados de búsqueda en local.
- **Necesita una cuenta con un proveedor de modelos.** La clave de API se guarda en el archivo de ajustes de este
  plugin dentro de tu bóveda (`.obsidian/plugins/ampup-memory/data.json`), o se lee de un archivo `.env` que le
  indiques.
- **Escribe archivos fuera de tus notas.** La memoria se guarda en `.ampup-memory/` dentro de tu bóveda, una carpeta
  oculta que Obsidian no muestra, salvo que elijas otra carpeta. Los chats y las respuestas guardadas se escriben como
  notas, y esas notas no se vuelven a leer como hechos. La memoria sí guarda en tu equipo un registro de tus preguntas,
  respuestas y valoraciones, del que aprende para dar consejos.
- **Olvida lo que borras.** Cuando editas o borras una nota, los hechos leídos de su texto anterior se eliminan de la
  memoria. Si cambias el nombre de una nota o la mueves, se conservan.
- **Solo para escritorio**, en macOS y Linux.

## Ajustes que conviene conocer

- **What to remember / Leave out** (qué recordar / qué dejar fuera): qué se envía a la memoria.
- **Rebuild memory** (reconstruir la memoria): borra la memoria y vuelve a leer toda la bóveda (esto consume llamadas
  al modelo). Hazlo después de una actualización si quieres que las notas antiguas se lean con las reglas nuevas; si
  no, solo las usan las notas nuevas y las editadas.
- **Start the server automatically** (iniciar el servidor automáticamente): desactívalo para usar un servidor de
  AmpUp Memory que ejecutes tú. En ese modo el plugin solo hace preguntas; no envía notas.

## Solución de problemas

- **"Server not installed"** (servidor no instalado): ejecuta el comando de instalación de arriba y luego "Set up the
  memory server" (configurar el servidor de memoria) desde la paleta de comandos, y haz clic en *I've installed it,
  start*.
- **El servidor no arrancó**: revisa `server.log` en la carpeta de la memoria (`.ampup-memory/` en tu bóveda).
- **"No facts yet"** (aún no hay hechos): la extracción se ejecuta en segundo plano después de cargar las notas; las
  bóvedas grandes tardan un rato la primera vez.

## Desarrollo

El plugin es un único `main.js` sin empaquetar, así que no hay paso de compilación. `scripts/harness/run.js` lo
ejecuta fuera de Obsidian sobre una carpeta de bóveda:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

Si lo ejecutas en bucle con "My signed-in Claude" y además usas el plugin de AmpUp Memory para Claude Code, define
`AMPUP_MEMORY_HOOKS=off` para que las llamadas de prueba no abran sesiones de memoria. Las llamadas del propio plugin
ya lo definen.

`node scripts/test.js` comprueba las partes que tocan archivos, procesos y puertos; no necesita servidor ni modelo.

Versiones: sube `version` en `manifest.json` y `versions.json`, y luego publica una etiqueta con la misma versión
(`0.2.1`). El flujo de publicación adjunta `main.js`, `manifest.json` y `styles.css`.

## Licencia

Apache 2.0, igual que [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
