---
name: web-unica
description: Úsala siempre que alguien pida crear, diseñar o rediseñar una página web, landing page, portafolio, sitio, página de negocio, de evento, de producto o de comunidad, aunque solo diga "hazme una página", "necesito un sitio", "una web para mi negocio", "mi página se ve genérica", "que se vea premium", "tipo Apple", "con animaciones", "que venda más" o "que no parezca hecha con IA". Also use for website, landing page, portfolio or homepage requests in English. No es para dashboards, paneles internos ni para corregir bugs de una app existente.
---

# Web Única

Lo que hace que una página se vea profesional es que **el producto real está al frente y el diseño se quita de en medio**. La personalidad sale de la foto, el texto y dos o tres decisiones firmes; nunca de disfrazar la página de otra cosa.

Trabaja en este orden. Responde y escribe la página en el idioma de la persona.

## 1. Entender

Lo normal es entregar **el sitio completo del negocio en una sola página**: menú arriba, de 7 a 10 secciones y pie con todos los datos. Solo es una landing corta si la piden así. Lee [references/secciones.md](references/secciones.md): trae el menú, qué secciones lleva cada giro y la lista de información que se le pide a la persona.

Necesitas saber tres cosas:

- **Para quién es** (quién la abre, desde dónde, con qué prisa).
- **Qué debe lograr**: una sola acción principal (pedir, agendar, escribir, inscribirse).
- **Qué se puede mostrar**: fotos propias, producto, interfaz, trabajo hecho, datos reales.

Lee [references/vender.md](references/vender.md) y contesta sus seis preguntas para este negocio (precio total, tamaño, confianza, devolución, qué pasa al tocar el botón). Esas respuestas son el contenido de la página.

Si falta algo que cambiaría el diseño, haz **máximo 3 preguntas y pide la información del negocio, todo en un solo mensaje**, con la lista de `secciones.md`. Hazlo una vez. Si la persona dijo "hazlo tú", no tiene los datos o no puede contestar, no preguntes: trabaja en **modo borrador** (página completa, con cada dato supuesto marcado `CAMBIAR`) y dilo en una línea.

Si manda logo, fotos o colores, ábrelos antes de decidir nada: la marca que ya existe manda sobre cualquier gusto de esta guía.

## 2. Estudiar páginas reales

No diseñes de memoria: de memoria sale el promedio, y el promedio es lo que se ve hecho con IA. Lee [references/referencias.md](references/referencias.md), que trae lo medido en páginas de marcas como Apple, Leica, Linear, noma y Polestar, y lo que hacen las que venden en línea.

