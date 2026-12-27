# Sistema de diseño

## Variables base

```css
:root {
  /* Sacados de la foto principal, no de una paleta */
  --fondo: #14110f;
  --tinta: #f3ede6;
  --gris: #a79c92;        /* texto secundario: 4.5:1 contra el fondo */
  --linea: #ffffff24;
  --acento: #e8632b;      /* solo la acción principal y el estado activo */

  --letra: "Archivo", sans-serif;

  --t-1: .8125rem;                              /* pie de foto, legales */
  --t-2: 1rem;
  --t-3: clamp(1.15rem, 1rem + .6vw, 1.5rem);   /* entrada */
  --t-4: clamp(1.75rem, 1.2rem + 2.2vw, 3rem);  /* título de sección */
  --t-5: clamp(2.6rem, 1.4rem + 5vw, 6rem);     /* título principal */

  --e1: .5rem; --e2: 1rem; --e3: 1.5rem; --e4: 2.5rem;
  --e5: 4rem;  --e6: 7rem; --e7: clamp(7rem, 14vw, 13rem);
  --orilla: clamp(1.25rem, 4vw, 4rem);
}
```

## Tipografía

- Empieza con **una familia y dos pesos** (400 y 500, o 400 y 600). Agrega otra solo si hace un trabajo distinto.
- Título: peso 400 a 600, interlineado 1 a 1.1, interletraje -0.015 a -0.04em conforme crece. `text-wrap: balance`.
- El tamaño grande se gana: úsalo una o dos veces en la página, en el nombre o la frase que importa. Un título de 34 px sobre una foto enorme se ve más seguro que uno de 140.
- Texto corrido: 16 a 19 px, interlineado 1.45 a 1.6, 45 a 70 caracteres por línea, `text-wrap: pretty`.
- **Dos tonos en vez de dos tamaños**: primera frase en tinta, la explicación en gris, mismo tamaño y misma línea.
- Precios, medidas y horas: `font-variant-numeric: tabular-nums` y alineados a la derecha.
- En español las palabras son largas: prueba el título más largo a 360 px. Revisa que Á, É y Ñ no choquen con la línea de arriba.

## Color

- Muestrea la foto principal: fondo, tinta y gris salen de ahí. Un negro cálido o un blanco frío se siente a la medida; `#000` y `#fff` puros se sienten de fábrica.
- El acento aparece en menos del 5% de la pantalla. Si está en títulos, íconos y líneas, dejó de señalar la acción.
- Sin foto, un color pleno a toda la pantalla también funciona, con tinta encima y nada más.
- Mide el contraste: 4.5:1 en texto normal; 3:1 en texto de 24 px o más y en bordes de controles.
- Cambia el fondo solo cuando cambie el tema. No alternes blanco y gris por costumbre.

## Composición

- Una retícula de 12 columnas y **2 o 3 líneas de arranque** para todo. Lo que se sale, se sale por completo: a sangre, no 20 px.
- Asimetría por peso: foto en 8 columnas y texto en 3, no mitad y mitad.
- El espacio entre temas es de 2 a 4 veces el que hay dentro de un tema.
- Ordena con líneas de 1 px y aire. Antes de hacer una tarjeta, prueba sin la caja.
- La acción principal cabe completa en la primera pantalla de una laptop y de un celular.

## Forma

Botones rectos (0 a 4 px) o píldora: uno de los dos, en toda la página. Alto de 44 a 52 px. Uno relleno por pantalla; los demás son enlaces subrayados con `text-underline-offset: .25em`. Sombra solo en lo que flota sobre el contenido, como un menú abierto.

## Movimiento

Uno, y con motivo. Los que funcionan casi siempre:

- La foto principal se asienta al cargar: `scale(1.04)` a `1` en 1.2 a 1.8 s.
- Una imagen fija (`position: sticky`) mientras el texto avanza a su lado.
- Al pasar sobre una fila de la lista, aparece su foto.
- Cambio directo de imagen al elegir variante, sin transición larga.

```css
@media (prefers-reduced-motion: no-preference) {
  .portada img { animation: asentar 1.6s cubic-bezier(.16, 1, .3, 1) both; }
  @keyframes asentar { from { transform: scale(1.04); } }
}
```

- Nada empieza invisible esperando al JS. Anima `transform`, `opacity` o `clip-path`.
- Hover de 120 a 200 ms, con lo mismo en `:focus-visible` y dentro de `@media (hover: hover)`.
- No secuestres el scroll ni hagas aparecer cada bloque.

## Detalles que delatan oficio

`::selection` con los colores del sistema, foco visible propio, `accent-color`, `scroll-margin-top` en las anclas, `<meta name="theme-color">` del color del fondo, ícono de pestaña, comillas “así” y signos ¿ ¡ completos.
