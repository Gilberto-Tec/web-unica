# Una página completa, no una portada con botón

Por defecto se entrega el sitio completo de un negocio en una sola página: menú arriba, de 7 a 10 secciones y un pie con todos los datos. Una landing corta (portada, prueba y botón) solo si la piden con esas palabras o es para una campaña o un evento.

Larga no quiere decir estirada. Se alarga con **información que alguien busca antes de comprar**, nunca con aire, frases o fotos repetidas. Si una sección no contesta una pregunta, no va.

## 1. Pedir la información del negocio

Va en el mismo mensaje que las preguntas del paso 1, como lista que se contesta de corrido. Quita lo que ya sepas y lo que no aplique al giro:

> Para que la página salga completa, mándame lo que tengas (si algo falta, lo dejo como borrador y te digo dónde cambiarlo):
> 1. Nombre, qué vendes y a quién.
> 2. Lista de productos o servicios con precio.
> 3. Cómo trabajan: pasos, tiempos, qué incluye y qué no.
> 4. Quién atiende y desde cuándo.
> 5. Dirección, horario, WhatsApp y redes.
> 6. Lo que más te preguntan los clientes.
> 7. Logo, colores y fotos. De celular sirve.

**Si no contesta o dice "hazlo tú", es un borrador:** escribe la página entera con datos creíbles del giro, cada uno marcado `<!-- CAMBIAR: ... -->`, y entrégala diciendo que es un borrador. Años de experiencia, nombres de personas, clientes, reseñas y cifras de resultados no se rellenan ni en borrador: esa sección habla de cómo se trabaja, o deja un hueco visible en la lista de entrega. Lo que compromete dinero (anticipo, cancelación, garantía, cargos extra) lleva lo usual del giro, y en la entrega va hasta arriba: quien visita la página lo lee como promesa.

**Si ya tiene marca, la marca manda.** Con logo o imagen:
- Ábrelos y toma de ahí el color de acción y el ambiente. Un color de marca que no pasa contraste sobre el fondo se usa en superficies, no en letra.
- El logo va en la barra y en el pie, sin tocarle color ni proporción. Escoge letra que conviva con él; no lo imites.
- Sus fotos van primero que cualquier foto de banco, aunque sean menos perfectas.

## 2. El menú

De 4 a 6 enlaces a secciones de **la misma página**, más la acción principal aparte. Los nombres son los del negocio ("Bicis en venta", "Salsas"), no "Nosotros", "Servicios", "Galería".

Un solo menú sirve para celular y escritorio. En celular lo abre un botón que dice "Menú":

```html
<header class="barra">
  <a class="marca" href="#inicio">Nombre o logo</a>
  <nav id="secciones" popover aria-label="Secciones">
    <a href="#precios">Precios</a> <a href="#proceso">Cómo trabajo</a> ...
  </nav>
  <a class="boton" href="https://wa.me/52...?text=Hola">Agendar</a>
  <button class="abrir" type="button" popovertarget="secciones">Menú</button>
</header>
```
```css
html { scroll-behavior: smooth; scroll-padding-top: 4.5rem; }   /* que la barra no tape el título al llegar */
.barra { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 1rem; min-height: 60px; background: var(--fondo); }
.barra nav[popover] { position: fixed; inset: 60px 0 auto; width: 100%; margin: 0; border: 0; padding: 1rem var(--orilla) 2rem; background: var(--fondo); color: inherit; }
.barra nav a { display: flex; align-items: center; min-height: 52px; }
.barra nav::backdrop { background: rgb(0 0 0 / .4); }
@media (min-width: 900px) {
  .abrir { display: none; }
  .barra nav[popover] { position: static; display: flex; gap: 1.75rem; width: auto; padding: 0; margin-left: auto; }
}
```
```js
const menu = document.getElementById('secciones'), enlaces = [...menu.querySelectorAll('a')];
enlaces.forEach(a => a.addEventListener('click', () => menu.matches(':popover-open') && menu.hidePopover()));
// Marca en el menú la sección que se está leyendo
const mira = new IntersectionObserver(v => v.forEach(x => x.isIntersecting &&
  enlaces.forEach(a => a.toggleAttribute('data-aqui', a.hash === '#' + x.target.id))), { rootMargin: '-45% 0% -54%' });
enlaces.forEach(a => { const s = a.hash && document.getElementById(a.hash.slice(1)); if (s) mira.observe(s); });
```