Después elige **3 páginas para este encargo**: una del mismo giro que sea muy buena, una marca premium de otro giro y una que resuelva el mismo problema (mostrar un menú, un portafolio, un producto). Encuéntralas buscando en internet, no de memoria: muchas direcciones recordadas ya no existen. Si la búsqueda solo da plataformas (Airbnb, Booking, Mercado Libre), toma las marcas de `referencias.md` y comprueba que abran. Mídelas y míralas:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" --estudiar https://sitio1.com https://sitio2.com https://sitio3.com --salida referencias
```

Si `${CLAUDE_SKILL_DIR}` no está definida, usa la carpeta donde está este SKILL.md.

Abre `hoja-<sitio>.png` de cada una. De cada una anota **una** decisión que sirva (cómo encuadra la foto, cómo ordena los precios, cuánto aire deja) y una que no. Toma decisiones, no copies: ni textos, ni fotos, ni logos, ni la composición completa de una sola. Si un sitio bloquea la visita, cámbialo por otro; con 2 buenas basta. Sin internet o sin navegador, trabaja con `referencias.md`.

## 3. Conseguir la imagen

Lee [references/imagenes.md](references/imagenes.md). Decide **antes de diseñar** qué se ve en la primera pantalla, en este orden: fotos de la persona, fotos con licencia libre, imágenes generadas si hay herramienta y la persona acepta, o el producto mismo como contenido (interfaz, menú, texto, datos).

Una comida, un objeto, un lugar o una persona **nunca se sustituye por un dibujo SVG**. Si no hay imagen buena, la página se resuelve con tipografía y contenido real, que también es premium.

## 4. Decidir la dirección

Lee [references/direcciones.md](references/direcciones.md) y escribe esto en el chat antes de tocar código. No esperes respuesta, salvo que la persona haya pedido opinar:

```
PROTAGONISTA: <la foto, pieza o contenido exacto que llena la primera pantalla>
LENGUAJE: <una de las 6 direcciones, y qué le cambias para este negocio>
TOMO DE: <referencia 1: decisión> / <referencia 2: decisión> / <referencia 3: decisión>
FIRMA: <el único detalle propio, y qué trabajo hace>
MOVIMIENTO: <qué se mueve, y qué se alcanza a ver gracias a eso>
VENTA: <la duda que más frena a quien compra aquí, y dónde la contesta la página>
SECCIONES: <una línea por sección: nombre · pregunta que contesta · composición · imagen>
```

La firma es una decisión de composición, encuadre, orden o interacción que solo tiene sentido aquí: el menú con el corte visto de cerca junto a cada nombre, la ficha técnica a tamaño real, la conversación completa como portada. Si es un adorno, bórrala y busca otra.

Si en el proyecto ya hay páginas hechas con esta skill, elige otro lenguaje, otra letra y otro fondo.

## 5. Definir el sistema

Lee [references/sistema.md](references/sistema.md). Todo vive en variables CSS en `:root`:

| Pieza | Qué definir |
|---|---|
| Tipografía | 1 familia, 2 si la segunda tiene un trabajo claro. De 5 a 9 tamaños en total |
| Color | Fondo, tinta y gris sacados de la foto principal; 1 acento reservado a la acción |
| Espacio | Una escala de 6 a 8 pasos; mucho aire entre temas, poco dentro de cada tema |
| Forma | Un solo criterio de esquinas; sin sombras salvo que algo flote de verdad |
| Movimiento | 1 escena principal que enseñe algo, 1 o 2 discretas y respuesta en lo que se toca |

## 6. Construir

Lee [references/anti-generico.md](references/anti-generico.md) antes de escribir la primera sección.

**Stack.** Por defecto, un solo `index.html` con CSS y JS adentro. Si piden varias páginas, blog, CMS o app, lee [references/proyectos-grandes.md](references/proyectos-grandes.md).

**Orden.** Textos de todas las secciones, después imágenes encuadradas, después estructura, después estilo y al final movimiento: lee [references/movimiento.md](references/movimiento.md), escoge la escena que le toca a este negocio y móntala sobre la página ya terminada.

- **Textos cortos y concretos.** El título dice un hecho o nombra el producto. Los botones dicen qué pasa: "Pedir por WhatsApp", no "Saber más".
- **Nunca inventes pruebas**: ni testimonios, ni clientes, ni premios, ni cifras de resultados. Los datos que falten (teléfono, dirección, precios) van con un valor de muestra y una marca `<!-- CAMBIAR: ... -->`. Lo mismo con cualquier política o promesa que hayas redactado tú (garantías, tiempos, formas de trabajar). Al entregar los listas todos, con los precios primero: en pantalla parecen reales.
- **Sin nombre de negocio**, usa una descripción simple ("Taller de bicicletas") y márcala; no inventes una marca.
- **Menú de verdad**: de 4 a 6 enlaces a secciones de la misma página, que en celular se abren con un botón. El código está en `secciones.md`.
- **La misma identidad de arriba a abajo**: las secciones de más adelante usan la letra, los colores y el tipo de encuadre de la portada. Si la mitad de abajo se ve de otra página, falta trabajo, no secciones.
- **Cada sección cambia de escala**: imagen a sangre, detalle, tabla, texto solo. Dos secciones seguidas con la misma composición son una de más; las filas de una misma lista o serie no cuentan.
- **Celular primero**: estilos base a 390 px, `min-width` para crecer. Elige el encuadre de cada foto para vertical también.
- **HTML semántico**, foco visible, contraste WCAG AA, `prefers-reduced-motion`, y el contenido se lee aunque el JS falle.

## 7. Revisar y corregir

Corre el revisor. Toma capturas en celular y escritorio, y detecta fuentes prohibidas, contraste bajo, desbordes, imágenes rotas, dibujos de relleno y más. Solo necesita Node 22+ y Chrome, Edge o Chromium; no instala nada:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" index.html --salida capturas --tramos
```

Después **abre `hoja-escritorio.png` y `hoja-celular.png` y ponlas junto a las de tus 3 referencias**. La pregunta es una: si estuvieran en la misma carpeta, ¿la tuya se notaría como la hecha con IA? Di qué la delata y corrígelo. Recorre [references/checklist.md](references/checklist.md) completa y repite hasta que el revisor salga sin errores y la checklist pase.

Si no se puede correr el revisor, usa las herramientas de navegador que tengas. Si tampoco hay, recorre la checklist leyendo el código y dile a la persona que no pudiste verla en pantalla.

## 8. Entregar

Mensaje corto con: dónde está el archivo, si es borrador o ya lleva los datos reales, la dirección en una frase, qué fotos son de muestra y hay que cambiar por propias, los datos marcados `CAMBIAR`, y cómo publicarla (arrastrar la carpeta a Vercel o `npx vercel`). No publiques sin que lo pidan. Borra las capturas si la persona no las quiere.
