# Mini sistema de diseño

## Variables base

```css
:root {
  /* Color: nombres del material, no "primary" */
  --lamina: #ffc21a;      /* dominante: ~60% de la superficie */
  --bermellon: #b3140a;   /* acento: solo donde se decide o se grita */
  --tinta: #22100a;
  --cal: #fff6df;

  --titulo: "Shrikhand", serif;
  --texto: "Barlow Condensed", sans-serif;

  /* Espacio: saltos grandes, para que haya ritmo */
  --e1: .25rem; --e2: .5rem; --e3: 1rem; --e4: 1.75rem;
  --e5: 3rem;   --e6: 5rem;  --e7: 8rem;

  --t-gigante: clamp(4rem, 21vw, 17rem);
  --t-grande: clamp(2.2rem, 7vw, 5rem);
  --t-texto: clamp(1.06rem, 1rem + .3vw, 1.25rem);

  --salida: cubic-bezier(.16, 1, .3, 1);
}
```

## Tipografía

- Máximo 2 familias y solo los pesos que uses. `preconnect` a los dos dominios de Google y `&display=swap`.
- Contraste de tamaño fuerte: el título principal mide al menos 5 veces el texto en escritorio y 3.5 en celular.
- Línea de lectura de 45 a 70 caracteres. Interlineado .85 a 1 en títulos enormes; 1.45 a 1.65 en texto.
- En español las palabras son largas: prueba el título más largo a 360 px. Si se parte, baja el tamaño o cambia el texto; no cortes sílabas al azar.
- Títulos con acentos en mayúsculas e interlineado apretado: revisa que Á, É y Ñ no choquen con la línea de arriba.

## Color

- El dominante se ve de lejos. Fondo blanco con un botoncito de color no tiene dominante.
- Mide el contraste: 4.5:1 en texto normal; 3:1 en texto de 24 px o más (18.66 px si es negrita) y en bordes de controles.
- El acento sobre el dominante suele fallar en texto chico. Úsalo en letra grande o como fondo con tinta encima.
- Cambia de fondo entre secciones según el contenido, no alternando blanco y gris.

## Forma

Decide una regla que salga del material y respétala: el plástico inyectado tiene esquinas redondas iguales; la lámina tiene cortes rectos; el papel recortado no tiene ninguna igual. La sombra también es material: dura y desplazada en rótulo o papel, ninguna en tinta impresa.

## Recursos distintivos que sí hacen algo

- Una ilustración que cambia con el avance del scroll (se consume, se arma, se llena).
- Un control que la persona mueve y le explica el producto (deslizador, volteo, comparación).
- Texto gigante que funciona como navegación o como contenedor.
- Un patrón hecho con el objeto del negocio que además separa o cuenta secciones.

## Encimar sin perder lectura

Superponer es la forma más fácil de romper la cuadrícula y también de arruinar la página. Si un título pisa una ilustración, dale un contorno del color del fondo:

```css
.sobre-dibujo { -webkit-text-stroke: .1em var(--lamina); paint-order: stroke fill; }
```

- Solo los títulos se enciman. El texto corrido y los botones van sobre color plano; en celular, corre o recorta el dibujo.
- Una ilustración que explica algo debe caber completa en una pantalla (`max-height: 88svh`), junto al control que la mueve.
- Limita los títulos por ancho y por alto, `min(25vw, 28svh)`, para que el botón principal se vea completo en una laptop.

## Movimiento

Cada animación contesta una pregunta: ¿qué llegó?, ¿dónde estoy?, ¿qué pasa si toco? Si no contesta ninguna, quítala.

Entrada escalonada solo con CSS (se ve aunque falle el JS):

```css
@media (prefers-reduced-motion: no-preference) {
  .entra { animation: entra .8s var(--salida) both; animation-delay: calc(var(--i) * 80ms); }
  @keyframes entra { from { transform: translateY(40%) rotate(3deg); opacity: 0; } }
}
```

Avance de scroll como variable CSS:

```js
const zona = document.querySelector('[data-avance]');
const calma = matchMedia('(prefers-reduced-motion: reduce)');
let pendiente = false;
function medir() {
  pendiente = false;
  const r = zona.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
  zona.style.setProperty('--p', calma.matches ? 0 : p);
}
addEventListener('scroll', () => {
  if (!pendiente) { pendiente = true; requestAnimationFrame(medir); }
}, { passive: true });
medir();
```

- Anima `transform`, `opacity` o `clip-path`. Entradas de 500 a 900 ms; hover de 120 a 250 ms.
- El hover con detalle usa el material: la etiqueta se levanta, la tinta se desfasa, la pieza se desprende. Dale lo mismo a `:focus-visible` y envuelve el hover en `@media (hover: hover)`.
- No pongas la misma aparición de abajo hacia arriba en todas las secciones.
- Una animación infinita necesita pausa si dura más de 5 segundos y distrae, y se detiene con movimiento reducido.