`id="inicio"` va en `<main>`, no en la barra: como la barra siempre está a la vista, el enlace no subiría.

**Un solo botón de acción por pantalla en celular.** Si la página lleva la barra de compra fija abajo (`vender.md`), el botón de la barra de arriba solo aparece en escritorio.

El estilo es el de la página: mismo fondo, misma letra, sin sombra. Con una escena `sticky` de pantalla completa, resta la barra: `top: 60px; height: calc(100svh - 60px)`.

## 3. Qué secciones lleva

Escoge según el giro y ordénalas como surgen las dudas. Las que están en **negritas** no faltan.

| Negocio | Secciones, en orden |
|---|---|
| Comida | portada, **menú con precios**, cómo se hace, ingredientes o salsas, el lugar, pedidos para eventos, **dudas**, **cómo llegar** |
| Producto | portada, uso real, tamaños o versiones, cómo se hace, **ficha**, otras piezas, cuidado, **envío y devolución**, comprar |
| Tienda | portada con catálogo, **catálogo**, material, cómo se hace, qué tamaño me conviene, cuidado, **envíos y cambios**, dudas |
| Hospedaje o renta | portada con precios por noche, **cada cabaña o cuarto con foto, capacidad y precio**, qué incluye, reglas y mascotas, **cuenta por fechas y personas**, cómo se aparta, **cómo llegar**, **dudas con cancelación** |
| Servicio u oficio | portada, trabajos hechos, **cómo funciona paso a paso**, **precios**, el taller o consultorio, dudas, **contacto** |
| Software | portada con el producto, qué resuelve, **cómo funciona**, para quién, seguridad, **precio y qué incluye**, dudas, empezar |
| Curso o comunidad | portada, una muestra real, **programa u horario**, quién guía, para quién sí y para quién no, **precio**, dudas, apartar |
| Portafolio | portada, **trabajos**, uno contado completo, cómo trabajo, experiencia, sobre mí, **contacto** |

## 4. Que ninguna se parezca a la de al lado

Antes de escribir código, anota una línea por sección: `nombre · pregunta que contesta · composición · imagen`. Si dos seguidas tienen la misma composición, cambia una.

- **Imagen a sangre** con una sola frase
- **Tabla o ficha**: precios, medidas, horarios
- **Pasos en fila**, cada uno con foto y tiempo real
- **Foto y texto** a proporción desigual (7/5, 8/4), nunca siempre mitad y mitad
- **Fotos de distinto tamaño** alineadas a la misma retícula
- **Texto grande** sin foto, para la idea que más importa
- **Control que calcula o compara**: cuánto cuesta para 40 personas, qué talla, qué plan
- **Lista de dudas** con `<details>`
- **Franja de otro color** de la paleta, una o dos en toda la página

El ritmo alterna denso y tranquilo: después de una tabla, una foto; después de tres fotos, texto. Los fondos salen de la misma paleta de 3 o 4 colores: cada sección con un color nuevo se ve a plantilla.

## 5. Imágenes fáciles de cambiar

- De 6 a 12 lugares de foto en toda la página (menos si no hay buenas; una misma foto con otro encuadre también cuenta), cada uno con `width`, `height`, `object-fit: cover` y altura definida en CSS, para que **cualquier foto que pongan quepa sin mover el diseño**.
- Arriba de cada una, qué debe verse: `<!-- CAMBIAR: foto de la barra con gente, horizontal, mínimo 1600 px de ancho -->`.
- Si mandaron fotos, guárdalas junto a la página en `fotos/` con nombres que se entiendan (`fotos/taller.jpg`), y si vienen de otro tamaño ajusta solo `object-position`.
- Una serie con la misma luz: ver `imagenes.md`. Las secciones sin buena foto se resuelven con texto o tabla.

## 6. Textos

- Título de sección: un hecho del negocio, de 3 a 9 palabras. "Horneamos el primer lunes de cada mes", no "Nuestro proceso".
- Debajo, de 2 a 4 frases con datos: tiempos, medidas, materiales, qué pasa si algo falla.
- De 5 a 7 dudas reales, con respuesta directa en la primera frase.
- Lo mismo no se dice dos veces. Si el envío ya está en la ficha, la duda habla de otra cosa.

## 7. El pie

Nombre o logo con una línea de qué hacen, enlaces a las secciones, contacto completo (dirección con mapa, horario, teléfono, redes), condiciones y créditos de foto. En columnas en escritorio, apilado en celular, con el mismo cuidado que la portada.
