# Movimiento

Una página actual responde y avanza con quien la usa. Lo que la hace ver vieja es quedarse tiesa; lo que la hace ver de plantilla es que todo flote hacia arriba al bajar. La diferencia: aquí cada animación **enseña algo**.

Antes de animar, completa esta frase: "se mueve para que se vea ___" (la parte de atrás, la textura, qué falta, dónde quedó lo que agregué). Si no sale, no se anima.

## Cuánto

- **Una escena principal**: el momento que se recuerda. Va en la portada o en la segunda sección.
- **Una o dos secundarias**, más discretas.
- **Respuesta en todo lo que se toca**: botones, opciones, menú, carrito. Corta y sin adornos.
- Todo lo demás, quieto. Dos escenas grandes seguidas se estorban.

## Qué escena le toca

| Lo que hay para mostrar | Escena | Receta |
|---|---|---|
| Un objeto con dos caras, dos estados o antes y después | Se queda fijo y una cara descubre a la otra | 1 |
| Un material, una textura, un detalle fino | Acercamiento continuo ligado al scroll | 2 |
| Software, un proceso, datos | La interfaz hace su trabajo una vez al abrir | 3 |
| Variantes o dos formas de ver el catálogo | La foto nueva descubre a la anterior | 4 |
| Tienda | Lo agregado viaja al carrito; el carrito entra de lado | 5 |
| Un objeto con varias partes que explicar | Una foto y la cámara la recorre | 8 |
| Algo que se abre, gira o cierra | El objeto hace su función | 9 |
| Un lugar, comida, una sola foto muy buena | La foto se asienta al abrir. Si más abajo hay fuego, comida o textura de cerca, ahí va la 2 | 6 |
| Un texto con datos clave | Se marcan al pasar | 7 |

## Reglas

- Solo `transform`, `opacity` y `clip-path`. Nunca `width`, `height`, `top`, `left` ni `margin`: se traban en celular.
- Curvas: entrar `cubic-bezier(.23, 1, .32, 1)`; mover o descubrir `cubic-bezier(.77, 0, .175, 1)`; paneles `cubic-bezier(.32, .72, 0, 1)`; ligado al scroll, `linear`. Nunca `ease-in` ni rebotes.
- Tiempos: respuesta de 120 a 260 ms, paneles de 300 a 400 ms, escenas de entrada hasta 1.2 s. Entre elementos de una serie, de 30 a 80 ms.
- Lo que se puede tocar dos veces rápido usa `transition`, no `@keyframes`.
- Escribe primero la página completa **sin movimiento** y agrégalo encima, dentro de `prefers-reduced-motion: no-preference` y `@supports (animation-timeline: view())`. Donde no exista, se ve entera y quieta.
- El título, el precio y el botón principal se leen desde el primer instante.
- El scroll manda: la escena avanza y retrocede con la barra. No lo secuestres, no lo suavices con JS, no lo detengas.
- Una escena fija dura de 2.5 a 3.5 pantallas. Deja quieto el primer 25% y el último 25% para que se alcance a leer.
- Sin librerías: esto ya lo hace el navegador.

## Recetas

### 1. Escena fija: una cara descubre a la otra

Las dos fotos necesitan **el mismo encuadre**: ajusta `&rect=` hasta que el objeto mida y esté en el mismo lugar en ambas. Si no coinciden, no uses esta escena.

```html
<section class="giro"><div class="escena">
  <figure><img src="frente.jpg" alt="..."><img class="dorso" src="atras.jpg" alt="..."></figure>
  <div class="textos"><div class="uno">...</div><div class="dos">...</div></div>
</div></section>
```
```css
/* Base: las dos fotos lado a lado, cada una con su texto. Luego, encima: */
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .giro { height: 340svh; view-timeline: --giro block; }
  .escena { position: sticky; top: 0; height: 100svh; overflow: hidden; }
  .escena figure { position: relative; height: 100%; }
  .escena img { position: absolute; inset: 0; }
  .textos > div { grid-area: 1 / 1; }          /* .textos es grid: los dos textos comparten lugar */
  .dorso, .uno, .dos { animation: linear both; animation-timeline: --giro; }
  .dorso { animation-name: descubrir; animation-range: contain 28% contain 68%; }
  .uno { animation-name: salir; animation-range: contain 36% contain 46%; }
  .dos { animation-name: entrar; animation-range: contain 48% contain 58%; }
  @keyframes descubrir { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0); } }
  @keyframes salir { to { opacity: 0; transform: translateY(-24px); } }
  @keyframes entrar { from { opacity: 0; transform: translateY(24px); } }
} }
```

