---
name: web-unica
description: Úsala siempre que alguien pida crear, diseñar o rediseñar una página web, landing page, portafolio, sitio, página de negocio, de evento, de producto o de comunidad, aunque solo diga "hazme una página", "necesito un sitio", "una web para mi negocio", "mi página se ve genérica" o "que no parezca hecha con IA". Also use for website, landing page, portfolio or homepage requests in English. No es para dashboards, paneles internos ni para corregir bugs de una app existente.
---

# Web Única

Una página memorable sale de una idea que solo le queda a ESE negocio. Si le cambias el nombre y el logo y todavía funciona para otro giro, no está terminada.

Trabaja en este orden. Responde y escribe la página en el idioma de la persona.

## 1. Entender

Necesitas saber tres cosas:

- **Para quién es** la página (quién la abre, desde dónde, con qué prisa).
- **Qué debe lograr**: una sola acción principal (pedir, agendar, escribir, inscribirse).
- **Qué sensación debe dejar.**

Si falta algo que cambiaría el diseño, haz **máximo 3 preguntas, todas en un solo mensaje**. Si ya puedes deducirlo o la persona dijo "hazlo tú", no preguntes: decide y dilo en una línea.

Luego junta el material del mundo real de ese negocio: sus objetos, oficios, letreros, herramientas, empaques, jerga, horarios. Anota 5. De ahí sale el diseño, no de otras páginas web.

## 2. Elegir UNA dirección estética

Lee [references/direcciones.md](references/direcciones.md). Antes de tocar código, escribe esto en el chat:

```
DIRECCIÓN: <nombre propio y concreto, no "moderno y limpio">
SE VE COMO: <objeto o lugar físico del mundo del negocio, con materiales y colores>
SE RECUERDA POR: <lo único que alguien le contaría a un amigo después de verla>
```

Prueba del cambio de giro: si esas 3 líneas le quedan a otro negocio, descártalas y vuelve a los 5 objetos.

Si en el proyecto ya hay páginas hechas con esta skill, revísalas y elige otra familia de color, otro tipo de letra, otra estructura, otra forma de botón y otra manera de romper la cuadrícula.

## 3. Definir el mini sistema

Lee [references/sistema.md](references/sistema.md). Todo vive en variables CSS en `:root`:

| Pieza | Qué definir |
|---|---|
| Tipografía | 2 de Google Fonts: una con carácter para títulos, una muy legible para texto |
| Color | 1 dominante que cubra superficies grandes, 1 acento fuerte, tinta y fondo |
| Espacio | Una escala de 6 a 8 pasos; secciones con ritmos distintos entre sí |
| Forma | Bordes, esquinas y sombras que salgan del material elegido |
| Recurso distintivo | Uno solo, llevado lejos: ilustración SVG, textura, patrón, forma o letra gigante |

El recurso distintivo debe **hacer algo**: contar, explicar, reaccionar o guiar. Un adorno en la esquina no cuenta.

## 4. Construir

Lee [references/anti-generico.md](references/anti-generico.md) antes de escribir la primera sección.

**Stack.** Por defecto, un solo `index.html` con CSS y JS adentro. Si piden varias páginas, blog, CMS o app, lee [references/proyectos-grandes.md](references/proyectos-grandes.md).

**Orden.** Escribe primero todos los textos, después la estructura, después el estilo y al final el movimiento.

- **Textos reales** para ese negocio, con detalles concretos: platillos, medidas, horarios, cómo se hace. Los botones dicen qué pasa: "Pedir por WhatsApp", no "Saber más".
- **Nunca inventes pruebas**: ni testimonios, ni clientes, ni premios, ni cifras de resultados. Los datos que falten (teléfono, dirección, precios) van con un valor de muestra y una marca `<!-- CAMBIAR: ... -->`, y los listas al entregar.
- **Estructura** según lo que hay que contar. Decide las secciones desde el contenido, no desde una plantilla.
- **Romper la cuadrícula** al menos una vez a propósito: asimetría, superposición, texto que se sale o corte diagonal. También debe notarse en celular.
- **Celular primero**: estilos base a 390 px, `min-width` para crecer.
- **Movimiento con propósito**: una entrada escalonada, algo ligado al scroll y hover con detalle. Todo respeta `prefers-reduced-motion`, y el contenido se lee aunque el JS falle.
- **HTML semántico**, foco visible, contraste WCAG AA, SVG en línea en vez de librerías.

## 5. Revisar y corregir

Corre el revisor. Toma capturas en celular y escritorio, y detecta fuentes prohibidas, contraste bajo, desbordes, frases vacías y más. Solo necesita Node 22+ y Chrome, Edge o Chromium; no instala nada:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" index.html --salida capturas
```

Después **abre las capturas y míralas**. El revisor no sabe si algo se ve bien. Agrega `--tramos` para tener una captura por pantalla de scroll, que es como se ve lo que se mueve o se queda fijo. Recorre [references/checklist.md](references/checklist.md) completa y corrige cada punto que falle. Repite hasta que el revisor salga sin errores y la checklist pase.

Si no se puede correr el revisor, usa las herramientas de navegador que tengas. Si tampoco hay, recorre la checklist leyendo el código y dile a la persona que no pudiste verla en pantalla.

## 6. Entregar

Mensaje corto con: dónde está el archivo, la dirección en una frase, los datos marcados `CAMBIAR`, y cómo publicarla (arrastrar la carpeta a Vercel o `npx vercel`). No publiques sin que lo pidan. Borra las capturas si la persona no las quiere.
