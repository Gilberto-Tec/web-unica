![Web Única: cada letra con el estilo de una página distinta](docs/portada.png)

# Web Única

Pídele una página a Claude y seguramente te va a dar la misma que a todos: degradado morado, título al centro, tres tarjetas con íconos.

**Web Única** es una skill para Claude Code que lo obliga a pensar primero en tu negocio. Escoge una dirección visual que solo te queda a ti, escribe los textos de verdad, construye la página completa y la revisa con capturas antes de entregártela.

Hecha para la comunidad **AI Scholars**. Gratis y abierta para quien la quiera usar.

## Instálala en un minuto

Abre Claude Code y escribe estos dos comandos, uno por uno:

```
/plugin marketplace add Gilberto-Tec/web-unica
```

```
/plugin install web-unica@web-unica
```

Si no aparece de inmediato, corre `/reload-plugins`.

## Úsala

Pide tu página como se la pedirías a una persona:

> Hazme una página para mi barbería en Guadalajara. Quiero que agenden por WhatsApp.

> Necesito un portafolio, soy fotógrafa de bodas y no quiero que se vea cursi.

> Mi landing se ve genérica, rediséñala.

La skill se activa sola. También puedes llamarla directo con `/web-unica:web-unica`.

Entre más le cuentes de tu negocio, mejor queda: qué vendes, quién te compra, cómo es tu local, qué dicen tus clientes cuando llegan.

## Lo que sale

Tres páginas de ejemplo, hechas con la misma skill. Los negocios son ficticios.

### Una taquería en Monterrey

![Página de la taquería La Última Vuelta, con un trompo gigante](docs/taqueria.png)

Rótulo pintado a mano. El trompo gira y **se va acabando mientras lees el menú**. [Ver código](examples/taqueria/index.html)

### El portafolio de una estudiante de robótica

![Portafolio de Renata Ibarra, con un brazo robótico en vista explotada](docs/robotica.png)

Kit de plástico para armar. **Desarmas su robot con un deslizador** y arrancas las letras de su nombre. [Ver código](examples/robotica/index.html)

### Una comunidad para aprender IA

![Página de la comunidad Segunda Pregunta, en azul y rosa](docs/comunidad-ia.png)

Lotería impresa a dos tintas. **Volteas las cartas** para entender qué es una alucinación, un agente o el contexto. [Ver código](examples/comunidad-ia/index.html)

Para verlas en movimiento, descarga el repo (botón verde **Code**, luego **Download ZIP**) y abre cualquier `index.html` en tu navegador.

## Cómo trabaja

1. **Entiende.** Para quién es, qué debe lograr y qué sensación debe dar. Te hace 3 preguntas como máximo.
2. **Elige una dirección** y te la escribe en 3 líneas antes de tocar código.
3. **Arma un mini sistema de diseño**: dos tipografías con carácter, un color dominante, un acento y un recurso visual que hace algo.
4. **Construye** la página completa, primero para celular, con textos reales y animaciones con propósito.
5. **Se revisa** contra una checklist y corrige lo que falle.

### Lo que tiene prohibido

Salvo que tú lo pidas:

- Inter, Roboto, Arial y demás letras de siempre
- Degradados morados sobre blanco
- Título centrado, tres tarjetas, testimonios y pie de página
- Emojis como íconos
- "Lleva tu negocio al siguiente nivel"
- Testimonios, cifras o clientes inventados

La lista completa está en [anti-generico.md](plugins/web-unica/skills/web-unica/references/anti-generico.md).

## Publica tu página

Por defecto te entrega un solo archivo `index.html`. Para subirlo gratis a Vercel, abre una terminal en su carpeta y corre:

```
npx vercel
```

Antes de publicar, cambia los datos marcados con `CAMBIAR` en el código: teléfono, dirección, precios y enlaces.

Si pides algo más grande, como un blog o varias páginas, usa Astro o Next.js con Tailwind y tu propio sistema de diseño.

## Requisitos

- [Claude Code](https://code.claude.com/docs)
- Opcional, para que tome capturas y se revise sola: [Node.js 22](https://nodejs.org) o más nuevo, y Chrome, Edge o Chromium. No instala nada más.

Sin eso también funciona, pero revisa leyendo el código en lugar de ver la página.

<details>
<summary><strong>Usar el revisor en cualquier página</strong></summary>

Sirve aunque la página no la haya hecho esta skill:

```
node plugins/web-unica/skills/web-unica/scripts/revisar.mjs tu-pagina.html --tramos
```

Guarda capturas de celular y escritorio en `capturas/` y busca letras prohibidas, contraste bajo, desbordes, frases vacías, emojis, controles sin nombre y animaciones que ignoran `prefers-reduced-motion`. Si no encuentra tu navegador, pon su ruta en la variable `CHROME_PATH`.

</details>

<details>
<summary><strong>Actualizar o quitar</strong></summary>

```
/plugin marketplace update web-unica
```

Luego abre `/plugin`, entra a **Installed** y elige **Update now**. Para quitarla, en esa misma pantalla elige desinstalar.

</details>

<details>
<summary><strong>Qué hay en este repo</strong></summary>

```
.claude-plugin/marketplace.json      catálogo que lee Claude Code
plugins/web-unica/
  .claude-plugin/plugin.json
  skills/web-unica/
    SKILL.md                         el flujo de trabajo
    references/                      guías que se cargan solo cuando hacen falta
    scripts/revisar.mjs              capturas y revisión automática
examples/                            las 3 páginas de prueba
tests/                               pruebas del revisor: node --test
```

</details>

## Participa

¿Hiciste una página con la skill? Abre un [issue](https://github.com/Gilberto-Tec/web-unica/issues) con la captura. Si algo te salió genérico, también cuéntalo: así se mejora la lista.

Licencia [MIT](LICENSE).