`position: sticky` deja de funcionar si algún contenedor de arriba tiene `overflow: hidden`; usa `overflow: clip`. Con `view()` pasa algo parecido: un contenedor con `overflow: hidden` se vuelve su referencia y **la animación no avanza**; ahí también va `overflow: clip`. Y `animation-timeline` siempre va **después** de `animation`, porque `animation` lo borra.

### 2. Acercamiento continuo

Misma estructura fija. La foto crece y el texto entra cuando ya se ve el detalle. Elige `transform-origin` para que el objeto termine de un lado y quede libre una zona tranquila para el texto. Pide la foto al doble de ancho (`sizes="200vw"`) para que no pierda nitidez, y no pases de `scale(2.7)`.

```css
.viaje img { animation: acercar linear both; animation-timeline: --viaje; animation-range: contain 0% contain 78%; transform-origin: 34% 60%; }
@keyframes acercar { to { transform: scale(2.2); } }
```

### 3. La interfaz trabaja

Reproduce una vez lo que hace el producto: revisa fila por fila, calcula, ordena. Una franja recorre cada fila (`scaleX` de 0 a 1) y al terminar aparece su resultado, con `animation-delay: calc(.9s + var(--n) * .22s)`. Menos de 2.5 s en total y sin repetirse. El HTML ya trae los resultados.

Al cambiar de vista, el contenido nuevo entra por partes: `el.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 260, delay: i * 30, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' })`.

### 4. Cambiar de foto descubriendo

```css
.nueva { clip-path: inset(0 0 100%); transition: clip-path .7s cubic-bezier(.77, 0, .175, 1); }
body:has(#ver-nueva:checked) .nueva { clip-path: inset(0); }
```

En un catálogo, retrasa cada columna 70 ms para que el cambio cruce la pantalla.

### 5. Agregar al carrito y abrirlo

Clona la foto con `position: fixed` en su `getBoundingClientRect()`, llévala con `transform: translate() scale()` hasta el botón del carrito en 650 ms, bórrala y anima el número. El botón dice "Agregada" un momento. No abras el carrito encima de lo que la persona está viendo.

```css
dialog { transition: transform .4s cubic-bezier(.32, .72, 0, 1), overlay .4s allow-discrete, display .4s allow-discrete; }
dialog:not([open]) { transform: translateX(100%); }
@starting-style { dialog[open] { transform: translateX(100%); } }
```

### 6. La foto se asienta

```css
.portada img { animation: asentar 1.6s cubic-bezier(.16, 1, .3, 1) both; }
@keyframes asentar { from { transform: scale(1.05); } }
```

### 7. Marcar los datos

```css
mark { background: linear-gradient(var(--marca), var(--marca)) 0 / 0 100% no-repeat; animation: marcar linear both; animation-timeline: view(); animation-range: cover 24% cover 40%; }
@keyframes marcar { to { background-size: 100% 100%; } }
```

### 8. Una foto, varios acercamientos

Una sola foto grande queda fija y la cámara viaja de una pieza a otra mientras los textos pasan al lado. Sirve para explicar un objeto por partes. El centro de cada parada se calcula con `(x, y)` en fracción de la foto; `--z` es el acercamiento.

```css
.camara { position: sticky; top: 0; height: 100svh; overflow: hidden; container-type: size; }
.camara img { width: 100cqw; height: calc(100cqw * var(--alto-entre-ancho)); transform-origin: 0 0; animation: recorrer linear both; animation-timeline: --lista; animation-range: contain; }
@keyframes recorrer { 0%, 10% { transform: translate(calc(50cqw - var(--z) * 36cqw), calc(50cqh - var(--z) * 43cqw)) scale(var(--z)); } /* una parada por texto */ }
```

### 9. El objeto hace su función

Si una parte del producto se mueve en la vida real (una pinza, una tapa, una bisagra), recórtala con `clip-path` sobre la misma foto y gírala desde su eje. Necesita fondo liso. Es la escena más memorable y la que menos negocios pueden usar: solo si la foto lo permite.

## No

- Que cada bloque aparezca con el mismo desvanecido hacia arriba.
- Cursor inventado, partículas, manchas que flotan, cintas de texto sin fin, texto que se escribe solo.
- Tarjetas que se inclinan siguiendo el mouse.
- Pantallas de carga con porcentaje.
- Contadores que suben desde cero.
- Cualquier cosa que se mueva sin parar junto a un texto.

## Comprobar

1. Corre el revisor: avisa de propiedades que se traban, de textos que nunca llegan a verse y de movimiento que ignora `prefers-reduced-motion`.
2. En las capturas por tramo, mira las que caen **a media escena**: nada encimado, ningún hueco vacío.
3. Baja rápido, baja lento y regresa. Tiene que verse bien en las tres.
